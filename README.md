<p align="center">
  <img src="assets/banner.svg" alt="Vitals — free laptop health for Windows, no paywalls, no accounts, no telemetry" width="100%">
</p>

<p align="center">
  <a href="#-status--honesty"><img alt="status" src="https://img.shields.io/badge/status-early%20%2F%20looking%20for%20testers-yellow"></a>
  <a href="#license"><img alt="license" src="https://img.shields.io/badge/license-MIT-blue"></a>
  <img alt="platform" src="https://img.shields.io/badge/platform-Windows%2010%20%2F%2011%20%C2%B7%20x64%20%26%20ARM64-lightgrey">
  <img alt="price" src="https://img.shields.io/badge/price-free%20forever-0ea5e9">
</p>

# Vitals

**Your laptop's vitals — free, open, and honest.** An independent, no-paywall alternative to Lenovo Vantage for
Windows: battery health, thermal sensors, fan mode, storage, network, startup, privacy, Windows Update and an
optional AI assistant that runs on *your* endpoint. No Lenovo ID, no subscriptions, no upsells, no telemetry.

> Vitals is an independent project. It is **not affiliated with or endorsed by Lenovo**. "Lenovo Vantage", "ThinkPad",
> "IdeaPad", "Legion", "Yoga" and other names are trademarks of their respective owners. Vitals reads only what
> Windows and the firmware expose to normal apps; it does not use Lenovo assets, logos or code.

## ⬇️ Download & install

**No coding needed** — download the installer for your PC and run it. It installs per-user (no admin needed),
adds a Start-menu shortcut and installs the WebView2 runtime automatically if it's missing.

| Your PC | Installer |
| --- | --- |
| Most Windows laptops — Intel / AMD (x64) | [**Vitals_1.0.0_x64-setup.exe**](https://github.com/Bollo444/Vitals/releases/download/v1.0.0/Vitals_1.0.0_x64-setup.exe) |
| Snapdragon / ARM64 laptops (Yoga Slim 7x, Surface, …) | [**Vitals_1.0.0_arm64-setup.exe**](https://github.com/Bollo444/Vitals/releases/download/v1.0.0/Vitals_1.0.0_arm64-setup.exe) |

All releases: [github.com/Bollo444/Vitals/releases](https://github.com/Bollo444/Vitals/releases) — Windows 10/11.
The installer is unsigned, so SmartScreen may say *"Windows protected your PC"*: click **More info → Run anyway**.
Not sure which one you need? Press **Win + R**, type `msinfo32` → **System type**.

<p align="center">
  <img src="docs/home.png" alt="Vitals home dashboard" width="820">
</p>

<p align="center">
  <img src="docs/thermal.png" alt="Diagnostics page with live thermal zones and fan mode" width="820">
  <br><sub>Diagnostics — 21 live ACPI thermal zones and the Lenovo smart-fan mode switch (admin needed to change)</sub>
</p>

---

## Why this exists

I bought a Lenovo laptop for the hardware, not for a dashboard that nags about subscriptions. The last straw was
the fan ramping and hunting for no clear reason — with no free, transparent way to see what the sensors were doing
or which thermal mode the machine was in. So I started digging: the same Windows interfaces Vantage uses are
available to any app, and the firmware's own thermal switch can be driven directly.

That started as "control my fan speed" and turned into something I actually care about: **vital signs for a
laptop, free, for everyone, on the lowest possible level, with zero cost to just look**.

## What it is (and isn't)

**It is** a general Windows desktop app (Tauri v2: Rust backend + React/TypeScript) that reads what Windows
exposes and drives the firmware interfaces Lenovo's own tools drive — on any Windows 10/11 PC, x64 or ARM64. On
non-Lenovo machines the generic pages work and Lenovo-only firmware features say so instead of faking it.

**It isn't** a clone of Lenovo's code, and it isn't a promise that every Lenovo-only extra works on your model.
Battery charge thresholds, Dolby audio profiles, Fn-key remapping, Lenovo firmware updates and Lenovo ID services
are vendor/EC-level features Windows doesn't hand to normal apps — Vitals shows the honest state and links to the
official Windows pages where it can.

Nothing it does writes to the BIOS, flashes firmware, or bypasses the embedded controller's safety limits. The
thermal mode switch is the same one Lenovo Vantage uses; the EC still enforces all temperature limits.

---

## ✅ Tested on / ❓ your help needed

**This is the honest part.** Vitals has been built and run on **exactly one machine**. Everything else is
untested — the generic pages *should* work anywhere (they only use documented Windows APIs), but I'm not going to
pretend I tested what I didn't.

Legend: `- [x]` = tested & working · `- [ ]` = untested, needs a tester.
When you test one, please open a PR flipping the checkbox and adding a row to the table, or just tell me in
[Discussions / Issues](#-where-to-report--contact).

### Tested by the author — [✓] Lenovo Yoga Slim 7 14Q8X9 (83ED, Snapdragon X Elite X1E78100, Win11 ARM64)

| What | Result on this machine |
|---|---|
| Dashboard, health scan, battery health & cycles, storage, network, updates, privacy, startup, utilities | ✅ working |
| Thermal sensors — 21 ACPI zones via PDH, no admin needed | ✅ working |
| Fan mode — `LENOVO_GAMEZONE_DATA` quiet/balanced/performance (elevated) | ✅ working, verified with read-back |
| AI assistant (OpenAI-compatible / Anthropic-style gateway) | ✅ working |
| Installer, auto-start, settings migration | ✅ working |

### Lenovo families — check one off as you test

> Copy the line format, flip `[ ]` → `[x]` on a machine you ran it on, and add your result under
> "[Results wanted](#-results-wanted)" — a PR or an issue with one line is enough.

#### ThinkPad
- [ ] ThinkPad X1 Carbon (Gen 9–12)
- [ ] ThinkPad X1 Yoga / X1 2-in-1
- [ ] ThinkPad X13 / X13 Yoga
- [ ] ThinkPad T14 / T14s / T15 / T16
- [ ] ThinkPad P1 / P14s / P16 (workstation)
- [ ] ThinkPad E14 / E15 / E16
- [ ] ThinkPad L14 / L15
- [ ] ThinkPad Z13 / Z16
- [ ] ThinkPad X1 Extreme / P1 Extreme
- [ ] ThinkPad (any other model — add a line)

#### IdeaPad / Slim / Pro
- [ ] IdeaPad Slim 3 / 5 / 7
- [ ] IdeaPad Pro 5 / Pro 7
- [ ] IdeaPad 1 / 3 / 5
- [ ] IdeaPad Flex / Duet / Chromebook (Windows only)
- [ ] Slim 5 / Slim 7 (including Slim 7x Snapdragon)
- [ ] (any other IdeaPad — add a line)

#### Yoga
- [x] **Yoga Slim 7 14Q8X9 (83ED, Snapdragon X Elite)** — author's machine, everything above
- [ ] Yoga 7 / Yoga 7i (Intel/AMD)
- [ ] Yoga 9 / Yoga 9i
- [ ] Yoga Slim 6 / 7 (Intel/AMD)
- [ ] Yoga Book 9 / Yoga Pro 9
- [ ] Yoga Slim 7x (Snapdragon)
- [ ] Yoga 6 / Yoga 5
- [ ] (any other Yoga — add a line)

#### Legion (gaming)
- [ ] Legion 5 / 5i / Slim 5
- [ ] Legion 7 / 7i / Slim 7
- [ ] Legion Pro 5 / Pro 7
- [ ] Legion Go (handheld)
- [ ] Legion Y700 / other
- [ ] (any other Legion — add a line)

#### LOQ / other gaming
- [ ] LOQ 15 / 16
- [ ] IdeaPad Gaming 3

#### ThinkBook / ThinkCentre / ThinkStation (laptops & desktops)
- [ ] ThinkBook 13x / 14 / 16
- [ ] ThinkBook Plus / Titanium
- [ ] ThinkCentre Neo / desktop (generic pages only)
- [ ] ThinkStation (generic pages only)

#### Old / other
- [ ] ThinkPad (pre-2018, e.g. T480/T490/X280)
- [ ] Lenovo V / B / 100 / 300 series
- [ ] Any Lenovo or non-Lenovo Windows laptop — add a line

> **Not sure which features you should see?** On a non-Lenovo or a model with different firmware, the generic
> pages (Home, My device, Battery, Storage, Network, Updates, Privacy, Startup, Utilities, AI) should work; the
> **thermal zones** card should work on almost any modern Windows laptop; the **fan mode** card only appears if
> your firmware exposes `LENOVO_GAMEZONE_DATA` and you run as administrator. If something looks wrong, that's
> exactly what I want to hear about.

### ❓ Results wanted — what to try on your box

1. Run the installer or `npm run tauri dev`, open each page. Does anything crash, look wrong, or show "—" where
   you know a value exists?
2. Open **Diagnostics** — does the thermal card show sensor zones? (Windows-only; almost every laptop publishes
   them.)
3. Right-click the app → **Run as administrator** — does the **Smart fan mode** selector appear? Does switching
   Quiet / Balanced / Performance actually change the fan? (Some models use a different WMI class — tell me which
   one, or just say it's absent.)
4. Try the **AI assistant** with any OpenAI-compatible or Anthropic-style endpoint (your key, stored locally).
5. Report your model, Windows build, and what worked / didn't: a one-line issue is perfect.

---

## 📬 Where to report / contact

- **GitHub** — open an [issue](https://github.com/Bollo444/Vitals/issues) or a
  [pull request](https://github.com/Bollo444/Vitals/pulls) on this repo:
  `https://github.com/Bollo444/Vitals`.
- **Plain email** — `ariel1530@gmail.com` — send your Lenovo model, model number (`MTM`, e.g. `83ED`), Windows
  build, and what worked or didn't. Screenshots welcome.
- **Want to be listed?** Tell me the model you tested and I'll add you to the table above (name optional).

I'm especially interested in **models where the fan-mode card is missing or wrong** — that's probably a different
firmware interface (Legion "extreme", older ThinkPad EC), and each one is a new optional adapter. If you can run
`Get-CimInstance -Namespace root\WMI -ClassName LENOVO_GAMEZONE_DATA -ErrorAction SilentlyContinue` or list the
`LENOVO_*` classes on your machine (`Get-CimClass -Namespace root\WMI | ? CimClassName -like 'LENOVO*'`), a copy of
that output is gold.

---

## Features

| Page | What it does |
| --- | --- |
| **Home** | Device hero card (serial, product number, BIOS, OS), battery summary, live CPU / memory / storage / network tiles with sparklines, update + security status, quick actions |
| **AI Assistant** | Optional bring-your-own-key chat about this PC. OpenAI-compatible endpoints and Anthropic-style gateways (including a local one like `http://127.0.0.1:8787`). The key lives only in `%APPDATA%\Vitals\ai.json`; only your question + a short hardware summary (no serial, no device ID, no cloud drives) are sent, and only when you press Send |
| **Performance** | Live CPU and memory graphs, local health report, running-app catalog with impact hints, boost score — free, no subscription |
| **My device** | Full identity and hardware inventory (CPU, memory, storage, GPU, system, Secure Boot), copy any field or the whole summary |
| **Battery** | Live charge state, AC status, design vs full-charge capacity, health %, cycle count, remaining time, charging tips |
| **Storage** | Per-drive capacity, free space, used %, cleanup guide with hand-offs to Windows Storage Sense |
| **Network** | Active connection, adapters, link speed, MAC address, IPv4, signal ring |
| **Diagnostics** | Non-destructive hardware scan (battery, memory, storage, CPU, GPU) + **thermal sensors & fan mode** (live ACPI zones, Lenovo smart-fan Quiet / Balanced / Performance) |
| **Windows Update** | Build, version, restart-pending state, recent hotfix inventory, one-click Windows Update |
| **Privacy** | Reversible switches for Windows telemetry, inking/typing personalization, feedback requests, advertising ID and activity history — plus permission status |
| **Startup** | Everything Windows launches at sign-in (HKCU/HKLM Run, Run32, RunOnce, Startup folders) with reversible on/off toggles |
| **Utilities** | Safe memory cleaner (trims working sets via documented Windows APIs), cleanup guidance, quick links to Display / Sound / Bluetooth / Wi-Fi / Power / Touchpad / Typing / Privacy |
| **Settings** | Light / dark theme, refresh interval, show-serial toggle, notifications, start with Windows, compact mode |

## Quick start

```powershell
cd desktop
npm install
npm run tauri dev          # run the desktop app against your build
npm run tauri build        # build installer into src-tauri/target/release/bundle
```

Browser preview with demo data: `npm run dev` → http://127.0.0.1:5173 (no Tauri bridge → sample data).

ARM64 build (this is what the author's machine uses):

```powershell
rustup target add aarch64-pc-windows-msvc
npx tauri build --target aarch64-pc-windows-msvc --bundles nsis
# → desktop/src-tauri/target/aarch64-pc-windows-msvc/release/bundle/nsis/Vitals_1.0.0_arm64-setup.exe
```

## How it works

- **Tauri v2** shell — a native Windows app (~10 MB) using the WebView2 runtime that ships with Windows 11.
- **Rust backend** reads Windows directly: registry (identity, startup, privacy, update state), WMI (battery
  capacity/cycles, hotfixes, Lenovo smart-fan class), PDH performance counters (ACPI thermal zones), Win32 APIs
  (CPU, memory, disk, adapters, power, display, processes).
- **No silent changes.** Every toggle is an explicit user action and reversible; "Open Windows settings" buttons
  launch the official `ms-settings:` pages.
- **No telemetry, no accounts, no paywalls.** Settings are plain JSON in `%APPDATA%\Vitals\settings.json`.
  The optional AI assistant is the only thing that talks to the network, and only when you press Send.

See [`desktop/README.md`](desktop/README.md) for the full architecture, module layout and honest limits.

## Status & honesty

- **Early / single-tester.** One machine, one Windows build, one architecture tested thoroughly (see the table
  above). Everything generic should work on Windows 10/11 x64 + ARM64; Lenovo-firmware extras depend on the
  model.
- **What's verified on the author's machine:** full app, health scan, battery (83.0% health / 543 cycles), 21
  thermal zones, fan mode quiet↔balanced↔performance round-trips, AI chat with live context.
- **What's not implemented (honestly):** battery charge thresholds, Dolby audio, Fn-key remapping, Lenovo firmware
  update, Lenovo ID — vendor/EC-only or Lenovo-service-only. The UI says so instead of faking.
- **Fan mode caveat:** the WMI class name and token values are firmware-specific; Vitals degrades gracefully
  (read state + honest note), but it has only been proven on `LENOVO_GAMEZONE_DATA` with tokens 17/19/21. If your
  Lenovo uses another class, that's a new adapter to add — see [Results wanted](#-results-wanted).

## How this was built

Vitals is an independent, from-scratch application. It does not contain, copy or reuse any Lenovo code, assets,
logos or binaries. Everything it does comes from the public, documented interfaces available to any Windows
application:

- **Windows Win32 / WMI / PDH APIs** — CPU, memory, disks, adapters, battery, thermal zones, processes, startup,
  privacy and update state.
- **Firmware interfaces documented by the platform** — e.g. the ACPI / WMI thermal and fan interfaces that Lenovo
  firmware exposes to Windows.

If a feature depends on vendor firmware that is not exposed to normal apps (battery charge thresholds, Dolby
audio, Fn keys), Vitals says so instead of faking it. No Lenovo service, account or Lenovo ID is ever contacted.

## Credits

Built by the author on a Lenovo Yoga Slim 7 14Q8X9 — and hopefully, soon, on your Lenovo too.

## License

[MIT](LICENSE) — free forever, no paywalls. Use it, fork it, ship it; just keep the copyright notice.

---

<p align="center"><sub>Made with care on a Lenovo Yoga Slim 7 — and built to be useful on any Windows laptop.</sub></p>
