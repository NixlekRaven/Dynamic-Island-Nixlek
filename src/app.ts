import { invoke } from "@tauri-apps/api/core";
import type { MediaSnapshot } from "./types";

const icon = (name: string) => {
  const paths: Record<string, string> = {
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    wave: '<path d="M2 10v4m4-7v10m4-14v18m4-13v8m4-12v16m4-11v6"/>',
    expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4 1.4-1.1a8 8 0 0 1 0-1.9l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1 0 1.9Z"/>'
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
    <div class="toast" id="toast" role="status" aria-live="polite"></div>
  `;

  const island = root.querySelector<HTMLElement>("#island")!;
  const expand = root.querySelector<HTMLButtonElement>("#expand")!;
  const toast = root.querySelector<HTMLElement>("#toast")!;
  expand.addEventListener("click", () => {
    const expanded = island.classList.toggle("expanded");
    expand.setAttribute("aria-label", expanded ? "Collapse island" : "Expand island");
  });
  root.querySelector("#settings")?.addEventListener("click", () => {
    toast.textContent = "Settings are being built for the v0.1 release.";
    toast.classList.add("visible");
    window.setTimeout(() => toast.classList.remove("visible"), 2600);
  });

  const applySnapshot = (snapshot: MediaSnapshot | null) => {
    if (!snapshot) return;
    root.querySelector("#track-title")!.textContent = snapshot.title;
    root.querySelector("#track-artist")!.textContent = snapshot.artist;
    root.querySelector("#provider")!.textContent = snapshot.source.toUpperCase();
    const artwork = root.querySelector<HTMLElement>("#artwork")!;
    if (snapshot.artworkUrl) {
      artwork.style.backgroundImage = `url("${snapshot.artworkUrl}")`;
      artwork.classList.add("has-artwork");
    }
    root.querySelector("#progress")!.setAttribute("style", `width:${snapshot.durationMs > 0 ? Math.min(100, snapshot.positionMs / snapshot.durationMs * 100) : 0}%`);
    root.querySelector("#playing-bars")!.classList.toggle("paused", !snapshot.isPlaying);
  };

  const poll = async () => {
    try {
      const snapshot = await invoke<MediaSnapshot | null>("get_media_snapshot");
      applySnapshot(snapshot);
    } catch {
      // Browser preview has no Tauri bridge; the native app reports media when integration is available.
    }
  };
  void poll();
  window.setInterval(() => void poll(), 1200);
}