# Vitals — desktop app

A free, open, **no-paywall** Lenovo Vantage companion for Windows. Built as an independent, clean-room alternative: every feature is unlocked, nothing requires an account, and no data leaves your PC.

> Vitals is not affiliated with or endorsed by Lenovo. "Lenovo Vantage" is a trademark of its owner. This app reads what Windows exposes about your hardware and settings, and links to the official Windows pages for anything vendor-specific.

**Tested hardware:** Lenovo Yoga Slim 7 14Q8X9 (83ED, Snapdragon X Elite, Windows 11 ARM64) — see the
[tested-on checklist](../README.md#-tested-on--your-help-needed) in the root README and add your Lenovo model
when you've tried it. Untested models are exactly what this project needs help with.

## Features

| Area | What you get |
| --- | --- |
| **Home** | Device hero card (serial, product number, BIOS, OS, copy buttons), battery summary, live CPU / memory / storage / network tiles with sparklines, update + security status, quick actions |
| **AI Assistant** | Optional bring-your-own-key chat about this PC. Works with OpenAI-compatible endpoints and Anthropic-style gateways (e.g. a local `http://127.0.0.1:8787`). The key lives only in `%APPDATA%\Vitals\ai.json`; only your question + a short hardware summary (no serial, no device ID, no cloud drives) are sent, and only when you press Send. Includes a "Test connection" button |
| **Performance** | Live CPU and memory graphs, "Check my PC" local health report, running-app catalog with impact hints, boost score — all free, no subscription |
| **My device** | Full identity and hardware inventory (CPU, memory, storage, GPU, system, Secure Boot), copy any field or the whole summary |
| **Battery** | Live charge state, AC status, design vs full-charge capacity, health %, cycle count, remaining time, charging tips |
| **Storage** | Per-drive capacity, free space, used %, cleanup guide with hand-offs to Windows Storage Sense |
| **Network** | Active connection, adapters, link speed, MAC address, IPv4, signal ring |
| **Diagnostics** | Non-destructive hardware scan (battery, memory, storage, CPU, GPU) with pass / review / fail results — plus **Thermal sensors & fan mode**: live ACPI thermal zones (no admin needed) and the Lenovo smart-fan Quiet / Balanced / Performance switch (needs "Run as administrator") |
| **Windows Update** | Build, version, restart-pending state, recent hotfix inventory, one-click Windows Update |
| **Privacy** | Reversible switches for Windows telemetry, inking/typing personalization, feedback requests, advertising ID and activity history — plus permission status |
| **Startup** | Everything Windows launches at sign-in (HKCU/HKLM Run, Run32, RunOnce, Startup folders) with reversible on/off toggles |
| **Utilities** | Safe memory cleaner (trims working sets via documented Windows APIs), file-cleanup guidance, quick links to Display / Sound / Bluetooth / Wi-Fi / Power / Touchpad / Typing / Privacy |
| **Settings** | Light / dark theme, refresh interval, show-serial toggle, notifications, start with Windows, compact mode |

## How it works

- **Tauri v2** shell (Rust backend + React/TypeScript + Vite frontend) — a small native Windows app (~10 MB) using the WebView2 runtime that ships with Windows 11.
- **Rust backend** commands read Windows directly:
  - Registry: device identity, `StartupApproved`, privacy settings, Windows Update state
  - WMI: battery design/full-charge capacity, cycle count, Quick Fix Engineering hotfixes; Lenovo smart fan mode (`LENOVO_GAMEZONE_DATA` — read without admin, write when elevated)
  - Performance counters (PDH): ACPI thermal zones (`\Thermal Zone Information(*)\Temperature`) — no admin needed
  - Win32 APIs: CPU load (`GetSystemTimes`), memory (`GlobalMemoryStatusEx`), disk space (`GetDiskFreeSpaceExW`), adapters (`GetAdaptersAddresses`), power status (`GetSystemPowerStatus`), display adapters (`EnumDisplayDevicesW`), processes (`Toolhelp32`)
- **No network calls, no analytics, no accounts.** Settings live in `%APPDATA%\Vitals\settings.json`.
- **Nothing is changed silently.** Every toggle is an explicit user action and is reversible; "Open Windows settings" buttons launch the official `ms-settings:` pages.

## Build & run

Prerequisites: Node 20+, Rust 1.77+ (on ARM64 Windows, use the `aarch64-pc-windows-msvc` toolchain), the Tauri CLI (installed as a dev dependency).

```powershell
cd desktop
npm install
npm run tauri dev          # run the desktop app (dev)
npm run tauri build        # build installer (NSIS + MSI) into src-tauri/target/release/bundle
```

On this ARM64 machine the release build was done with:

```powershell
rustup target add aarch64-pc-windows-msvc
npx tauri build --target aarch64-pc-windows-msvc --bundles nsis
# → desktop/src-tauri/target/aarch64-pc-windows-msvc/release/bundle/nsis/Vitals_1.0.0_arm64-setup.exe
```

![Vitals running on Windows](docs/live-app.png)

Browser preview (demo data, no native bridge — used for UI development and screenshots):

```powershell
npm run dev                # http://127.0.0.1:5173
```

## Project layout

```
desktop/
  src/                 React frontend
    panels/            one file per rail page
    App.tsx            shell: custom titlebar, left icon rail, routing
    data.tsx           data provider (Tauri IPC or browser demo data)
    api.ts             typed Tauri invoke wrappers
    ui.tsx             design-system primitives (Card, Ring, Bar, Spark, KV, Switch…)
    styles.css         theme tokens (light + dark)
  src-tauri/
    src/lib.rs         Tauri commands registration
    src/ai.rs          optional AI assistant (OpenAI + Anthropic-style endpoints, key stays local)
    src/device.rs      device identity from registry
    src/battery.rs     power status + WMI battery data
    src/hardware.rs    live hardware snapshot + diagnostic scan
    src/thermal.rs     ACPI thermal zones (PDH) + Lenovo smart fan mode (WMI)
    src/network.rs     adapters via GetAdaptersAddresses
    src/privacy.rs     Windows telemetry/permission switches
    src/settings.rs    app settings + HKCU toggles + startup entry
    src/startup.rs     startup-app inventory and StartupApproved toggles
    src/memory.rs      memory cleaner (EmptyWorkingSet)
    src/updates.rs     Windows Update status + hotfix history
    icons/             generated PNG/ICO app icons
  scripts/
    make-icons.mjs     regenerates icons from icon.svg
    qa-screens.mjs     screenshots every page via headless Chrome
```

## Honest limits

Some Lenovo Vantage features depend on vendor firmware/EC code that Windows does not expose to normal apps: battery charge thresholds (conservation mode), Dolby audio profiles, Fn-key remapping, Lenovo-specific firmware updates and Lenovo ID services. Vitals does not fake these — the UI shows what Windows actually reports and links to the official Windows pages for the rest.

**Fan / thermal mode** is a partial exception: on Lenovo machines the firmware does expose the smart-fan switch through the `LENOVO_GAMEZONE_DATA` WMI class (ACPI `PNP0C14`), and Vitals drives exactly that (Quiet / Balanced / Performance). Windows only allows an elevated app to talk to it, so a normal launch shows the mode read-only with an explanation, and "Run as administrator" unlocks changing it. It does not write to the BIOS, flash firmware, or override the EC's safety limits — those remain in force. Everything that can be done with standard Windows APIs is here, free and unlocked.

## License

MIT — free forever, no paywalls.
