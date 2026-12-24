//! Memory cleaner: asks Windows to trim working sets of user processes.
//! This is the standard, safe behaviour of Windows memory-cleaning tools
//! (EmptyWorkingSet); it never kills processes and is fully reversible -
//! Windows refills memory on demand.

use crate::{AppError, AppResult};
use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CleanResult {
    pub before_mb: u64,
    pub after_mb: u64,
    pub working_set_trimmed: u64,
    pub processes_trimmed: u32,
    pub note: String,
}

#[cfg(windows)]
fn memory_used_mb() -> u64 {
    use windows::Win32::System::SystemInformation::{
        GlobalMemoryStatusEx, MEMORYSTATUSEX,
    };
    let mut s = MEMORYSTATUSEX {
        dwLength: std::mem::size_of::<MEMORYSTATUSEX>() as u32,
        ..Default::default()
    };
    unsafe {
        if GlobalMemoryStatusEx(&mut s).is_ok() {
            (s.ullTotalPhys.saturating_sub(s.ullAvailPhys)) / (1024 * 1024)
        } else {
            0
        }
    }
}

#[cfg(windows)]
pub fn clean() -> AppResult<CleanResult> {
    use windows::Win32::Foundation::CloseHandle;
    use windows::Win32::System::Diagnostics::ToolHelp::{
        CreateToolhelp32Snapshot, Process32FirstW, Process32NextW, PROCESSENTRY32W,
        TH32CS_SNAPPROCESS,
    };
    use windows::Win32::System::ProcessStatus::EmptyWorkingSet;
    use windows::Win32::System::Threading::{
        GetCurrentProcessId, OpenProcess, PROCESS_QUERY_INFORMATION, PROCESS_SET_QUOTA,
    };

    let before = memory_used_mb();
    let my_pid = unsafe { GetCurrentProcessId() };
    let mut trimmed = 0u32;
    let freed_bytes = 0u64;

    unsafe {
        let snapshot = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0)
            .map_err(|e| AppError::from(format!("Could not enumerate processes: {e}")))?;
        let mut entry = PROCESSENTRY32W {
            dwSize: std::mem::size_of::<PROCESSENTRY32W>() as u32,
            ..Default::default()
        };
        let mut ok = Process32FirstW(snapshot, &mut entry).is_ok();
        while ok {
            let pid = entry.th32ProcessID;
            if pid > 0 && pid != my_pid {
                if let Ok(handle) = OpenProcess(PROCESS_QUERY_INFORMATION | PROCESS_SET_QUOTA, false, pid) {
                    // Flush the working set: pages stay in the standby list
                    // and are reloaded by Windows on demand.
                    if EmptyWorkingSet(handle).is_ok() {
                        trimmed += 1;
                    }
                    let _ = CloseHandle(handle);
                }
            }
            ok = Process32NextW(snapshot, &mut entry).is_ok();
        }
        let _ = CloseHandle(snapshot);
    }
    std::thread::sleep(std::time::Duration::from_millis(150));
    let after = memory_used_mb();
    let _ = freed_bytes;
    let note = format!(
        "Working sets trimmed for {trimmed} user processes. No process was closed and Windows reloads pages on demand."
    );
    Ok(CleanResult {
        before_mb: before,
        after_mb: after,
        working_set_trimmed: freed_bytes,
        processes_trimmed: trimmed,
        note,
    })
}

#[cfg(not(windows))]
pub fn clean() -> AppResult<CleanResult> {
    Err(AppError::from("Memory cleaning is only available on Windows."))
}
