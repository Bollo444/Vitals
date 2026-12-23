//! Privacy inventory: reports which Windows telemetry and app permissions
//! are currently enabled, and offers reversible user-consented toggles.
//! Vantage Free never sends any data anywhere.

use crate::{AppError, AppResult};
use serde::{Deserialize, Serialize};
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PrivacyReport {
    pub items: Vec<PrivacyItem>,
    pub note: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PrivacyItem {
    pub id: String,
    pub name: String,
    pub detail: String,
    /// True when the privacy-friendly state is active (telemetry off, etc.).
    pub protected: bool,
    pub actionable: bool,
    pub kind: String,
    pub settings_page: String,
    pub status: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PrivacyToggle {
    pub id: String,
    pub protected: bool,
}

#[cfg(windows)]
fn read_u32(hkcu: &winreg::RegKey, path: &str, value: &str) -> Option<u32> {
    hkcu.open_subkey(path)
        .ok()
        .and_then(|k| k.get_value::<u32, _>(value).ok())
}

#[cfg(windows)]
fn read_string(hkcu: &winreg::RegKey, path: &str, value: &str) -> Option<String> {
    hkcu.open_subkey(path)
        .ok()
        .and_then(|k| k.get_value::<String, _>(value).ok())
}

#[cfg(windows)]
fn write_u32(path: &str, value: &str, data: u32) -> AppResult<()> {
    let hkcu = winreg::RegKey::predef(winreg::enums::HKEY_CURRENT_USER);
    let key = hkcu
        .create_subkey(path)
        .map(|(k, _)| k)
        .map_err(|e| AppError::from(format!("Could not open {path}: {e}")))?;
    key.set_value(value, &data)
        .map_err(|e| AppError::from(format!("Could not write {value}: {e}")))?;
    Ok(())
}

#[cfg(windows)]
pub fn collect() -> AppResult<PrivacyReport> {
    use winreg::enums::HKEY_CURRENT_USER;
    use winreg::RegKey;
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);

    let telemetry = read_u32(
        &hkcu,
        "Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\DataCollection",
        "AllowTelemetry",
    )
    .or_else(|| {
        read_u32(
            &hkcu,
            "Software\\Microsoft\\Windows\\CurrentVersion\\Diagnostics\\DataCollection",
            "AllowTelemetry",
        )
    });
    let telemetry_level = match telemetry {
        Some(0) => "Security (minimum)",
        Some(1) => "Basic",
        Some(2) => "Enhanced",
        Some(_) => "Full",
        None => "Not set (Windows default)",
    };
    let inking = read_u32(&hkcu, "Software\\Microsoft\\InputPersonalization", "RestrictImplicitInkCollection");
    let typing = read_u32(&hkcu, "Software\\Microsoft\\InputPersonalization", "RestrictImplicitTextCollection");
    let feedback = read_u32(&hkcu, "Software\\Microsoft\\Siuf\\Rules", "NumberOfSIUFInPeriod");
    let ads = read_u32(&hkcu, "Software\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo", "Enabled");
    let activity = read_u32(&hkcu, "Software\\Microsoft\\Windows\\CurrentVersion\\Privacy", "PublishUserActivities");
    let microphone = read_string(&hkcu, "Software\\Microsoft\\Windows\\CurrentVersion\\CapabilityAccessManager\\ConsentStore\\microphone", "Value");
    let camera = read_string(&hkcu, "Software\\Microsoft\\Windows\\CurrentVersion\\CapabilityAccessManager\\ConsentStore\\webcam", "Value");

    let items = vec![
        PrivacyItem {
            id: "telemetry".into(),
            name: "Diagnostic data".into(),
            detail: format!("Windows diagnostic data level: {telemetry_level}."),
            protected: matches!(telemetry, Some(v) if v <= 1),
            actionable: true,
            kind: "telemetry".into(),
            settings_page: "privacy".into(),
            status: telemetry_level.into(),
        },
        PrivacyItem {
            id: "inking".into(),
            name: "Inking & typing personalization".into(),
            detail: if inking == Some(1) {
                "Restricted: your inking dictionary is not shared or stored.".into()
            } else {
                "Allowed: Windows may build a personal inking dictionary.".into()
            },
            protected: inking == Some(1),
            actionable: true,
            kind: "bool".into(),
            settings_page: "privacy".into(),
            status: if inking == Some(1) { "Restricted".into() } else { "Allowed".into() },
        },
        PrivacyItem {
            id: "typing".into(),
            name: "Typing personalization".into(),
            detail: if typing == Some(1) {
                "Restricted: your typing history is not shared.".into()
            } else {
                "Allowed: Windows may learn from your typing.".into()
            },
            protected: typing == Some(1),
            actionable: true,
            kind: "bool".into(),
            settings_page: "privacy".into(),
            status: if typing == Some(1) { "Restricted".into() } else { "Allowed".into() },
        },
        PrivacyItem {
            id: "feedback".into(),
            name: "Feedback requests".into(),
            detail: if feedback.unwrap_or(1) == 0 {
                "Windows will not ask you for feedback.".into()
            } else {
                "Windows may periodically request feedback.".into()
            },
            protected: feedback.unwrap_or(1) == 0,
            actionable: true,
            kind: "feedback".into(),
            settings_page: "privacy".into(),
            status: if feedback.unwrap_or(1) == 0 { "Off".into() } else { "On".into() },
        },
        PrivacyItem {
            id: "ads".into(),
            name: "Advertising ID".into(),
            detail: if ads == Some(0) {
                "Disabled: Windows will not use an advertising ID for you.".into()
            } else {
                "Enabled: apps may use your advertising ID.".into()
            },
            protected: ads == Some(0),
            actionable: true,
            kind: "bool".into(),
            settings_page: "privacy".into(),
            status: if ads == Some(0) { "Disabled".into() } else { "Enabled".into() },
        },
        PrivacyItem {
            id: "activity".into(),
            name: "Activity history".into(),
            detail: if activity == Some(0) {
                "Disabled: Windows does not publish your activity history.".into()
            } else {
                "Enabled: Windows may collect activity history.".into()
            },
            protected: activity == Some(0),
            actionable: true,
            kind: "bool".into(),
            settings_page: "privacy".into(),
            status: if activity == Some(0) { "Disabled".into() } else { "Enabled".into() },
        },
        PrivacyItem {
            id: "microphone".into(),
            name: "Microphone access".into(),
            detail: format!("Microphone consent: {}.", microphone.clone().unwrap_or_else(|| "unknown".into())),
            protected: microphone.as_deref() == Some("Deny"),
            actionable: false,
            kind: "info".into(),
            settings_page: "privacy".into(),
            status: microphone.clone().unwrap_or_else(|| "Unknown".into()),
        },
        PrivacyItem {
            id: "camera".into(),
            name: "Camera access".into(),
            detail: format!("Camera consent: {}.", camera.clone().unwrap_or_else(|| "unknown".into())),
            protected: camera.as_deref() == Some("Deny"),
            actionable: false,
            kind: "info".into(),
            settings_page: "privacy".into(),
            status: camera.clone().unwrap_or_else(|| "Unknown".into()),
        },
    ];

    Ok(PrivacyReport {
        items,
        note: "Vantage Free sends nothing anywhere. These switches edit your own Windows user settings (HKCU) and are fully reversible. Use the Windows Settings link for anything not covered here.".into(),
    })
}

#[cfg(windows)]
pub fn toggle(toggle: &PrivacyToggle) -> AppResult<()> {
    match (toggle.id.as_str(), toggle.protected) {
        ("telemetry", p) => {
            // 0 = Security, 1 = Basic, 2 = Enhanced, 3 = Full.
            // Protected -> Basic; off -> Full.
            write_u32(
                "Software\\Microsoft\\Windows\\CurrentVersion\\Diagnostics\\DataCollection",
                "AllowTelemetry",
                if p { 1 } else { 3 },
            )
        }
        ("inking", p) => write_u32(
            "Software\\Microsoft\\InputPersonalization",
            "RestrictImplicitInkCollection",
            if p { 1 } else { 0 },
        ),
        ("typing", p) => write_u32(
            "Software\\Microsoft\\InputPersonalization",
            "RestrictImplicitTextCollection",
            if p { 1 } else { 0 },
        ),
        ("feedback", p) => write_u32(
            "Software\\Microsoft\\Siuf\\Rules",
            "NumberOfSIUFInPeriod",
            if p { 0 } else { 1 },
        ),
        ("ads", p) => write_u32(
            "Software\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo",
            "Enabled",
            if p { 0 } else { 1 },
        ),
        ("activity", p) => write_u32(
            "Software\\Microsoft\\Windows\\CurrentVersion\\Privacy",
            "PublishUserActivities",
            if p { 0 } else { 1 },
        ),
        _ => Err(AppError::from(format!("This item is not editable here: {}", toggle.id))),
    }
}

#[cfg(not(windows))]
pub fn toggle(_toggle: &PrivacyToggle) -> AppResult<()> {
    Err(AppError::from("Privacy toggles are only available on Windows."))
}

#[cfg(not(windows))]
pub fn collect() -> AppResult<PrivacyReport> {
    Ok(PrivacyReport {
        items: Vec::new(),
        note: "Privacy inventory is only available on Windows.".into(),
    })
}

#[allow(dead_code)]
fn _unused(_: PathBuf) {}
