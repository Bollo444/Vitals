//! Battery inventory via Windows power APIs.

use crate::AppResult;
use serde::Serialize;

#[cfg(windows)]
use windows::Win32::System::Power::{GetSystemPowerStatus, SYSTEM_POWER_STATUS};

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BatteryInfo {
    pub present: bool,
    pub percent: Option<u32>,
    pub status: String,
    pub ac_online: Option<bool>,
    pub charging: Option<bool>,
    pub full_charged: Option<bool>,
    pub design_capacity_mwh: Option<u64>,
    pub full_charge_capacity_mwh: Option<u64>,
    pub cycle_count: Option<u32>,
    pub health_percent: Option<f64>,
    pub estimated_remaining_minutes: Option<u32>,
    pub charge_limit: Option<u32>,
    pub note: Option<String>,
}

#[cfg(windows)]
fn read_status() -> BatteryInfo {
    unsafe {
        let mut status = SYSTEM_POWER_STATUS::default();
        let ok = GetSystemPowerStatus(&mut status).is_ok();
        if !ok {
            return unavailable("Windows did not return power status.");
        }
        let present = status.BatteryFlag & 0x80 == 0 && status.BatteryFlag != 0xFF;
        let percent = if present { Some(status.BatteryLifePercent as u32) } else { None };
        let ac_online = Some(status.ACLineStatus == 1);
        let charging = if present {
            let flag = status.BatteryFlag & 0x08 != 0;
            Some(flag || (status.BatteryLifePercent >= 100 && status.ACLineStatus == 1))
        } else {
            None
        };
        let full = if present {
            Some(status.BatteryFlag & 0x04 != 0 || status.BatteryLifePercent >= 100)
        } else {
            None
        };
        let status_text = if !present {
            "not detected"
        } else if charging.unwrap_or(false) {
            "charging"
        } else if full.unwrap_or(false) {
            "fully charged"
        } else {
            "discharging"
        }
        .to_string();
        let remaining = if status.BatteryLifeTime != u32::MAX && present {
            Some(status.BatteryLifeTime / 60)
        } else {
            None
        };
        let (design, full_cap, cycles) = read_wmi_battery();
        let health = match (design, full_cap) {
            (Some(d), Some(f)) if d > 0 => Some(((f as f64 / d as f64) * 100.0 * 10.0).round() / 10.0),
            _ => None,
        };
        BatteryInfo {
            present,
            percent,
            status: status_text,
            ac_online,
            charging,
            full_charged: full,
            design_capacity_mwh: design,
            full_charge_capacity_mwh: full_cap,
            cycle_count: cycles,
            health_percent: health,
            estimated_remaining_minutes: remaining,
            charge_limit: None,
            note: None,
        }
    }
}

#[cfg(windows)]
fn read_wmi_battery() -> (Option<u64>, Option<u64>, Option<u32>) {
    // Run on a dedicated thread: the UI thread's COM apartment is held by the
    // webview runtime, which makes CoInitializeEx(MULTITHREADED) fail there and
    // silently blanks the battery health/capacity fields.
    std::thread::Builder::new()
        .name("vf-battery".into())
        .spawn(|| read_wmi_battery_inner())
        .ok()
        .and_then(|h| h.join().ok())
        .unwrap_or((None, None, None))
}

#[cfg(windows)]
fn read_wmi_battery_inner() -> (Option<u64>, Option<u64>, Option<u32>) {
    use wmi::{COMLibrary, WMIConnection};
    #[derive(serde::Deserialize)]
    #[serde(rename_all = "PascalCase")]
    struct StaticData {
        designed_capacity: Option<u32>,
    }
    #[derive(serde::Deserialize)]
    #[serde(rename_all = "PascalCase")]
    struct FullData {
        full_charged_capacity: Option<u32>,
    }
    #[derive(serde::Deserialize)]
    #[serde(rename_all = "PascalCase")]
    struct CycleData {
        cycle_count: Option<u32>,
    }
    let mut design = None;
    let mut full = None;
    let mut cycles = None;
    let Ok(com) = COMLibrary::new() else {
        return (design, full, cycles);
    };
    let Ok(conn) = WMIConnection::with_namespace_path("ROOT\\WMI", com.into()) else {
        return (design, full, cycles);
    };
    if let Ok(rows) = conn.raw_query::<StaticData>("SELECT DesignedCapacity FROM BatteryStaticData") {
        design = rows.iter().find_map(|r| r.designed_capacity).map(u64::from);
    }
    if let Ok(rows) = conn.raw_query::<FullData>("SELECT FullChargedCapacity FROM BatteryFullChargedCapacity") {
        full = rows.iter().find_map(|r| r.full_charged_capacity).map(u64::from);
    }
    if let Ok(rows) = conn.raw_query::<CycleData>("SELECT CycleCount FROM BatteryCycleCount") {
        cycles = rows.iter().find_map(|r| r.cycle_count);
    }
    (design, full, cycles)
}

fn unavailable(note: &str) -> BatteryInfo {
    BatteryInfo {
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
        note: Some(note.into()),
    }
}

#[cfg(not(windows))]
fn read_status() -> BatteryInfo {
    unavailable("Battery information is only available on Windows.")
}

pub fn collect() -> AppResult<BatteryInfo> {
    Ok(read_status())
}
