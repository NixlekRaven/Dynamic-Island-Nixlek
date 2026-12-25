# Dynamic Island Nixlek

A native Windows 10/11 desktop companion that brings a polished, expandable Dynamic Island-style media experience to the desktop.

> **First release target: v0.1.** The first public release is intended to be a complete, tested application—not a prototype. No release will be published while core features remain incomplete.

## Planned experience

- Floating, animated island with compact and expanded states.
- Windows media-session integration for compatible players and browsers.
- Track title, artist, provider, artwork, playback state, and progress.
- Media transport controls when the active session supports them.
- Lyrics panel and visualizer, subject to provider availability, licensing, and compatibility.
- Position, appearance, startup, and behavior settings.
- Windows 10 and Windows 11 support.
- Signed/packaged installer options where feasible, plus a PowerShell installation helper.
- GitHub Actions CI, release automation, update checks, and user documentation.

## Technology direction

The planned stack is **Tauri 2 + Rust + TypeScript**. Windows media metadata and transport controls will use the Windows Global System Media Transport Controls (GSMTC) APIs. The application will prioritize local Windows media sessions; provider-specific integrations will be added only where official APIs and policies permit them.

## Important compatibility notes

Media-session availability varies by player, browser, and playback source. Lyrics are not universally available through official music APIs; synchronized lyrics will only be enabled through sources whose access and licensing terms permit this use. Spotify and YouTube Music integrations must respect their respective platform policies. The project will document verified compatibility rather than claim universal support prematurely.

## Current development status

The active branch currently contains the Tauri 2 + Rust + TypeScript application shell, an animated settings dashboard, Windows GSMTC session metadata and transport-control integration, bounded album-art thumbnail retrieval, previous/play-pause/next controls, native launch-at-login registration, and a separate transparent always-on-top overlay window. The overlay has compact and expanded layouts, live media polling, playback controls, a settings shortcut, and native top-left/top-center/top-right positioning. GitHub Actions has verified the frontend build on the overlay implementation; its Windows Rust formatting and native compile checks are currently running. This confirms only what CI validates; actual window transparency, positioning, media-session behavior, artwork retrieval, and controls still require runtime verification on Windows.

Still outstanding before v0.1: Windows desktop runtime testing for the overlay, media-session metadata, artwork and controls; a licensed lyrics strategy; runtime verification of startup registration and saved positioning; updater and installer validation; automated tests; and complete user documentation. The current alignment setting now calls the native window-positioning command, but its behavior across multiple monitors and display scaling has not yet been tested on a Windows desktop.

The v0.1 release will not be published until the agreed features are implemented and tested.

## Branding

Developed by **NIXLEK**.
