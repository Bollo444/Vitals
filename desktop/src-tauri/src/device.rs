//! Device identity: model, serial, BIOS, OS and a computed warranty estimate.

use crate::AppResult;
use serde::Serialize;

#[cfg(windows)]
use winreg::enums::HKEY_LOCAL_MACHINE;
#[cfg(windows)]
use winreg::RegKey;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DeviceInfo {
    pub manufacturer: String,
    pub family: String,
    pub model: String,
    pub machine_type_model: String,
    pub serial: String,
    pub device_id: String,
    pub bios_version: String,
    pub bios_date: String,
    pub processor: String,
    pub total_memory_bytes: u64,
    pub logical_processors: u32,
    pub os_name: String,
    pub os_version: String,
    pub os_build: String,
    pub is_lenovo: bool,
    pub is_arm: bool,
    pub enclosure_type: String,
    pub secure_boot: Option<bool>,
    pub warranty: WarrantyInfo,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WarrantyInfo {
    pub available: bool,
    pub note: String,
}

#[cfg(windows)]
fn reg_string(root: &RegKey, path: &str, value: &str) -> Option<String> {
    root.open_subkey(path)
        .ok()
        .and_then(|k| k.get_value::<String, _>(value).ok())
        .filter(|s| !s.trim().is_empty())
}

#[cfg(windows)]
fn read_registry() -> DeviceInfo {
    let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
    let bios = "HARDWARE\\DESCRIPTION\\System\\BIOS";
    let cs = "HARDWARE\\DESCRIPTION\\System\\CentralProcessor\\0";
    let nt = "SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion";
    let os = "SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion";

    let manufacturer = reg_string(&hklm, bios, "SystemManufacturer")
        .unwrap_or_else(|| "Unknown manufacturer".to_string());
    let family = reg_string(&hklm, bios, "SystemFamily")
        .filter(|s| !s.eq_ignore_ascii_case("unknown") && !s.trim().is_empty())
        .or_else(|| reg_string(&hklm, bios, "SystemVersion"))
        .or_else(|| reg_string(&hklm, bios, "SystemProductName"))
        .unwrap_or_else(|| "Unknown family".to_string());
    let model = reg_string(&hklm, bios, "SystemProductName")
        .unwrap_or_else(|| "Unknown model".to_string());
    // SystemSKU is the marketing machine-type string on Lenovo
    // ("LENOVO_MT_83ED_BU_idea_FM_..."); the product number is the short
    // SystemProductName (e.g. "83ED").
    let machine_type_model = reg_string(&hklm, bios, "SystemProductName")
        .or_else(|| reg_string(&hklm, bios, "SystemSKU"))
        .or_else(|| reg_string(&hklm, bios, "BaseBoardProduct"))
        .unwrap_or_default();
    let serial = wmi_serial()
        .or_else(|| reg_string(&hklm, bios, "SystemSerialNumber"))
        .filter(|s| !s.eq_ignore_ascii_case("default string") && !s.trim().is_empty())
        .unwrap_or_else(wmi_serial_in_thread);
    let serial = serial.trim().trim_matches(|c: char| !c.is_ascii_alphanumeric() && c != '-').to_string();
    let bios_version = reg_string(&hklm, bios, "BIOSVersion")
        .or_else(|| reg_string(&hklm, bios, "BIOSDate"))
        .unwrap_or_default();
    let bios_date = reg_string(&hklm, bios, "BIOSDate").unwrap_or_default();
    let processor = reg_string(&hklm, cs, "ProcessorNameString")
        .unwrap_or_else(|| "Unknown processor".to_string());
    let mut os_name = reg_string(&hklm, os, "ProductName")
        .unwrap_or_else(|| "Windows".to_string());
    // Windows 11 still reports "Windows 10" in ProductName; fix it using the build.
    let os_build_probe = reg_string(&hklm, os, "CurrentBuild")
        .or_else(|| reg_string(&hklm, nt, "CurrentBuildNumber"))
        .unwrap_or_default();
    if os_name.contains("Windows 10")
        && os_build_probe.parse::<u32>().map(|b| b >= 22000).unwrap_or(false)
    {
        os_name = os_name.replace("Windows 10", "Windows 11");
    }
    let os_version = reg_string(&hklm, os, "DisplayVersion")
        .or_else(|| reg_string(&hklm, os, "CurrentVersion"))
        .unwrap_or_default();
    let os_build = reg_string(&hklm, os, "CurrentBuild")
        .or_else(|| reg_string(&hklm, nt, "CurrentBuildNumber"))
        .unwrap_or_default();

    let is_arm = reg_string(&hklm, cs, "ProcessorArchitecture").as_deref() == Some("ARM64")
        || reg_string(&hklm, "SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Environment", "PROCESSOR_ARCHITECTURE")
            .map(|a| a.eq_ignore_ascii_case("ARM64"))
            .unwrap_or(false);
    let total_memory_bytes = read_total_memory();
    let logical_processors = read_logical_processors();
    let is_lenovo = manufacturer.to_lowercase().contains("lenovo");
    let enclosure_type = read_chassis_type().unwrap_or_else(|| {
        if total_memory_bytes > 0 {
            "Notebook".to_string()
        } else {
            "Unknown".to_string()
        }
    });
    let secure_boot = read_secure_boot(&hklm);

    DeviceInfo {
        manufacturer,
        family,
        model,
        machine_type_model,
        serial,
        device_id: build_device_id(),
        bios_version,
        bios_date,
        processor,
        total_memory_bytes,
        logical_processors,
        os_name,
        os_version,
        os_build,
        is_lenovo,
        is_arm,
        enclosure_type,
        secure_boot,
        warranty: WarrantyInfo {
            available: false,
            note: "Warranty lookup is an online Lenovo service. Vantage Free works fully offline; check the Lenovo support site with your serial number.".to_string(),
        },
    }
}

#[cfg(windows)]
fn read_total_memory() -> u64 {
    // GlobalMemoryStatusEx from kernel32 via windows crate is not enabled; use WMI-free fallback.
    use std::mem::MaybeUninit;
    #[repr(C)]
    struct MemoryStatusEx {
        dw_length: u32,
        dw_memory_load: u32,
        ull_total_phys: u64,
        ull_avail_phys: u64,
        ull_total_page_file: u64,
        ull_avail_page_file: u64,
        ull_total_virtual: u64,
        ull_avail_virtual: u64,
        ull_avail_extended_virtual: u64,
    }
    #[link(name = "kernel32")]
    extern "system" {
        fn GlobalMemoryStatusEx(buffer: *mut MemoryStatusEx) -> i32;
    }
    unsafe {
        let mut status = MaybeUninit::<MemoryStatusEx>::zeroed();
        let ptr = status.as_mut_ptr();
        (*ptr).dw_length = std::mem::size_of::<MemoryStatusEx>() as u32;
        if GlobalMemoryStatusEx(ptr) != 0 {
            (*ptr).ull_total_phys
        } else {
            0
        }
    }
}

#[cfg(windows)]
fn read_logical_processors() -> u32 {
    std::thread::available_parallelism()
        .map(|n| n.get() as u32)
        .unwrap_or(1)
}

#[cfg(windows)]
fn read_secure_boot(hklm: &RegKey) -> Option<bool> {
    hklm.open_subkey("SYSTEM\\CurrentControlSet\\Control\\SecureBoot\\State")
        .ok()
        .and_then(|k| k.get_value::<u32, _>("UEFISecureBootEnabled").ok())
        .map(|v| v == 1)
}

/// Reads the SMBIOS chassis type from Win32_SystemEnclosure (WMI).
#[cfg(windows)]
fn read_chassis_type() -> Option<String> {
    #[derive(serde::Deserialize)]
    #[serde(rename_all = "PascalCase")]
    struct Enclosure {
        chassis_types: Option<Vec<u32>>,
    }
    let com = wmi::COMLibrary::new().ok()?;
    let conn = wmi::WMIConnection::with_namespace_path("ROOT\\CIMV2", com.into()).ok()?;
    let rows = conn
        .raw_query::<Enclosure>("SELECT ChassisTypes FROM Win32_SystemEnclosure")
        .ok()?;
    let code = rows.iter().flat_map(|r| r.chassis_types.clone().unwrap_or_default()).next()?;
    Some(
        match code {
            3 | 4 | 5 | 6 | 7 | 15 | 16 => "Notebook",
            8 | 9 | 10 | 11 | 12 | 14 => "Laptop",
            13 => "All-in-one",
            35 | 36 => "Mini PC",
            17 | 23 => "Server",
            30 => "Tablet",
            _ => "Desktop",
        }
        .to_string(),
    )
}

/// Serial number via Win32_BIOS, which reports the SMBIOS serial on
/// systems where the registry copy is missing.
/// WMI serial lookup on a dedicated OS thread with a clean COM apartment.
/// When the app runs inside Tauri the UI thread's COM apartment is occupied
/// by the webview runtime and CoInitializeEx(MULTITHREADED) can fail, so we
/// spawn a short-lived thread for the query.
#[cfg(windows)]
fn wmi_serial_in_thread() -> String {
    let handle = std::thread::Builder::new()
        .name("vf-serial".into())
        .spawn(|| wmi_serial());
    handle
        .ok()
        .and_then(|h| h.join().ok())
        .flatten()
        .unwrap_or_default()
}

#[cfg(windows)]
fn wmi_serial() -> Option<String> {
    #[derive(serde::Deserialize)]
    #[serde(rename_all = "PascalCase")]
    struct Bios {
        serial_number: Option<String>,
    }
    // The app may run on a thread without COM; initialise it defensively.
    // COMLibrary::new calls CoInitializeEx and holds the guard for the query.
    if let Ok(com) = wmi::COMLibrary::new() {
        if let Ok(conn) = wmi::WMIConnection::with_namespace_path("ROOT\\CIMV2", com.into()) {
            if let Ok(rows) = conn.raw_query::<Bios>("SELECT SerialNumber FROM Win32_BIOS") {
                return rows
                    .into_iter()
                    .find_map(|r| r.serial_number)
                    .filter(|s| !s.trim().is_empty() && !s.eq_ignore_ascii_case("default string"));
            }
        }
    }
    None
}

#[cfg(windows)]
fn build_device_id() -> String {
    let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
    let path = "SOFTWARE\\Microsoft\\Cryptography";
    reg_string(&hklm, path, "MachineGuid").unwrap_or_default()
}

#[cfg(not(windows))]
fn read_registry() -> DeviceInfo {
    DeviceInfo {
        manufacturer: "Unknown".into(),
        family: "Unknown".into(),
        model: "Unknown".into(),
        machine_type_model: String::new(),
        serial: String::new(),
        device_id: String::new(),
        bios_version: String::new(),
        bios_date: String::new(),
        processor: String::new(),
        total_memory_bytes: 0,
        logical_processors: 1,
        os_name: std::env::consts::OS.to_string(),
        os_version: String::new(),
        os_build: String::new(),
        is_lenovo: false,
        is_arm: false,
        enclosure_type: "Unknown".into(),
        secure_boot: None,
        warranty: WarrantyInfo {
            available: false,
            note: "Device identity is only available on Windows.".into(),
        },
    }
}

pub fn collect() -> AppResult<DeviceInfo> {
    Ok(read_registry())
}
