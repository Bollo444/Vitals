<img src="assets/icon.svg" width="64" height="64" alt="">

# Lenovo Vantage [CLONE] — **Vantage Free**

A free, open, **no-paywall** alternative to Lenovo Vantage for Windows. Clean-room rebuild: every feature unlocked, no Lenovo ID, no subscriptions, no hardware-store upsells, no telemetry. Everything runs locally on your PC.

Created in DeepAI Code.

![Vantage Free home dashboard](analysis/qa/light-home.png)

## What's inside

- **Desktop app** — Tauri v2 (Rust backend + React/TypeScript frontend) in [`desktop/`](desktop/). Native Windows binary ~10 MB, uses the WebView2 runtime already on Windows 11, works on x64 and ARM64.
- **Pages** — Home dashboard, **AI Assistant** (bring-your-own-key chat about your PC), Smart Performance, My device, Battery, Storage, Network, Hardware diagnostics (scan + **thermal sensors & fan mode**), Windows Update, Privacy, Startup apps, Utilities (memory cleaner, cleanup guides, quick settings), Settings, About.
- **AI (optional, free)** — point it at any OpenAI-compatible endpoint or Anthropic-style gateway (including a local one like `http://127.0.0.1:8787`). The URL, model and key are stored only in `%APPDATA%\VantageFree\ai.json`; the assistant sees a short hardware summary (no serial, no device ID, no cloud drives) and talks to your endpoint only when you press Send.
- **Thermal & fan control** — live ACPI thermal zones from Windows (no admin needed) plus the Lenovo smart-fan mode the firmware exposes (`LENOVO_GAMEZONE_DATA`): Quiet / Balanced / Performance, the same switch Lenovo Vantage uses. Reading/writing that mode talks to the EC through the firmware's own WMI class, so Windows only allows it for an elevated app — Vantage Free shows the live mode when run as administrator and otherwise explains why it can't. It does not write to the BIOS, flash firmware, or bypass the EC's temperature limits.
- **Backend commands** — device identity (registry), live CPU/memory/disk/GPU snapshot (Win32), battery health & cycle count (power API + WMI), **thermal zones + Lenovo fan mode (PDH + WMI)**, network adapters (`GetAdaptersAddresses`), startup entries (`StartupApproved` + Startup folders, reversible), privacy switches (HKCU, reversible), Windows Update state + hotfix list, safe memory cleaner (`EmptyWorkingSet`).
- **No network calls, no accounts, no paywalls.** Settings are plain JSON in `%APPDATA%\VantageFree\settings.json`. (The optional AI assistant is the only thing that talks to the network, and only when you press Send.)

## Quick start

```powershell
cd desktop
npm install
npm run tauri dev      # run the desktop app
npm run tauri build    # build installer (NSIS + MSI)
```

Browser preview with demo data: `npm run dev` → http://127.0.0.1:5173 (the UI detects there is no Tauri bridge and switches to sample data automatically).

See [`desktop/README.md`](desktop/README.md) for the full feature table, architecture and honest limits.

## Reverse-engineering notes

The original Vantage UI is a web-based React app (micro-frontends served in WebView2 from `C:\ProgramData\Lenovo\Vantage\WebApps\consumer\Packages`). Extracted sources live in `analysis/reconstructed/` for feature reference and were used to shape the page list; no Lenovo assets, logos or code are reused.

## License

MIT — free forever, no paywalls.
