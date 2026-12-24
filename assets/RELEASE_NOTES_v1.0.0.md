# Vitals 1.0.0

**Free, open laptop health for Windows - no paywalls, no accounts, no telemetry.**

This is the first public release of Vitals, an independent alternative to Lenovo Vantage.
Download the installer for your PC's architecture, run it, and you're done - Vitals installs
for the current user and creates a Start-menu / desktop shortcut. No admin rights are needed
to install, and the WebView2 runtime is installed automatically if your PC doesn't have it.

## Download

| Your PC | File |
| --- | --- |
| Most Windows laptops (Intel / AMD - x64) | `Vitals_1.0.0_x64-setup.exe` |
| Snapdragon / ARM64 Windows laptops (e.g. Yoga Slim 7x, Surface) | `Vitals_1.0.0_arm64-setup.exe` |

> Not sure which one you have? Press **Win + R**, type `msinfo32` and press Enter. The
> **System type** line says `x64-based PC` or `ARM-based PC`.

Windows 10 or 11. The installer is unsigned (this is a small independent project), so
Windows SmartScreen may show *"Windows protected your PC"* - click **More info → Run anyway**.

## What's in the app

- **Home** - device info, battery summary, live CPU / memory / storage / network with sparklines
- **AI Assistant** - optional bring-your-own-key chat about your PC (your key stays on your PC)
- **Performance** - live CPU and memory graphs, local health report, running-app impact hints
- **My device** - full hardware inventory with copy buttons
- **Battery** - charge state, health %, design vs full-charge capacity, cycle count
- **Storage** - per-drive capacity, free space, cleanup guide
- **Network** - connection, adapters, link speed, MAC, IPv4, signal
- **Diagnostics** - non-destructive hardware scan + **thermal sensors & fan mode** (live ACPI
  zones; Lenovo smart-fan Quiet / Balanced / Performance when run as administrator)
- **Windows Update** - build, hotfix history, restart-pending state
- **Privacy** - reversible switches for telemetry, personalization, advertising ID and more
- **Startup** - everything Windows launches at sign-in, with reversible on/off toggles
- **Utilities** - safe memory cleaner, cleanup guidance, quick links to Windows settings
- **Settings** - light / dark theme, refresh rate, show-serial toggle, start with Windows

## Honest notes

- **Tested on one machine so far:** Lenovo Yoga Slim 7 14Q8X9 (83ED, Snapdragon X Elite, Windows 11
  ARM64). The generic pages should work on any Windows 10/11 PC, but other Lenovo models are
  untested - see the [tested-on checklist](https://github.com/Bollo444/Vitals#-tested-on--your-help-needed).
- **Fan mode** needs "Run as administrator" and only works on Lenovo firmware that exposes the
  `LENOVO_GAMEZONE_DATA` WMI class. It never writes to the BIOS and never overrides the EC's
  temperature limits.
- **Not implemented** (vendor-firmware / Lenovo-service only): battery charge thresholds, Dolby
  audio, Fn-key remapping, Lenovo firmware updates, Lenovo ID. The app says so instead of faking.
- **No data leaves your PC** except the optional AI assistant, and only when you press Send.

## Help make it work on your Lenovo

If you own a Lenovo (any model), please try it and tell me what worked - a one-line issue is
perfect. Fan-mode misses on other models are the most valuable finds. Contact details are in the
[README](https://github.com/Bollo444/Vitals#-where-to-report--contact).

## License

MIT - free forever, no paywalls.
