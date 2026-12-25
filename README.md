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

## Development status

The repository has been initialized. Implementation, automated tests, Windows validation, packaging, and release readiness checks are still required before v0.1.

## Branding

Developed by **NIXLEK**.
