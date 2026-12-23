//! Startup-app inventory and reversible enable/disable via Windows'
//! StartupApproved keys and the Startup folders. Never uninstalls or
//! deletes anything: disabling just records "disabled" in the same place
//! Task Manager does.

use crate::{AppError, AppResult};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StartupEntry {
    pub name: String,
    pub command: String,
    pub source: String,
    pub enabled: bool,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StartupToggle {
    pub name: String,
    pub enabled: bool,
}

const RUN: &str = "Software\\Microsoft\\Windows\\CurrentVersion\\Run";
const RUN_WOW: &str = "Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Run";
const RUN_ONCE: &str = "Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce";
const APPROVED: &str = "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\Run";
const APPROVED_WOW: &str = "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\Run32";
const APPROVED_FOLDER: &str =
    "Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\StartupFolder";

/// StartupApproved value layout: 12 bytes, first byte 0x02 (enabled) or
/// 0x03 (disabled).
fn is_enabled(approved: Option<&[u8]>) -> bool {
    match approved {
        Some(b) => b.first().map(|x| *x == 0x02 || *x == 0x06 || *x == 0x00).unwrap_or(true),
        None => true,
    }
}

fn blob(enabled: bool) -> Vec<u8> {
    let first = if enabled { 0x02 } else { 0x03 };
    let mut v = vec![first, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    v.truncate(12);
    v
}

#[cfg(windows)]
fn append_values(
    key: &winreg::RegKey,
    approved: Option<&winreg::RegKey>,
    source: &str,
    machine: bool,
    out: &mut Vec<StartupEntry>,
) {
    for item in key.enum_values() {
        let Ok((name, _)) = item else { continue };
        let cmd = key.get_value::<String, _>(&name).unwrap_or_default();
        if cmd.trim().is_empty() {
            continue;
        }
        let approved_bytes = approved
            .and_then(|a| a.get_raw_value(&name).ok())
            .map(|v| v.bytes);
        out.push(StartupEntry {
            name,
            command: cmd,
            source: format!("{source}{}", if machine { " (machine)" } else { "" }),
            enabled: is_enabled(approved_bytes.as_deref()),
        });
    }
}

#[cfg(windows)]
fn collect_run(
    hkcu: &winreg::RegKey,
    hklm: &winreg::RegKey,
    path: &str,
    approved_path: &str,
    source: &str,
    out: &mut Vec<StartupEntry>,
) {
    for (root, machine) in [(hkcu, false), (hklm, true)] {
        let Ok(key) = root.open_subkey(path) else { continue };
        let approved = if machine {
            hklm.open_subkey(approved_path).ok()
        } else {
            hkcu.open_subkey(approved_path).ok()
        };
        append_values(&key, approved.as_ref(), source, machine, out);
    }
}

#[cfg(windows)]
fn collect_folder(dir: &std::path::Path, source: &str, approved_root: &winreg::RegKey, out: &mut Vec<StartupEntry>) {
    let Ok(read) = std::fs::read_dir(dir) else { return };
    let approved = approved_root.open_subkey(APPROVED_FOLDER).ok();
    for entry in read.flatten() {
        let name = entry.file_name().to_string_lossy().to_string();
        if name.eq_ignore_ascii_case("desktop.ini") {
            continue;
        }
        let approved_bytes = approved
            .as_ref()
            .and_then(|a| a.get_raw_value(&name).ok())
            .map(|v| v.bytes);
        out.push(StartupEntry {
            name,
            command: entry.path().to_string_lossy().to_string(),
            source: source.to_string(),
            enabled: is_enabled(approved_bytes.as_deref()),
        });
    }
}

#[cfg(windows)]
pub fn list() -> AppResult<Vec<StartupEntry>> {
    use winreg::enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE};
    use winreg::RegKey;
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
    let mut out = Vec::new();
    collect_run(&hkcu, &hklm, RUN, APPROVED, "Registry (HKCU Run)", &mut out);
    collect_run(&hkcu, &hklm, RUN_WOW, APPROVED_WOW, "Registry (HKCU Run32)", &mut out);
    collect_run(&hkcu, &hklm, RUN_ONCE, APPROVED, "Registry (RunOnce)", &mut out);

    if let Ok(appdata) = std::env::var("APPDATA") {
        let dir = std::path::PathBuf::from(&appdata)
            .join("Microsoft\\Windows\\Start Menu\\Programs\\Startup");
        collect_folder(&dir, "Startup folder (user)", &hkcu, &mut out);
    }
    if let Ok(programdata) = std::env::var("PROGRAMDATA") {
        let dir = std::path::PathBuf::from(&programdata)
            .join("Microsoft\\Windows\\Start Menu\\Programs\\Startup");
        collect_folder(&dir, "Startup folder (all users)", &hklm, &mut out);
    }

    out.sort_by(|a, b| {
        b.enabled
            .cmp(&a.enabled)
            .then(a.name.to_lowercase().cmp(&b.name.to_lowercase()))
    });
    Ok(out)
}

#[cfg(windows)]
pub fn set_enabled(toggle: &StartupToggle) -> AppResult<()> {
    use winreg::enums::HKEY_CURRENT_USER;
    use winreg::RegKey;
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);

    let mut which: Option<&str> = None;
    if let Ok(k) = hkcu.open_subkey(RUN) {
        if k.get_value::<String, _>(&toggle.name).is_ok() {
            which = Some("Run");
        }
    }
    if which.is_none() {
        if let Ok(k) = hkcu.open_subkey(RUN_WOW) {
            if k.get_value::<String, _>(&toggle.name).is_ok() {
                which = Some("Run32");
            }
        }
    }
    if which.is_none() {
        if let Ok(k) = hkcu.open_subkey(RUN_ONCE) {
            if k.get_value::<String, _>(&toggle.name).is_ok() {
                which = Some("Run");
            }
        }
    }
    if which.is_none() {
        let mut exists = false;
        if let Ok(appdata) = std::env::var("APPDATA") {
            exists = std::path::PathBuf::from(appdata)
                .join("Microsoft\\Windows\\Start Menu\\Programs\\Startup")
                .join(&toggle.name)
                .exists();
        }
        if !exists {
            if let Ok(programdata) = std::env::var("PROGRAMDATA") {
                exists = std::path::PathBuf::from(programdata)
                    .join("Microsoft\\Windows\\Start Menu\\Programs\\Startup")
                    .join(&toggle.name)
                    .exists();
            }
        }
        if exists {
            which = Some("StartupFolder");
        }
    }

    let Some(which) = which else {
        return Err(AppError::from(format!(
            "Startup entry '{}' was not found; it may have been removed already.",
            toggle.name
        )));
    };
    let approved_path = match which {
        "Run" => APPROVED,
        "Run32" => APPROVED_WOW,
        _ => APPROVED_FOLDER,
    };
    let key = hkcu
        .create_subkey(approved_path)
        .map(|(k, _)| k)
        .map_err(|e| AppError::from(format!("Could not open StartupApproved: {e}")))?;
    let raw = winreg::RegValue {
        bytes: blob(toggle.enabled),
        vtype: winreg::enums::REG_BINARY,
    };
    key.set_raw_value(&toggle.name, &raw)
        .map_err(|e| AppError::from(format!("Could not update startup state: {e}")))?;
    Ok(())
}

#[cfg(not(windows))]
pub fn list() -> AppResult<Vec<StartupEntry>> {
    Ok(Vec::new())
}

#[cfg(not(windows))]
pub fn set_enabled(_toggle: &StartupToggle) -> AppResult<()> {
    Err(AppError::from("Startup management is only available on Windows."))
}

/// Maps a process or startup entry name to a friendly publisher name when
/// the built-in catalog recognises it. Pure string matching; no network.
pub fn identify(name: &str) -> Option<String> {
    let lower = name.to_lowercase();
    let map: &[(&str, &str)] = &[
        ("onedrive", "Microsoft"),
        ("teams", "Microsoft"),
        ("msedge", "Microsoft"),
        ("edge", "Microsoft"),
        ("chrome", "Google"),
        ("firefox", "Mozilla"),
        ("spotify", "Spotify"),
        ("discord", "Discord"),
        ("steam", "Valve"),
        ("slack", "Salesforce"),
        ("dropbox", "Dropbox"),
        ("zoom", "Zoom"),
        ("docker", "Docker"),
        ("node", "OpenJS Foundation"),
        ("python", "Python Software Foundation"),
        ("brave", "Brave Software"),
        ("opera", "Opera"),
        ("code", "Microsoft"),
        ("devenv", "Microsoft"),
        ("vbox", "Oracle"),
        ("vmware", "Broadcom"),
        ("epicgames", "Epic Games"),
        ("gamebar", "Microsoft"),
        ("lenovo", "Lenovo"),
        ("vantage", "Lenovo"),
    ];
    map.iter()
        .find(|(needle, _)| lower.contains(needle))
        .map(|(_, pub_)| pub_.to_string())
}
