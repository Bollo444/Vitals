//! Vantage Free - free, no-paywall Lenovo Vantage companion.
//! Backend exposes read-only hardware inventory and safe,
//! user-initiated system actions through Tauri commands.

use serde::{Deserialize, Serialize};
use std::sync::Mutex;

mod ai;
mod battery;
mod device;
mod hardware;
mod memory;
mod network;
mod privacy;
mod settings;
mod startup;
pub mod thermal;
mod updates;

#[derive(Debug, Clone, Serialize)]
pub struct AppError {
    pub message: String,
}

impl From<String> for AppError {
    fn from(message: String) -> Self {
        Self { message }
    }
}

impl From<&str> for AppError {
    fn from(message: &str) -> Self {
        Self {
            message: message.to_string(),
        }
    }
}

impl std::fmt::Display for AppError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{}", self.message)
    }
}

impl std::error::Error for AppError {}

pub type AppResult<T> = Result<T, AppError>;

#[derive(Default)]
pub struct AppState {
    pub last_scan: Mutex<Option<hardware::ScanReport>>,
}

// ---------- Device ----------

#[tauri::command]
async fn get_device_info() -> AppResult<device::DeviceInfo> {
    // Run on a worker thread: the UI thread's COM apartment is used by the
    // webview runtime, which breaks WMI queries needed for the serial number.
    tauri::async_runtime::spawn_blocking(device::collect)
        .await
        .map_err(|e| AppError::from(format!("device info task failed: {e}")))?
}

/// Debug helper used by the probe example only.
pub fn debug_device() -> AppResult<device::DeviceInfo> {
    device::collect()
}

// ---------- Hardware sensors ----------

#[tauri::command]
fn get_hardware_snapshot() -> AppResult<hardware::HardwareSnapshot> {
    hardware::snapshot()
}

#[tauri::command]
fn run_scan() -> AppResult<hardware::ScanReport> {
    hardware::run_scan()
}

// ---------- Battery ----------

#[tauri::command]
fn get_battery_info() -> AppResult<battery::BatteryInfo> {
    battery::collect()
}

// ---------- Thermal sensors / fan mode ----------

#[tauri::command]
async fn get_thermal_status() -> AppResult<thermal::ThermalStatus> {
    tauri::async_runtime::spawn_blocking(thermal::collect)
        .await
        .map_err(|e| AppError::from(format!("thermal task failed: {e}")))?
}

#[tauri::command]
async fn set_fan_mode(mode: String) -> AppResult<thermal::ThermalStatus> {
    tauri::async_runtime::spawn_blocking(move || thermal::set_fan_mode(&mode))
        .await
        .map_err(|e| AppError::from(format!("fan mode task failed: {e}")))?
}

// ---------- Network ----------

#[tauri::command]
fn get_network_info() -> AppResult<network::NetworkInfo> {
    network::collect()
}

// ---------- Settings ----------

#[tauri::command]
fn get_settings() -> AppResult<settings::AppSettings> {
    settings::load()
}

#[tauri::command]
fn save_settings(settings: settings::AppSettings) -> AppResult<()> {
    settings::save(&settings)
}

// ---------- Privacy ----------

#[tauri::command]
fn get_privacy_report() -> AppResult<privacy::PrivacyReport> {
    privacy::collect()
}

#[tauri::command]
fn set_privacy(toggle: privacy::PrivacyToggle) -> AppResult<privacy::PrivacyReport> {
    privacy::toggle(&toggle)?;
    privacy::collect()
}

// ---------- Updates ----------

#[tauri::command]
async fn check_update_status() -> AppResult<updates::UpdateStatus> {
    Ok(updates::collect())
}

#[tauri::command]
fn get_update_history() -> AppResult<Vec<updates::UpdateEntry>> {
    Ok(updates::history())
}

// ---------- Actions ----------

#[derive(Debug, Deserialize)]
pub struct SettingsToggle {
    pub key: String,
    pub value: bool,
}

#[tauri::command]
fn apply_setting(toggle: SettingsToggle) -> AppResult<settings::AppSettings> {
    settings::apply_bool(&toggle.key, toggle.value)
}

#[tauri::command]
fn list_startup() -> AppResult<Vec<startup::StartupEntry>> {
    startup::list()
}

#[tauri::command]
fn set_startup_enabled(toggle: startup::StartupToggle) -> AppResult<()> {
    startup::set_enabled(&toggle)
}

#[tauri::command]
fn identify_startup(name: String) -> Option<String> {
    startup::identify(&name)
}

#[tauri::command]
fn clean_memory() -> AppResult<memory::CleanResult> {
    memory::clean()
}

#[tauri::command]
async fn ai_chat(request: ai::AiChatRequest) -> AppResult<ai::AiChatResponse> {
    let cfg = ai::load_config()?;
    if !cfg.enabled {
        return Err(AppError::from(
            "AI assistant is turned off. Enable it on the AI Assistant page and add your endpoint and key.",
        ));
    }
    let result = tauri::async_runtime::spawn_blocking(move || ai::chat(&cfg, &request))
        .await
        .map_err(|e| AppError::from(format!("AI task failed: {e}")))?;
    result
}

#[tauri::command]
fn get_ai_config() -> AppResult<ai::AiConfig> {
    ai::ai_get_config()
}

#[tauri::command]
async fn ai_test_connection() -> AppResult<String> {
    let cfg = ai::load_config()?;
    tauri::async_runtime::spawn_blocking(move || ai::test_connection(&cfg))
        .await
        .map_err(|e| AppError::from(format!("AI test failed: {e}")))?
}

#[tauri::command]
fn save_ai_config(config: ai::AiConfig) -> AppResult<ai::AiConfig> {
    ai::ai_save_config(config)
}

#[tauri::command]
fn launch_windows_settings(page: String) -> AppResult<()> {
    #[cfg(windows)]
    {
        let uri = match page.as_str() {
            "display" => "ms-settings:display",
            "sound" => "ms-settings:sound",
            "bluetooth" => "ms-settings:bluetooth",
            "network" => "ms-settings:network-status",
            "wifi" => "ms-settings:network-wifi",
            "battery" => "ms-settings:batterysaver",
            "power" => "ms-settings:powersleep",
            "privacy" => "ms-settings:privacy",
            "apps" => "ms-settings:appsfeatures",
            "update" => "ms-settings:windowsupdate",
            "about" => "ms-settings:about",
            "storage" => "ms-settings:storagesense",
            "mouse" => "ms-settings:mousetouchpad",
            "keyboard" => "ms-settings:typing",
            _ => return Err(AppError::from(format!("Unknown settings page: {page}"))),
        };
        std::process::Command::new("cmd")
            .args(["/C", "start", "", uri])
            .spawn()
            .map_err(|e| AppError::from(format!("Failed to open Windows Settings: {e}")))?;
    }
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState::default())
        .invoke_handler(tauri::generate_handler![
            get_device_info,
            get_hardware_snapshot,
            run_scan,
            get_battery_info,
            get_network_info,
            get_settings,
            save_settings,
            get_privacy_report,
            set_privacy,
            check_update_status,
            get_update_history,
            apply_setting,
            launch_windows_settings,
            list_startup,
            set_startup_enabled,
            identify_startup,
            clean_memory,
            get_thermal_status,
            set_fan_mode,
            ai_chat,
            ai_test_connection,
            get_ai_config,
            save_ai_config
        ])
        .run(tauri::generate_context!())
        .expect("error while running Vantage Free");
}
