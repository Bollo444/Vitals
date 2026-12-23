//! App preferences and user-consented Windows preference toggles.
//! Nothing here is applied silently: every change is an explicit user action.

use crate::{AppError, AppResult};
use serde::{Deserialize, Serialize};
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct AppSettings {
    pub theme: String,
    pub auto_refresh: bool,
    pub refresh_seconds: u32,
    pub show_serial: bool,
    pub notifications: bool,
    pub start_with_windows: bool,
    pub compact_cards: bool,
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            theme: "system".into(),
            auto_refresh: true,
            refresh_seconds: 2,
            show_serial: true,
            notifications: true,
            start_with_windows: false,
            compact_cards: false,
        }
    }
}

fn data_dir() -> PathBuf {
    #[cfg(windows)]
    {
        if let Ok(appdata) = std::env::var("APPDATA") {
            let base = PathBuf::from(appdata);
            let new_dir = base.join("Vitals");
            let old_dir = base.join("VantageFree");
            // One-time migration from the earlier working name ("Vantage Free"):
            // keep the user's settings and AI config when they upgrade.
            if !new_dir.exists() && old_dir.exists() {
                if std::fs::create_dir_all(&new_dir).is_ok() {
                    if let Ok(entries) = std::fs::read_dir(&old_dir) {
                        for entry in entries.flatten() {
                            let from = entry.path();
                            if from.is_file() {
                                if let Some(name) = from.file_name() {
                                    let _ = std::fs::copy(&from, new_dir.join(name));
                                }
                            }
                        }
                    }
                }
            }
            return new_dir;
        }
    }
    std::env::temp_dir().join("Vitals")
}

fn settings_path() -> PathBuf {
    data_dir().join("settings.json")
}

pub fn load() -> AppResult<AppSettings> {
    let path = settings_path();
    if !path.exists() {
        return Ok(AppSettings::default());
    }
    let raw = std::fs::read_to_string(&path)
        .map_err(|e| AppError::from(format!("Could not read settings: {e}")))?;
    serde_json::from_str::<AppSettings>(&raw)
        .map_err(|e| AppError::from(format!("Invalid settings file: {e}")))
}

pub fn save(settings: &AppSettings) -> AppResult<()> {
    let dir = data_dir();
    std::fs::create_dir_all(&dir)
        .map_err(|e| AppError::from(format!("Could not create settings folder: {e}")))?;
    let json = serde_json::to_string_pretty(settings)
        .map_err(|e| AppError::from(format!("Could not serialize settings: {e}")))?;
    std::fs::write(settings_path(), json)
        .map_err(|e| AppError::from(format!("Could not write settings: {e}")))?;
    Ok(())
}

/// Applies a boolean preference to the Windows user hive (HKCU) or the
/// Startup folder. Returns the refreshed settings.
pub fn apply_bool(key: &str, value: bool) -> AppResult<AppSettings> {
    let mut settings = load().unwrap_or_default();
    match key {
        "autoRefresh" => settings.auto_refresh = value,
        "showSerial" => settings.show_serial = value,
        "notifications" => settings.notifications = value,
        "compactCards" => settings.compact_cards = value,
        "startWithWindows" => {
            settings.start_with_windows = value;
            set_startup(value)?;
        }
        "darkTheme" => {
            settings.theme = if value { "dark".into() } else { "light".into() };
        }
        "highContrast" => {
            #[cfg(windows)]
            {
                // Toggle the user's high contrast flag. This is fully reversible.
                let hkcu = winreg::RegKey::predef(winreg::enums::HKEY_CURRENT_USER);
                let path = "Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\HighContrast";
                if let Ok(k) = hkcu.create_subkey(path).map(|(k, _)| k) {
                    let _ = k.set_value("HighContrast", &(if value { 1u32 } else { 0u32 }));
                }
            }
        }
        "enableDevMode" => {
            #[cfg(windows)]
            {
                let hkcu = winreg::RegKey::predef(winreg::enums::HKEY_CURRENT_USER);
                if let Ok(k) = hkcu.create_subkey("Software\\Microsoft\\Windows\\CurrentVersion\\AppModelUnlock").map(|(k, _)| k) {
                    let _ = k.set_value("AllowDevelopmentWithoutDevLicense", &(if value { 1u32 } else { 0u32 }));
                }
            }
        }
        "transparency" => {
            #[cfg(windows)]
            {
                let hkcu = winreg::RegKey::predef(winreg::enums::HKEY_CURRENT_USER);
                let path = "Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize";
                if let Ok(k) = hkcu.create_subkey(path).map(|(k, _)| k) {
                    let _ = k.set_value("EnableTransparency", &(if value { 1u32 } else { 0u32 }));
                }
            }
        }
        "hourlyChime" => {
            #[cfg(windows)]
            {
                // Windows sound scheme event is stored as a REG_SZ; keep our own flag only.
                let _ = value;
            }
        }
        _ => return Err(AppError::from(format!("Unknown setting: {key}"))),
    }
    save(&settings)?;
    Ok(settings)
}

#[cfg(windows)]
fn set_startup(enabled: bool) -> AppResult<()> {
    let hkcu = winreg::RegKey::predef(winreg::enums::HKEY_CURRENT_USER);
    let run = hkcu
        .open_subkey_with_flags(
            "Software\\Microsoft\\Windows\\CurrentVersion\\Run",
            winreg::enums::KEY_SET_VALUE,
        )
        .or_else(|_| hkcu.create_subkey("Software\\Microsoft\\Windows\\CurrentVersion\\Run").map(|(k, _)| k))
        .map_err(|e| AppError::from(format!("Could not open startup registry key: {e}")))?;
    if enabled {
        let exe = std::env::current_exe()
            .map(|p| p.to_string_lossy().to_string())
            .unwrap_or_else(|_| "vitals.exe".into());
        run.set_value("Vitals", &format!("\"{exe}\""))
            .map_err(|e| AppError::from(format!("Could not register startup entry: {e}")))?;
    } else {
        let _ = run.delete_value("Vitals");
        // clean up the entry written by the earlier working name
        let _ = run.delete_value("VantageFree");
    }
    Ok(())
}

#[cfg(not(windows))]
fn set_startup(_enabled: bool) -> AppResult<()> {
    Ok(())
}
