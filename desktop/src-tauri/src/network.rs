//! Network connection inventory via native Windows APIs. No elevation required.

use crate::AppResult;
use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NetworkInfo {
    pub connected: bool,
    pub interface: Option<String>,
    pub ssid: Option<String>,
    pub signal_percent: Option<u32>,
    pub signal_label: Option<String>,
    pub security: Option<String>,
    pub profile: Option<String>,
    pub adapters: Vec<AdapterInfo>,
    pub note: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AdapterInfo {
    pub name: String,
    pub description: String,
    pub mac: Option<String>,
    pub status: String,
    pub connected: bool,
    pub link_speed_mbps: Option<u64>,
}

#[cfg(windows)]
fn read() -> NetworkInfo {
    use windows::Win32::NetworkManagement::IpHelper::{
        GetAdaptersAddresses, GAA_FLAG_INCLUDE_PREFIX, IF_TYPE_IEEE80211, IP_ADAPTER_ADDRESSES_LH,
    };
    use windows::Win32::NetworkManagement::Ndis::IfOperStatusUp;
    use windows::Win32::Networking::WinSock::{AF_INET, AF_UNSPEC, SOCKADDR, SOCKADDR_IN};

    fn pwstr_to_string(p: windows::core::PWSTR) -> String {
        if p.is_null() {
            return String::new();
        }
        let mut len = 0usize;
        unsafe {
            while *p.0.add(len) != 0 {
                len += 1;
            }
            String::from_utf16_lossy(std::slice::from_raw_parts(p.0, len))
        }
    }

    let mut adapters: Vec<AdapterInfo> = Vec::new();
    let mut note: Option<String> = None;
    let mut best: Option<NetworkInfo> = None;

    unsafe {
        let mut size: u32 = 16 * 1024;
        let mut buffer: Vec<u8> = vec![0; size as usize];
        let mut rc = GetAdaptersAddresses(
            AF_UNSPEC.0 as u32,
            GAA_FLAG_INCLUDE_PREFIX,
            None,
            Some(buffer.as_mut_ptr() as *mut IP_ADAPTER_ADDRESSES_LH),
            &mut size,
        );
        if rc == windows::Win32::Foundation::ERROR_BUFFER_OVERFLOW.0 {
            buffer = vec![0; size as usize];
            rc = GetAdaptersAddresses(
                AF_UNSPEC.0 as u32,
                GAA_FLAG_INCLUDE_PREFIX,
                None,
                Some(buffer.as_mut_ptr() as *mut IP_ADAPTER_ADDRESSES_LH),
                &mut size,
            );
        }
        if rc != 0 {
            note = Some(format!("Unable to enumerate network adapters (error {rc})."));
        } else {
            let mut ptr = buffer.as_ptr() as *const IP_ADAPTER_ADDRESSES_LH;
            while !ptr.is_null() {
                let a = &*ptr;
                ptr = a.Next;
                let name = pwstr_to_string(a.FriendlyName);
                let desc = pwstr_to_string(a.Description);
                if desc.is_empty() && name.is_empty() {
                    continue;
                }
                let up = a.OperStatus == IfOperStatusUp;
                let bytes = &a.PhysicalAddress[..(a.PhysicalAddressLength as usize).min(8)];
                let mac = if bytes.is_empty() {
                    None
                } else {
                    Some(bytes.iter().map(|b| format!("{b:02X}")).collect::<Vec<_>>().join(":"))
                };
                let link_speed = if a.TransmitLinkSpeed > 0 && up {
                    Some(a.TransmitLinkSpeed / 1_000_000)
                } else {
                    None
                };
                let is_wifi = a.IfType == IF_TYPE_IEEE80211 && !desc.to_lowercase().contains("virtual");
                let is_ethernet = a.IfType == 6 && !desc.to_lowercase().contains("virtual");
                adapters.push(AdapterInfo {
                    name: name.clone(),
                    description: if is_wifi { "Wi-Fi".into() } else if is_ethernet { "Ethernet".into() } else { "Adapter".into() },
                    mac,
                    status: if up { "connected".into() } else { "disconnected".into() },
                    connected: up,
                    link_speed_mbps: link_speed,
                });
                if !up || best.is_some() {
                    continue;
                }
                // Find the IPv4 gateway for this adapter.
                let mut gateway: Option<String> = None;
                let mut gw = a.FirstGatewayAddress;
                while !gw.is_null() {
                    let sa = (*gw).Address.lpSockaddr;
                    if !sa.is_null() && (*sa).sa_family == AF_INET {
                        let sin = &*(sa as *const SOCKADDR_IN);
                        let o = sin.sin_addr.S_un.S_un_b;
                        let ip = format!("{}.{}.{}.{}", o.s_b1, o.s_b2, o.s_b3, o.s_b4);
                        if ip != "0.0.0.0" {
                            gateway = Some(ip);
                            break;
                        }
                    }
                    gw = (*gw).Next;
                }
                // Find an IPv4 address for this adapter.
                let mut ipv4: Option<String> = None;
                let mut ua = a.FirstUnicastAddress;
                while !ua.is_null() {
                    let sa = (*ua).Address.lpSockaddr;
                    if !sa.is_null() && (*sa).sa_family == AF_INET {
                        let sin = &*(sa as *const SOCKADDR_IN);
                        let o = sin.sin_addr.S_un.S_un_b;
                        ipv4 = Some(format!("{}.{}.{}.{}", o.s_b1, o.s_b2, o.s_b3, o.s_b4));
                        break;
                    }
                    ua = (*ua).Next;
                }
                let _ = std::mem::size_of::<SOCKADDR>();
                // Best-effort SSID via the WLAN API when this is a Wi-Fi adapter.
                let ssid = if is_wifi {
                    crate::network::wifi_ssid(&name)
                } else {
                    None
                };
                let label = if is_wifi {
                    Some(if gateway.is_some() { "Connected" } else { "Connected (no gateway)" }.to_string())
                } else {
                    Some("Connected".to_string())
                };
                best = Some(NetworkInfo {
                    connected: true,
                    interface: Some(name.clone()),
                    ssid: ssid.clone(),
                    signal_percent: None,
                    signal_label: label,
                    security: Some(if is_wifi { "Wi-Fi".into() } else { "Ethernet".into() }),
                    profile: ipv4,
                    adapters: Vec::new(),
                    note: None,
                });
            }
        }
    }

    match best {
        Some(mut net) => {
            net.adapters = adapters;
            net
        }
        None => NetworkInfo {
            connected: false,
            interface: None,
            ssid: None,
            signal_percent: None,
            signal_label: None,
            security: None,
            profile: None,
            adapters,
            note: Some(note.unwrap_or_else(|| "No active network connection.".into())),
        },
    }
}

/// Returns the SSID of the currently connected wireless network, if the
/// WLAN WMI provider is available without elevation.
#[cfg(windows)]
fn wifi_ssid(hint: &str) -> Option<String> {
    use wmi::{COMLibrary, WMIConnection};
    #[derive(serde::Deserialize)]
    #[serde(rename_all = "PascalCase")]
    struct WlanAssoc {
        ssid: Option<String>,
        #[serde(rename = "MSI_SSID")]
        _msi_ssid: Option<String>,
    }
    let com = COMLibrary::new().ok()?;
    let conn = WMIConnection::with_namespace_path("ROOT\\WMI", com.into()).ok()?;
    let rows = conn
        .raw_query::<WlanAssoc>("SELECT SSID FROM MSNdis_80211_ServiceSetIdentifier WHERE Active=TRUE")
        .ok()?;
    let _ = hint;
    rows.into_iter().find_map(|r| r.ssid).filter(|s| !s.is_empty())
}

#[cfg(not(windows))]
fn read() -> NetworkInfo {
    NetworkInfo {
        connected: false,
        interface: None,
        ssid: None,
        signal_percent: None,
        signal_label: None,
        security: None,
        profile: None,
        adapters: Vec::new(),
        note: Some("Network inventory is only available on Windows.".into()),
    }
}

pub fn collect() -> AppResult<NetworkInfo> {
    Ok(read())
}
