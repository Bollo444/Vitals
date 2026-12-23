//! Live hardware snapshot and a diagnostic scan model.

use crate::AppResult;
use serde::Serialize;
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HardwareSnapshot {
    pub timestamp_ms: u64,
    pub cpu_percent: Option<f64>,
    pub cpu_name: String,
    pub cpu_cores: u32,
    pub cpu_clock_mhz: Option<u64>,
    pub memory_total_bytes: u64,
    pub memory_available_bytes: u64,
    pub disks: Vec<DiskInfo>,
    pub gpu: Vec<GpuInfo>,
    pub uptime_seconds: u64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DiskInfo {
    pub name: String,
    pub mount: String,
    pub total_bytes: u64,
    pub free_bytes: u64,
    pub file_system: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GpuInfo {
    pub name: String,
    pub vendor: String,
    pub driver_version: String,
    pub vram_bytes: Option<u64>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanCheck {
    pub id: String,
    pub name: String,
    pub status: String,
    pub detail: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanReport {
    pub started_ms: u64,
    pub finished_ms: u64,
    pub overall: String,
    pub passed: u32,
    pub warnings: u32,
    pub failed: u32,
    pub checks: Vec<ScanCheck>,
    pub battery_health_percent: Option<f64>,
    pub memory_used_percent: Option<f64>,
    pub disk_free_percent: Option<f64>,
    pub cpu_percent: Option<f64>,
}

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

#[cfg(windows)]
mod win {
    use super::*;
    use std::ffi::c_void;
    use std::mem::size_of;
    use windows::Win32::System::SystemInformation::{
        GlobalMemoryStatusEx, GetTickCount64, MEMORYSTATUSEX,
    };

    pub fn memory() -> (u64, u64) {
        let mut s = MEMORYSTATUSEX {
            dwLength: size_of::<MEMORYSTATUSEX>() as u32,
            ..Default::default()
        };
        unsafe {
            if GlobalMemoryStatusEx(&mut s).is_ok() {
                (s.ullTotalPhys, s.ullAvailPhys)
            } else {
                (0, 0)
            }
        }
    }

    pub fn uptime() -> u64 {
        unsafe { GetTickCount64() / 1000 }
    }

    pub fn cpu_percent() -> Option<f64> {
        #[repr(C)]
        #[derive(Default, Clone, Copy)]
        struct FileTime {
            low: u32,
            high: u32,
        }
        impl FileTime {
            fn to_u64(&self) -> u64 {
                ((self.high as u64) << 32) | self.low as u64
            }
        }
        #[repr(C)]
        #[derive(Default)]
        struct Idle {
            _a: FileTime,
            _b: FileTime,
        }
        #[link(name = "kernel32")]
        extern "system" {
            fn GetSystemTimes(idle: *mut Idle, kernel: *mut FileTime, user: *mut FileTime) -> i32;
        }
        fn read() -> Option<(u64, u64)> {
            let mut idle = Idle::default();
            let mut kernel = FileTime::default();
            let mut user = FileTime::default();
            let ok = unsafe { GetSystemTimes(&mut idle, &mut kernel, &mut user) };
            if ok == 0 {
                return None;
            }
            let idle_t = idle._a.to_u64() + idle._b.to_u64();
            let kernel_t = kernel.to_u64();
            let user_t = user.to_u64();
            let total = kernel_t + user_t;
            Some((idle_t, total))
        }
        let (i1, t1) = read()?;
        std::thread::sleep(std::time::Duration::from_millis(220));
        let (i2, t2) = read()?;
        let total = t2.saturating_sub(t1);
        let idle = i2.saturating_sub(i1);
        if total == 0 {
            None
        } else {
            let busy = total.saturating_sub(idle);
            Some(((busy as f64 / total as f64) * 1000.0).round() / 10.0)
        }
    }

    pub fn disks() -> Vec<DiskInfo> {
        let mut out = Vec::new();
        unsafe {
            let mask = windows::Win32::Storage::FileSystem::GetLogicalDrives();
            for letter in 0..26u32 {
                if mask & (1 << letter) == 0 {
                    continue;
                }
                let root = format!("{}:\\", (b'A' + letter as u8) as char);
                let wide: Vec<u16> = root.encode_utf16().chain(std::iter::once(0)).collect();
                use windows::Win32::Storage::FileSystem::{
                    GetDiskFreeSpaceExW, GetDriveTypeW, GetVolumeInformationW,
                };
                let drive_type = GetDriveTypeW(windows::core::PCWSTR(wide.as_ptr()));
                if drive_type != 3 && drive_type != 2 {
                    continue;
                }
                let mut free_to_caller = 0u64;
                let mut total = 0u64;
                let mut total_free = 0u64;
                if GetDiskFreeSpaceExW(
                    windows::core::PCWSTR(wide.as_ptr()),
                    Some(&mut free_to_caller),
                    Some(&mut total),
                    Some(&mut total_free),
                )
                .is_err()
                {
                    continue;
                }
                let mut name_buf = [0u16; 261];
                let mut fs_buf = [0u16; 64];
                let mut serial = 0u32;
                let mut max_component = 0u32;
                let mut flags = 0u32;
                let _ = GetVolumeInformationW(
                    windows::core::PCWSTR(wide.as_ptr()),
                    Some(&mut name_buf),
                    Some(&mut serial),
                    Some(&mut max_component),
                    Some(&mut flags),
                    Some(&mut fs_buf),
                );
                let name = String::from_utf16_lossy(&name_buf)
                    .trim_end_matches('\0')
                    .to_string();
                let fs = String::from_utf16_lossy(&fs_buf)
                    .trim_end_matches('\0')
                    .to_string();
                out.push(DiskInfo {
                    name: if name.is_empty() { format!("Local Disk ({}:)", (b'A' + letter as u8) as char) } else { name },
                    mount: root,
                    total_bytes: total,
                    free_bytes: total_free,
                    file_system: fs,
                });
            }
        }
        out.sort_by(|a, b| a.mount.cmp(&b.mount));
        out
    }

    pub fn gpus() -> Vec<GpuInfo> {
        use windows::Win32::Graphics::Gdi::{
            EnumDisplayDevicesW, DISPLAY_DEVICEW, DISPLAY_DEVICE_ACTIVE,
        };
        let mut out = Vec::new();
        unsafe {
            let mut index = 0u32;
            loop {
                let mut device = DISPLAY_DEVICEW {
                    cb: size_of::<DISPLAY_DEVICEW>() as u32,
                    ..Default::default()
                };
                if EnumDisplayDevicesW(None, index, &mut device, 0).as_bool() == false {
                    break;
                }
                index += 1;
                if device.StateFlags.contains(DISPLAY_DEVICE_ACTIVE) == false {
                    continue;
                }
                let name = String::from_utf16_lossy(&device.DeviceString)
                    .trim_end_matches('\0')
                    .to_string();
                if name.is_empty() {
                    continue;
                }
                if !out.iter().any(|g: &GpuInfo| g.name == name) {
                    out.push(GpuInfo {
                        name: name.clone(),
                        vendor: String::new(),
                        driver_version: String::new(),
                        vram_bytes: None,
                    });
                }
            }
        }
        out
    }

    pub fn cpu_name() -> String {
        use winreg::enums::HKEY_LOCAL_MACHINE;
        use winreg::RegKey;
        let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
        hklm.open_subkey("HARDWARE\\DESCRIPTION\\System\\CentralProcessor\\0")
            .ok()
            .and_then(|k| k.get_value::<String, _>("ProcessorNameString").ok())
            .map(|s| s.trim().to_string())
            .unwrap_or_else(|| "Unknown processor".to_string())
    }

    pub fn cpu_clock_mhz() -> Option<u64> {
        use winreg::enums::HKEY_LOCAL_MACHINE;
        use winreg::RegKey;
        let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
        hklm.open_subkey("HARDWARE\\DESCRIPTION\\System\\CentralProcessor\\0")
            .ok()
            .and_then(|k| k.get_value::<u32, _>("~MHz").ok())
            .map(u64::from)
    }

    #[allow(dead_code)]
    pub fn _unused(_: *mut c_void) {}
}

pub fn snapshot() -> AppResult<HardwareSnapshot> {
    #[cfg(windows)]
    {
        let (total, avail) = win::memory();
        let disks = win::disks();
        let gpu = win::gpus();
        Ok(HardwareSnapshot {
            timestamp_ms: now_ms(),
            cpu_percent: win::cpu_percent(),
            cpu_name: win::cpu_name(),
            cpu_cores: std::thread::available_parallelism().map(|n| n.get() as u32).unwrap_or(1),
            cpu_clock_mhz: win::cpu_clock_mhz(),
            memory_total_bytes: total,
            memory_available_bytes: avail,
            disks,
            gpu,
            uptime_seconds: win::uptime(),
        })
    }
    #[cfg(not(windows))]
    {
        Ok(HardwareSnapshot {
            timestamp_ms: now_ms(),
            cpu_percent: None,
            cpu_name: "Unavailable".into(),
            cpu_cores: 1,
            cpu_clock_mhz: None,
            memory_total_bytes: 0,
            memory_available_bytes: 0,
            disks: vec![],
            gpu: vec![],
            uptime_seconds: 0,
        })
    }
}

/// Runs a quick, non-destructive health check across battery, memory,
/// storage, CPU load and GPU. Purely informational: it never deletes files
/// or changes system configuration.
pub fn run_scan() -> AppResult<ScanReport> {
    let started = now_ms();
    let mut checks: Vec<ScanCheck> = Vec::new();
    let snap = snapshot()?;
    let battery = crate::battery::collect().unwrap_or_else(|_| crate::battery::BatteryInfo {
        present: false,
        percent: None,
        status: "unavailable".into(),
        ac_online: None,
        charging: None,
        full_charged: None,
        design_capacity_mwh: None,
        full_charge_capacity_mwh: None,
        cycle_count: None,
        health_percent: None,
        estimated_remaining_minutes: None,
        charge_limit: None,
        note: None,
    });

    // Battery
    if battery.present {
        let health = battery.health_percent;
        let (status, detail) = match health {
            Some(h) if h >= 80.0 => ("pass", format!("Battery health {h:.1}% of design capacity.")),
            Some(h) if h >= 60.0 => ("warn", format!("Battery health {h:.1}%. Consider conservation mode.")),
            Some(h) => ("warn", format!("Battery health {h:.1}%. Battery is aging; a replacement may help.")),
            None => ("pass", "Battery detected; capacity details unavailable.".into()),
        };
        checks.push(ScanCheck {
            id: "battery-health".into(),
            name: "Battery health".into(),
            status: status.into(),
            detail,
        });
    } else {
        checks.push(ScanCheck {
            id: "battery-health".into(),
            name: "Battery health".into(),
            status: "pass".into(),
            detail: "No battery detected (desktop or AC-powered).".into(),
        });
    }

    // Memory
    let mem_used = if snap.memory_total_bytes > 0 {
        Some(((snap.memory_total_bytes - snap.memory_available_bytes) as f64 / snap.memory_total_bytes as f64) * 100.0)
    } else {
        None
    };
    if let Some(used) = mem_used {
        let status = if used >= 90.0 { "warn" } else { "pass" };
        checks.push(ScanCheck {
            id: "memory".into(),
            name: "Memory".into(),
            status: status.into(),
            detail: format!(
                "{used:.0}% used of {:.1} GB.",
                snap.memory_total_bytes as f64 / 1024.0 / 1024.0 / 1024.0
            ),
        });
    }

    // Storage
    let mut disk_free_percent = None;
    if let Some(disk) = snap.disks.iter().max_by_key(|d| d.total_bytes) {
        if disk.total_bytes > 0 {
            let free = (disk.free_bytes as f64 / disk.total_bytes as f64) * 100.0;
            disk_free_percent = Some(free);
            let status = if free < 10.0 { "warn" } else { "pass" };
            checks.push(ScanCheck {
                id: "storage".into(),
                name: "Storage".into(),
                status: status.into(),
                detail: format!(
                    "{}: {:.0}% free of {:.1} GB.",
                    disk.mount,
                    free,
                    disk.total_bytes as f64 / 1024.0 / 1024.0 / 1024.0
                ),
            });
        }
    }

    // CPU load
    if let Some(cpu) = snap.cpu_percent {
        let status = if cpu >= 85.0 { "warn" } else { "pass" };
        checks.push(ScanCheck {
            id: "cpu".into(),
            name: "Processor".into(),
            status: status.into(),
            detail: format!("{cpu:.1}% load on {} cores.", snap.cpu_cores),
        });
    }

    // GPU
    if snap.gpu.is_empty() {
        checks.push(ScanCheck {
            id: "gpu".into(),
            name: "Graphics".into(),
            status: "pass".into(),
            detail: "No active display adapter reported.".into(),
        });
    } else {
        let names: Vec<String> = snap.gpu.iter().map(|g| g.name.clone()).collect();
        checks.push(ScanCheck {
            id: "gpu".into(),
            name: "Graphics".into(),
            status: "pass".into(),
            detail: names.join(", "),
        });
    }

    let passed = checks.iter().filter(|c| c.status == "pass").count() as u32;
    let warnings = checks.iter().filter(|c| c.status == "warn").count() as u32;
    let failed = checks.iter().filter(|c| c.status == "fail").count() as u32;
    let overall = if failed > 0 {
        "fail"
    } else if warnings > 0 {
        "warn"
    } else {
        "pass"
    };
    Ok(ScanReport {
        started_ms: started,
        finished_ms: now_ms(),
        overall: overall.into(),
        passed,
        warnings,
        failed,
        checks,
        battery_health_percent: battery.health_percent,
        memory_used_percent: mem_used,
        disk_free_percent,
        cpu_percent: snap.cpu_percent,
    })
}
