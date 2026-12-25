import { invoke } from "@tauri-apps/api/core";
import type { AppSettings, MediaSnapshot } from "./types";

const icon = (name: string) => {
  const paths: Record<string, string> = {
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    wave: '<path d="M2 10v4m4-7v10m4-14v18m4-13v8m4-12v16m4-11v6"/>',
    expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4 1.4-1.1a8 8 0 0 1 0-1.9l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1 0 1.9Z"/>',
    previous: '<path d="M19 20 9 12l10-8v16ZM5 19V5"/>',
    next: '<path d="m5 4 10 8-10 8V4Zm14 1v14"/>',
    play: '<path d="m8 5 12 7-12 7V5Z"/>',
    pause: '<path d="M8 5h3v14H8zM15 5h3v14h-3z"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] ?? ""}</svg>`;
};

export function renderApp(root: HTMLElement): void {
  root.innerHTML = `
    <div class="ambient ambient-one"></div><div class="ambient ambient-two"></div>
    <header class="topbar">
      <a class="brand" href="#" aria-label="Dynamic Island Nixlek home">
        <span class="brand-mark"><span></span><span></span><span></span></span>
        <span>DYNAMIC<span class="brand-light"> ISLAND</span><small>BY NIXLEK</small></span>
      </a>
      <div class="top-actions"><span class="platform-pill"><i></i> WINDOWS DESKTOP</span><button class="icon-button" id="settings" aria-label="Settings">${icon("settings")}</button></div>
    </header>
    <section class="hero">
      <div class="eyebrow"><span class="eyebrow-line"></span> YOUR DESKTOP, IN FLOW</div>
      <h1>Everything playing.<br/><em>One beautiful place.</em></h1>
      <p class="intro">A living media island for Windows. Your music, artwork and controls — right where you need them.</p>
    </section>
    <section class="island-stage" aria-label="Media island preview">
      <div class="stage-label"><span>LIVE ISLAND PREVIEW</span><span class="stage-dot"></span></div>
      <div class="island" id="island">
        <div class="island-main">
          <div class="artwork" id="artwork"><span class="art-note">${icon("music")}</span></div>
          <div class="track-copy"><strong id="track-title">Waiting for music</strong><span id="track-artist">Start playing in a supported app</span></div>
          <div class="playing-bars" id="playing-bars"><i></i><i></i><i></i><i></i></div>
          <button class="expand-button" id="expand" aria-label="Expand island">${icon("expand")}</button>
        </div>
        <div class="progress-track"><span id="progress"></span></div>
        <div class="playback-controls" aria-label="Playback controls">
          <button class="control-button" id="previous" aria-label="Previous track">${icon("previous")}</button>
          <button class="control-button primary-control" id="toggle-play" aria-label="Play or pause">${icon("play")}</button>
          <button class="control-button" id="next" aria-label="Next track">${icon("next")}</button>
          <span class="control-status" id="control-status">Waiting for a media session</span>
        </div>
        <div class="expanded-content" id="expanded-content">
          <div class="expanded-heading"><span>NOW PLAYING</span><span id="provider">WINDOWS MEDIA SESSION</span></div>
          <div class="empty-lyrics" id="lyrics"><span class="lyrics-orb">${icon("wave")}</span><strong>Your lyrics will appear here</strong><small>Lyrics availability depends on supported providers and licensing.</small></div>
        </div>
      </div>
      <p class="stage-caption">A preview of the desktop island experience</p>
    </section>
    <section class="feature-row">
      <article><span class="feature-icon">${icon("music")}</span><div><strong>Media, unified</strong><p>One place for compatible Windows media sessions.</p></div></article>
      <article><span class="feature-icon">${icon("wave")}</span><div><strong>In sync with you</strong><p>Artwork, playback state and progress from the active session.</p></div></article>
      <article><span class="feature-icon">${icon("expand")}</span><div><strong>Make it yours</strong><p>A compact island with room to expand when you need more.</p></div></article>
    </section>
    <footer><span>© 2026 NIXLEK</span><span>BUILT FOR YOUR DESKTOP</span><span class="version">DEVELOPMENT BUILD</span></footer>
    <div class="settings-backdrop" id="settings-backdrop" hidden><section class="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-title"><div class="settings-header"><div><span class="settings-kicker">PERSONALIZE YOUR ISLAND</span><h2 id="settings-title">Settings</h2></div><button class="icon-button" id="close-settings" aria-label="Close settings">×</button></div><label class="setting-toggle"><span><strong>Launch at Windows startup</strong><small>Start Dynamic Island automatically when you sign in.</small></span><input type="checkbox" id="setting-startup"></label><label class="setting-field">Island alignment<select id="setting-position"><option value="top-center">Centered</option><option value="top-left">Left</option><option value="top-right">Right</option></select></label><label class="setting-field">Accent color<select id="setting-accent"><option value="violet">Electric violet</option><option value="blue">Arctic blue</option><option value="mint">Mint green</option></select></label><p class="settings-note">These preferences are saved on this device. Window positioning will be connected to the native floating island in a later build.</p><div class="settings-footer"><button class="settings-reset" id="reset-settings">Reset</button><button class="settings-save" id="save-settings">Save preferences</button></div></section></div><div class="toast" id="toast" role="status" aria-live="polite"></div>
  `;

  const island = root.querySelector<HTMLElement>("#island")!;
  const expand = root.querySelector<HTMLButtonElement>("#expand")!;
  const toast = root.querySelector<HTMLElement>("#toast")!;
  const status = root.querySelector<HTMLElement>("#control-status")!;
  const playButton = root.querySelector<HTMLButtonElement>("#toggle-play")!;


  const notify = (message: string) => {
    toast.textContent = message;
    toast.classList.add("visible");
    window.setTimeout(() => toast.classList.remove("visible"), 2600);
  };

  expand.addEventListener("click", () => {
    const expanded = island.classList.toggle("expanded");
    expand.setAttribute("aria-label", expanded ? "Collapse island" : "Expand island");
  });
  const settingsBackdrop = root.querySelector<HTMLElement>("#settings-backdrop")!;
  const positionSelect = root.querySelector<HTMLSelectElement>("#setting-position")!;
  const accentSelect = root.querySelector<HTMLSelectElement>("#setting-accent")!;
  const startupToggle = root.querySelector<HTMLInputElement>("#setting-startup")!;
  const defaultSettings: AppSettings = { launchAtStartup: false, islandPosition: "top-center", accent: "violet" };
  const readSettings = (): AppSettings => {
    try {
      const stored = localStorage.getItem("nixlek-dynamic-island-settings");
      if (!stored) return defaultSettings;
      const parsed = JSON.parse(stored) as Partial<AppSettings>;
      return {
        ...defaultSettings,
        islandPosition: ["top-center", "top-left", "top-right"].includes(parsed.islandPosition ?? "") ? parsed.islandPosition! : defaultSettings.islandPosition,
        accent: ["violet", "blue", "mint"].includes(parsed.accent ?? "") ? parsed.accent! : defaultSettings.accent,
        launchAtStartup: Boolean(parsed.launchAtStartup)
      };
    } catch {
      return defaultSettings;
    }
  };
  let settings = readSettings();
  const applySettings = () => {
    root.dataset.islandPosition = settings.islandPosition;
    root.dataset.accent = settings.accent;
    void invoke("set_overlay_position", { position: settings.islandPosition }).catch(error => console.warn("Could not position floating island:", error));
    positionSelect.value = settings.islandPosition;
    accentSelect.value = settings.accent;
    startupToggle.checked = settings.launchAtStartup;
  };
  const closeSettings = () => { settingsBackdrop.hidden = true; };
  applySettings();
  void invoke<boolean>("set_launch_at_startup", { enabled: settings.launchAtStartup }).catch(error => console.warn("Could not sync startup preference:", error));
  root.querySelector("#settings")?.addEventListener("click", () => {
    positionSelect.value = settings.islandPosition;
    accentSelect.value = settings.accent;
    startupToggle.checked = settings.launchAtStartup;
    settingsBackdrop.hidden = false;
  });
  root.querySelector("#close-settings")?.addEventListener("click", closeSettings);
  settingsBackdrop.addEventListener("click", event => {
    if (event.target === settingsBackdrop) closeSettings();
  });
  root.querySelector("#save-settings")?.addEventListener("click", () => {
    settings = { ...settings, islandPosition: positionSelect.value as AppSettings["islandPosition"], accent: accentSelect.value as AppSettings["accent"], launchAtStartup: startupToggle.checked };
    void invoke<boolean>("set_launch_at_startup", { enabled: settings.launchAtStartup }).catch(error => notify(`Startup setting failed: ${String(error)}`));
    localStorage.setItem("nixlek-dynamic-island-settings", JSON.stringify(settings));
    applySettings();
    closeSettings();
    notify("Your preferences have been saved.");
  });
  root.querySelector("#reset-settings")?.addEventListener("click", () => {
    settings = defaultSettings;
    void invoke<boolean>("set_launch_at_startup", { enabled: false }).catch(error => notify(`Could not disable startup: ${String(error)}`));
    localStorage.removeItem("nixlek-dynamic-island-settings");
    applySettings();
    closeSettings();
    notify("Settings restored to defaults.");
  });

  const runControl = async (action: "previous" | "toggle" | "next") => {
    try {
      await invoke<boolean>("control_media", { action });
      status.textContent = "Playback command sent";
      window.setTimeout(() => { if (status.textContent === "Playback command sent") status.textContent = ""; }, 1800);
      await poll();
    } catch (error) {
      status.textContent = String(error);
      notify("Could not control the current media session.");
    }
  };
  root.querySelector("#previous")?.addEventListener("click", () => void runControl("previous"));
  playButton.addEventListener("click", () => void runControl("toggle"));
  root.querySelector("#next")?.addEventListener("click", () => void runControl("next"));

  const applySnapshot = (snapshot: MediaSnapshot | null) => {
    if (!snapshot) {
      root.querySelector("#track-title")!.textContent = "Waiting for music";
      root.querySelector("#track-artist")!.textContent = "Start playing in a supported app";
      root.querySelector("#provider")!.textContent = "NO ACTIVE MEDIA SESSION";
      const artwork = root.querySelector<HTMLElement>("#artwork")!;
      artwork.style.backgroundImage = "";
      artwork.classList.remove("has-artwork");
      status.textContent = "Waiting for a media session";
      playButton.innerHTML = icon("play");
      playButton.setAttribute("aria-label", "Play");
      root.querySelector("#progress")!.setAttribute("style", "width:0%");
      root.querySelector("#playing-bars")!.classList.add("paused");
      return;
    }
    root.querySelector("#track-title")!.textContent = snapshot.title || "Unknown track";
    root.querySelector("#track-artist")!.textContent = [snapshot.artist, snapshot.album].filter(Boolean).join(" • ") || snapshot.source;
    root.querySelector("#provider")!.textContent = snapshot.source.toUpperCase();
    const artwork = root.querySelector<HTMLElement>("#artwork")!;
    if (snapshot.artworkUrl) {
      artwork.style.backgroundImage = `url("${snapshot.artworkUrl}")`;
      artwork.classList.add("has-artwork");
    } else {
      artwork.style.backgroundImage = "";
      artwork.classList.remove("has-artwork");
    }
    const percent = snapshot.durationMs > 0 ? Math.min(100, Math.max(0, snapshot.positionMs / snapshot.durationMs * 100)) : 0;
    root.querySelector("#progress")!.setAttribute("style", `width:${percent}%`);
    root.querySelector("#playing-bars")!.classList.toggle("paused", !snapshot.isPlaying);
    playButton.innerHTML = icon(snapshot.isPlaying ? "pause" : "play");
    playButton.setAttribute("aria-label", snapshot.isPlaying ? "Pause" : "Play");
    status.textContent = snapshot.isPlaying ? "Now playing" : "Paused";
  };

  const poll = async () => {
    try {
      const snapshot = await invoke<MediaSnapshot | null>("get_media_snapshot");
      applySnapshot(snapshot);
    } catch (error) {
      if (String(error).includes("media")) status.textContent = "Media session unavailable";
    }
  };
  void poll();
  window.setInterval(() => void poll(), 1500);
}
