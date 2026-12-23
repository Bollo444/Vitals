//! Read-only Windows Update status and installed hotfix inventory.

use crate::AppResult;
use serde::Serialize;
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateStatus {
    pub current_version: String,
    pub build: String,
    pub os_name: String,
    pub pending_reboot: bool,
    pub last_installed: Option<UpdateEntry>,
    pub recent: Vec<UpdateEntry>,
    pub note: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateEntry {
    pub hotfix_id: String,
    pub description: String,
    pub installed_on: String,
    pub installed_by: String,
}

fn now_iso() -> String {
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    // Simple ISO-ish date without pulling a timezone library into the hot path.
    let days = now / 86_400;
    let (y, m, d) = civil_from_days(days as i64);
    format!("{y:04}-{m:02}-{d:02}")
}

/// Howard Hinnant's civil_from_days algorithm.
fn civil_from_days(z: i64) -> (i64, u32, u32) {
    let z = z + 719_468;
    let era = if z >= 0 { z } else { z - 146_096 } / 146_097;
    let doe = (z - era * 146_097) as u64;
    let yoe = (doe - doe / 1_460 + doe / 36_524 - doe / 146_096) / 365;
    let y = yoe as i64 + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = if mp < 10 { mp + 3 } else { mp - 9 };
    (if m <= 2 { y + 1 } else { y }, m as u32, d as u32)
}

#[cfg(windows)]
pub fn collect() -> UpdateStatus {
    use winreg::enums::HKEY_LOCAL_MACHINE;
    use winreg::RegKey;
    let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
    let nt = hklm
        .open_subkey("SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion")
        .ok();
    let get = |key: &str| -> String {
        nt.as_ref()
            .and_then(|k| k.get_value::<String, _>(key).ok())
            .unwrap_or_default()
    };
    let os_name = get("ProductName");
    let build = get("CurrentBuild");
    let version = get("DisplayVersion");
    let ubr = get("UBR");

    let pending = hklm
        .open_subkey("SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\WindowsUpdate\\Auto Update\\RebootRequired")
        .is_ok()
        || hklm
            .open_subkey("SYSTEM\\CurrentControlSet\\Control\\Session Manager")
            .ok()
            .and_then(|k| k.get_value::<Vec<String>, _>("PendingFileRenameOperations").ok())
            .map(|v| !v.is_empty())
            .unwrap_or(false);

    #[derive(serde::Deserialize)]
    #[serde(rename_all = "PascalCase")]
    struct HotFix {
        hot_fix_id: Option<String>,
        description: Option<String>,
        installed_on: Option<String>,
        installed_by: Option<String>,
    }

    let mut entries: Vec<UpdateEntry> = Vec::new();
    if let Ok(com) = wmi::COMLibrary::new() {
        if let Ok(conn) = wmi::WMIConnection::with_namespace_path("ROOT\\CIMV2", com.into()) {
            if let Ok(rows) = conn.raw_query::<HotFix>("SELECT HotFixID, Description, InstalledOn, InstalledBy FROM Win32_QuickFixEngineering") {
                for r in rows {
                    let id = r.hot_fix_id.unwrap_or_default();
                    if id.is_empty() {
                        continue;
                    }
                    entries.push(UpdateEntry {
                        hotfix_id: id,
                        description: r.description.unwrap_or_default(),
                        installed_on: r.installed_on.unwrap_or_default(),
                        installed_by: r.installed_by.unwrap_or_default(),
                    });
                }
            }
        }
    }
    entries.sort_by(|a, b| b.installed_on.cmp(&a.installed_on));
    let last_installed = entries.first().cloned();
    let recent: Vec<UpdateEntry> = entries.into_iter().take(12).collect();

    UpdateStatus {
        current_version: version,
        build: format!("{build}.{ubr}"),
        os_name,
        pending_reboot: pending,
        last_installed,
        recent,
        note: String::new(),
    }
}

#[cfg(not(windows))]
pub fn collect() -> UpdateStatus {
    UpdateStatus {
        current_version: String::new(),
        build: String::new(),
        os_name: std::env::consts::OS.to_string(),
        pending_reboot: false,
        last_installed: None,
        recent: Vec::new(),
        note: "Windows Update status is only available on Windows.".into(),
    }
}

pub fn history() -> Vec<UpdateEntry> {
    collect().recent
}

pub fn _now_iso_unused() -> String {
    now_iso()
}

#[allow(dead_code)]
pub fn _keep() -> AppResult<()> {
    let _ = now_iso();
    Ok(())
}
