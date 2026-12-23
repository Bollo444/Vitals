//! Thermal sensors and Lenovo thermal (smart fan) mode control.
//!
//! Two independent layers:
//!
//! * **Read-only sensors** — Windows exposes ACPI thermal zones through the
//!   `\Thermal Zone Information(*)\Temperature` performance counter. This needs
//!   no elevated rights and works on any machine.
//! * **Smart fan mode** — on Lenovo machines the firmware exposes the
//!   `LENOVO_GAMEZONE_DATA` WMI class (ACPI `PNP0C14`) with `GetSmartFanMode` /
//!   `SetSmartFanMode`. This is the same surface Lenovo Vantage / Legion Space
//!   drive for the Quiet / Balanced / Performance thermal-mode switch.
//!   Reading works without admin rights; writing sits behind the firmware's
//!   own permission check, so we report the mode read-only when not elevated
//!   and return a clear error when a write is attempted without admin rights.
//!
//! Write path (probed on Lenovo Yoga Slim 7 14Q8X9, Snapdragon X Elite):
//!   `SetSmartFanMode(0x11)` -> `GetSmartFanMode` returns 17 (quiet)
//!   `SetSmartFanMode(0x13)` -> `GetSmartFanMode` returns 19 (balanced)
//!   `SetSmartFanMode(0x15)` -> `GetSmartFanMode` returns 21 (performance)
//! The firmware returns a *token* from `GetSmartFanMode` that is not the same
//! number you write. We accept the label, write the code, and verify by
//! reading the token back.

use crate::AppResult;
use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ThermalZone {
    pub name: String,
    pub celsius: f64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ThermalStatus {
    /// Sensor readings, hottest first.
    pub zones: Vec<ThermalZone>,
    pub hottest_celsius: Option<f64>,
    /// "quiet" | "balanced" | "performance" | "custom", or None when the
    /// firmware doesn't expose a mode.
    pub fan_mode: Option<String>,
    /// Raw token returned by `GetSmartFanMode` (17 / 19 / 21 on Yoga Slim 7).
    pub fan_mode_raw: Option<u32>,
    /// True when the `LENOVO_GAMEZONE_DATA` class is present.
    pub fan_control_available: bool,
    /// True when the firmware class exists but Windows refused access because
    /// the app is not elevated (the usual case for a normal launch).
    pub fan_access_denied: bool,
    /// True when the current process is elevated (writes need this).
    pub elevated: bool,
    /// Human hint shown by the UI, e.g. why the mode can't be changed.
    pub note: Option<String>,
}

const MODE_QUIET: u32 = 0x11;
const MODE_BALANCED: u32 = 0x13;
const MODE_PERFORMANCE: u32 = 0x15;

fn mode_label(raw: u32) -> &'static str {
    match raw {
        17 => "quiet",
        19 => "balanced",
        21 => "performance",
        _ => "custom",
    }
}

/// Value the firmware expects from `SetSmartFanMode` for a mode label.
fn write_value_for(label: &str) -> Option<u32> {
    match label.to_ascii_lowercase().as_str() {
        "quiet" | "silent" | "cool" => Some(MODE_QUIET),
        "balanced" | "auto" | "normal" => Some(MODE_BALANCED),
        "performance" | "max" | "turbo" => Some(MODE_PERFORMANCE),
        _ => None,
    }
}

pub fn collect() -> AppResult<ThermalStatus> {
    let mut zones = read_zones();
    zones.sort_by(|a, b| b.celsius.partial_cmp(&a.celsius).unwrap_or(std::cmp::Ordering::Equal));
    let hottest = zones.first().map(|z| z.celsius);
    let elevated = is_elevated();
    let state = read_fan_mode();

    let (fan_mode_raw, fan_class_present, access_denied) = match state {
        FanRead::Available(raw) => (raw, true, false),
        FanRead::AccessDenied => (None, true, true),
        FanRead::Unsupported => (None, false, false),
    };

    let note = match (fan_class_present, access_denied, fan_mode_raw, elevated) {
        (false, _, _, _) => Some(
            "This PC does not expose Lenovo thermal-mode control through firmware. Sensor readings above are still live."
                .to_string(),
        ),
        (true, true, _, _) => Some(
            "Lenovo fan control is present but Windows only allows it for an elevated app — run Vantage Free as administrator to see and change the fan mode."
                .to_string(),
        ),
        (true, false, None, _) => Some(
            "Lenovo thermal-mode class found but the current mode could not be read.".to_string(),
        ),
        (true, false, Some(_), false) => Some(
            "Changing the fan mode needs administrator rights — run Vantage Free as administrator.".to_string(),
        ),
        _ => None,
    };

    Ok(ThermalStatus {
        zones,
        hottest_celsius: hottest,
        fan_mode: fan_mode_raw.map(|raw| mode_label(raw).to_string()),
        fan_mode_raw,
        fan_control_available: fan_class_present && !access_denied,
        fan_access_denied: access_denied,
        elevated,
        note,
    })
}

/// Change the smart fan mode ("quiet" | "balanced" | "performance") and
/// return the fresh status so the UI updates.
pub fn set_fan_mode(mode: &str) -> AppResult<ThermalStatus> {
    let target = write_value_for(mode)
        .ok_or_else(|| crate::AppError::from(format!("Unknown fan mode: {mode}")))?;
    if !is_elevated() {
        return Err(crate::AppError::from(
            "Fan mode needs administrator rights. Right-click Vantage Free and choose 'Run as administrator', then try again.",
        ));
    }
    write_fan_mode(target)?;
    let status = collect()?;
    if let Some(raw) = status.fan_mode_raw {
        let got = mode_label(raw);
        if !got.eq_ignore_ascii_case(mode) {
            return Err(crate::AppError::from(format!(
                "The firmware did not accept the '{mode}' mode (it reports '{got}')."
            )));
        }
    }
    Ok(status)
}

// ---------------------------------------------------------------------------
// Thermal zones (perf counters, no admin needed)
// ---------------------------------------------------------------------------

#[cfg(windows)]
fn read_zones() -> Vec<ThermalZone> {
    read_perf_counter()
        .into_iter()
        .filter(|(_, c)| *c > 0.0 && *c < 130.0)
        .map(|(name, celsius)| ThermalZone { name, celsius })
        .collect()
}

#[cfg(windows)]
fn read_perf_counter() -> Vec<(String, f64)> {
    #[link(name = "pdh")]
    extern "system" {
        fn PdhOpenQueryW(data_source: *const u16, user_data: usize, query: *mut isize) -> u32;
        fn PdhAddEnglishCounterW(
            query: isize,
            counter_path: *const u16,
            user_data: usize,
            counter: *mut isize,
        ) -> u32;
        fn PdhCollectQueryData(query: isize) -> u32;
        fn PdhGetFormattedCounterArrayW(
            counter: isize,
            format: u32,
            buffer_size: *mut u32,
            item_count: *mut u32,
            buffer: *mut u8,
        ) -> u32;
        fn PdhCloseQuery(query: isize) -> u32;
    }

    const PDH_FMT_DOUBLE: u32 = 0x0000_0200;
    const PDH_MORE_DATA: u32 = 0x8000_07D2;

    #[repr(C)]
    struct PdhFmtCounterValue {
        c_status: u32,
        double_value: f64,
    }
    #[repr(C)]
    struct PdhFmtCounterValueItemW {
        sz_name: *const u16,
        fmt_value: PdhFmtCounterValue,
    }

    unsafe {
        let mut query: isize = 0;
        if PdhOpenQueryW(std::ptr::null(), 0, &mut query) != 0 {
            return Vec::new();
        }
        let path: Vec<u16> = "\\Thermal Zone Information(*)\\Temperature\0".encode_utf16().collect();
        let mut counter: isize = 0;
        if PdhAddEnglishCounterW(query, path.as_ptr(), 0, &mut counter) != 0 {
            PdhCloseQuery(query);
            return Vec::new();
        }
        // two collects so the counter has had time to produce a value
        PdhCollectQueryData(query);
        std::thread::sleep(std::time::Duration::from_millis(80));
        PdhCollectQueryData(query);

        let mut buf_size: u32 = 0;
        let mut item_count: u32 = 0;
        let mut rc = PdhGetFormattedCounterArrayW(
            counter,
            PDH_FMT_DOUBLE,
            &mut buf_size,
            &mut item_count,
            std::ptr::null_mut(),
        );
        let mut out = Vec::new();
        if rc == PDH_MORE_DATA && buf_size > 0 {
            let mut buf = vec![0u8; buf_size as usize];
            rc = PdhGetFormattedCounterArrayW(
                counter,
                PDH_FMT_DOUBLE,
                &mut buf_size,
                &mut item_count,
                buf.as_mut_ptr(),
            );
            if rc == 0 {
                let ptr = buf.as_ptr() as *const PdhFmtCounterValueItemW;
                for i in 0..item_count as usize {
                    let item = &*ptr.add(i);
                    if item.fmt_value.c_status != 0 {
                        continue;
                    }
                    let name = wide_to_string(item.sz_name);
                    // PDH reports this counter in Kelvin (e.g. 324.0 K).
                    let celsius = item.fmt_value.double_value - 273.15;
                    out.push((name, celsius));
                }
            }
        }
        PdhCloseQuery(query);
        out
    }
}

#[cfg(windows)]
fn wide_to_string(p: *const u16) -> String {
    if p.is_null() {
        return String::new();
    }
    unsafe {
        let mut len = 0usize;
        while *p.add(len) != 0 && len < 256 {
            len += 1;
        }
        String::from_utf16_lossy(std::slice::from_raw_parts(p, len))
    }
}

#[cfg(not(windows))]
fn read_zones() -> Vec<ThermalZone> {
    Vec::new()
}

// ---------------------------------------------------------------------------
// Lenovo smart fan mode (WMI, needs admin for writes)
// ---------------------------------------------------------------------------

#[cfg(windows)]
mod fan {
    use serde::{Deserialize, Serialize};
    use wmi::{COMLibrary, WMIConnection};

    // The wmi crate resolves the WMI class by the Rust struct's name, so this
    // must match `LENOVO_GAMEZONE_DATA` exactly (used by exec_instance_method).
    #[allow(non_camel_case_types)]
    #[derive(Deserialize, Debug)]
    struct LENOVO_GAMEZONE_DATA {
        #[serde(rename = "__Path")]
        path: Option<String>,
    }

    /// In-params for `SetSmartFanMode(Data)`. The MOF declares Data as an
    /// `[in] UINT32`; an empty struct works for the no-arg getter.
    #[derive(Serialize)]
    struct SetIn {
        #[serde(rename = "Data")]
        data: u32,
    }

    #[derive(Deserialize, Debug)]
    #[serde(rename_all = "PascalCase")]
    struct GetOut {
        #[serde(rename = "Data")]
        data: Option<u32>,
    }

    /// Result of reading the Lenovo smart-fan class.
    pub enum ReadState {
        /// The class exists and we got the current mode token (may be None if
        /// the getter failed after the class was found).
        Available(Option<u32>),
        /// The class exists but Windows denied access — typically because the
        /// process is not elevated (the WMI provider checks caller rights).
        AccessDenied,
        /// The class isn't present on this machine.
        Unsupported,
    }

    pub fn read() -> ReadState {
        // Dedicated thread: the UI thread's COM apartment is held by the
        // webview runtime, which breaks WMI method invocation there.
        std::thread::Builder::new()
            .name("vf-thermal-read".into())
            .spawn(read_inner)
            .ok()
            .and_then(|h| h.join().ok())
            .unwrap_or(ReadState::Unsupported)
    }

    fn read_inner() -> ReadState {
        let Ok(com) = COMLibrary::new() else {
            return ReadState::AccessDenied;
        };
        let Ok(conn) = WMIConnection::with_namespace_path("ROOT\\WMI", com.into()) else {
            return ReadState::AccessDenied;
        };
        let rows = match conn.raw_query::<LENOVO_GAMEZONE_DATA>("SELECT * FROM LENOVO_GAMEZONE_DATA") {
            Ok(rows) => rows,
            Err(e) => {
                let msg = e.to_string();
                // WBEM_E_ACCESS_DENIED (0x80041003) / E_ACCESSDENIED (0x80070005)
                if msg.contains("80041003") || msg.contains("80070005") || msg.to_lowercase().contains("access") {
                    return ReadState::AccessDenied;
                }
                return ReadState::Unsupported;
            }
        };
        let Some(path) = rows.into_iter().find_map(|r| r.path) else {
            return ReadState::Unsupported;
        };
        // Void getter with a single [out] param.
        let out: Result<GetOut, _> =
            conn.exec_instance_method::<LENOVO_GAMEZONE_DATA, _>(&path, "GetSmartFanMode", ());
        match out {
            Ok(o) => ReadState::Available(o.data),
            Err(e) => {
                let msg = e.to_string();
                if msg.contains("80041003") || msg.contains("80070005") {
                    ReadState::AccessDenied
                } else {
                    ReadState::Available(None)
                }
            }
        }
    }

    pub fn write(value: u32) -> Result<(), String> {
        std::thread::Builder::new()
            .name("vf-thermal-write".into())
            .spawn(move || write_inner(value))
            .map_err(|e| format!("could not start thermal task: {e}"))?
            .join()
            .map_err(|_| "thermal task panicked".to_string())?
    }

    fn write_inner(value: u32) -> Result<(), String> {
        let com = COMLibrary::new().map_err(|e| format!("COM init failed: {e}"))?;
        let conn = WMIConnection::with_namespace_path("ROOT\\WMI", com.into())
            .map_err(|e| format!("WMI connect failed: {e}"))?;
        let rows = conn
            .raw_query::<LENOVO_GAMEZONE_DATA>("SELECT * FROM LENOVO_GAMEZONE_DATA")
            .map_err(|e| format!("could not query LENOVO_GAMEZONE_DATA: {e}"))?;
        let path = rows
            .into_iter()
            .find_map(|r| r.path)
            .ok_or_else(|| "LENOVO_GAMEZONE_DATA instance was not found".to_string())?;
        let res: Result<(), _> = conn.exec_instance_method::<LENOVO_GAMEZONE_DATA, _>(
            &path,
            "SetSmartFanMode",
            &SetIn { data: value },
        );
        res.map_err(|e| format!("SetSmartFanMode failed: {e}"))
    }
}

/// Outcome of reading the Lenovo smart-fan class.
#[cfg(windows)]
enum FanRead {
    Available(Option<u32>),
    AccessDenied,
    Unsupported,
}

#[cfg(windows)]
fn read_fan_mode() -> FanRead {
    match fan::read() {
        fan::ReadState::Available(v) => FanRead::Available(v),
        fan::ReadState::AccessDenied => FanRead::AccessDenied,
        fan::ReadState::Unsupported => FanRead::Unsupported,
    }
}

#[cfg(windows)]
fn write_fan_mode(value: u32) -> AppResult<()> {
    fan::write(value).map_err(crate::AppError::from)
}

#[cfg(not(windows))]
enum FanRead {
    Available(Option<u32>),
    AccessDenied,
    Unsupported,
}

#[cfg(not(windows))]
fn read_fan_mode() -> FanRead {
    FanRead::Unsupported
}

#[cfg(not(windows))]
fn write_fan_mode(_value: u32) -> AppResult<()> {
    Err(crate::AppError::from("Fan control is only available on Windows."))
}

#[cfg(windows)]
fn is_elevated() -> bool {
    use windows::Win32::Foundation::{CloseHandle, HANDLE};
    use windows::Win32::Security::{
        GetTokenInformation, TokenElevation, TOKEN_ELEVATION, TOKEN_QUERY,
    };
    use windows::Win32::System::Threading::{GetCurrentProcess, OpenProcessToken};
    unsafe {
        let mut token = HANDLE::default();
        if OpenProcessToken(GetCurrentProcess(), TOKEN_QUERY, &mut token).is_err() {
            return false;
        }
        let mut elevation = TOKEN_ELEVATION::default();
        let mut len = 0u32;
        let ok = GetTokenInformation(
            token,
            TokenElevation,
            Some(&mut elevation as *mut _ as *mut std::ffi::c_void),
            std::mem::size_of::<TOKEN_ELEVATION>() as u32,
            &mut len,
        )
        .is_ok();
        let _ = CloseHandle(token);
        ok && elevation.TokenIsElevated != 0
    }
}

#[cfg(not(windows))]
fn is_elevated() -> bool {
    false
}
