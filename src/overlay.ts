import { invoke } from "@tauri-apps/api/core";
import type { MediaSnapshot, AppSettings } from "./types";

const svg = (name: string) => {
  const paths: Record<string, string> = {
    previous: '<path d="M19 20 9 12l10-8v16ZM5 19V5"/>',
    next: '<path d="m5 4 10 8-10 8V4Zm14 1v14"/>',
    play: '<path d="m8 5 12 7-12 7V5Z"/>',
    pause: '<path d="M8 5h3v14H8zM15 5h3v14h-3z"/>',
    expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19 15 2 1-2 3-2-1-2 1v2h-4v-2l-2-1-2 1-2-3 2-1v-2l-2-1 2-3 2 1 2-1V7h4v2l2 1 2-1 2 3-2 1z"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] ?? ""}</svg>`;
};

export function renderOverlay(root: HTMLElement): void {
  document.documentElement.classList.add("overlay-mode");
  document.body.classList.add("overlay-mode");
  root.innerHTML = `
    <section class="floating-island" id="floating-island">
      <div class="floating-topline"><span class="floating-brand"><i></i>NIXLEK</span><span class="floating-live" id="floating-live">MEDIA READY</span></div>
      <div class="floating-main">
        <div class="floating-art" id="floating-art"></div>
        <div class="floating-track"><strong id="floating-title">Waiting for music</strong><span id="floating-artist">Play something on your PC</span></div>
        <div class="floating-eq" id="floating-eq"><i></i><i></i><i></i><i></i></div>
        <button class="floating-icon" id="floating-expand" aria-label="Expand island">${svg("expand")}</button>
      </div>
      <div class="floating-progress"><span id="floating-progress"></span></div>
      <div class="floating-expanded" id="floating-expanded">
        <div class="floating-provider" id="floating-provider">WINDOWS MEDIA SESSION</div>
        <div class="floating-controls">
          <button class="floating-icon" id="floating-previous" aria-label="Previous track">${svg("previous")}</button>
          <button class="floating-icon floating-play" id="floating-play" aria-label="Play">${svg("play")}</button>
          <button class="floating-icon" id="floating-next" aria-label="Next track">${svg("next")}</button>
          <span class="floating-spacer"></span>
          <button class="floating-icon" id="floating-settings" aria-label="Open settings">${svg("settings")}</button>
        </div>
      </div>
    </section>`;

  const island = root.querySelector<HTMLElement>("#floating-island")!;
  const position = (): AppSettings["islandPosition"] => {
    try {
      const value = JSON.parse(localStorage.getItem("nixlek-dynamic-island-settings") ?? "{}").islandPosition;
      return ["top-center", "top-left", "top-right"].includes(value) ? value : "top-center";
    } catch { return "top-center"; }
  };
  let expanded = false;
  const setExpanded = async (next: boolean) => {
    expanded = next;
    island.classList.toggle("expanded", expanded);
    root.querySelector<HTMLButtonElement>("#floating-expand")!.setAttribute("aria-label", expanded ? "Collapse island" : "Expand island");
    try { await invoke("set_overlay_expanded", { expanded, position: position() }); }
    catch (error) { console.warn("Could not resize floating island:", error); }
  };
  root.querySelector("#floating-expand")?.addEventListener("click", () => void setExpanded(!expanded));
  root.querySelector("#floating-settings")?.addEventListener("click", () => void invoke("open_settings_window").catch(console.error));

  const runControl = async (action: "previous" | "toggle" | "next") => {
    try { await invoke("control_media", { action }); await poll(); }
    catch (error) { root.querySelector("#floating-live")!.textContent = "CONTROL UNAVAILABLE"; console.warn(error); }
  };
  root.querySelector("#floating-previous")?.addEventListener("click", () => void runControl("previous"));
  root.querySelector("#floating-next")?.addEventListener("click", () => void runControl("next"));
  root.querySelector("#floating-play")?.addEventListener("click", () => void runControl("toggle"));

  const apply = (snapshot: MediaSnapshot | null) => {
    const title = root.querySelector<HTMLElement>("#floating-title")!;
    const artist = root.querySelector<HTMLElement>("#floating-artist")!;
    const art = root.querySelector<HTMLElement>("#floating-art")!;
    const play = root.querySelector<HTMLButtonElement>("#floating-play")!;
    const progress = root.querySelector<HTMLElement>("#floating-progress")!;
    if (!snapshot) {
      title.textContent = "Waiting for music";
      artist.textContent = "Play something on your PC";
      art.style.backgroundImage = "";
      art.classList.remove("has-art");
      progress.style.width = "0%";
      play.innerHTML = svg("play");
      play.setAttribute("aria-label", "Play");
      root.querySelector("#floating-provider")!.textContent = "NO ACTIVE MEDIA SESSION";
      root.querySelector("#floating-live")!.textContent = "READY";
      root.querySelector("#floating-eq")!.classList.add("paused");
      return;
    }
    title.textContent = snapshot.title || "Unknown track";
    artist.textContent = [snapshot.artist, snapshot.album].filter(Boolean).join(" • ") || snapshot.source;
    root.querySelector("#floating-provider")!.textContent = snapshot.source.toUpperCase();
    root.querySelector("#floating-live")!.textContent = snapshot.isPlaying ? "NOW PLAYING" : "PAUSED";
    if (snapshot.artworkUrl) { art.style.backgroundImage = `url("${snapshot.artworkUrl}")`; art.classList.add("has-art"); }
    else { art.style.backgroundImage = ""; art.classList.remove("has-art"); }
    const pct = snapshot.durationMs > 0 ? Math.min(100, Math.max(0, snapshot.positionMs / snapshot.durationMs * 100)) : 0;
    progress.style.width = `${pct}%`;
    play.innerHTML = svg(snapshot.isPlaying ? "pause" : "play");
    play.setAttribute("aria-label", snapshot.isPlaying ? "Pause" : "Play");
    root.querySelector("#floating-eq")!.classList.toggle("paused", !snapshot.isPlaying);
  };
  const poll = async () => {
    try { apply(await invoke<MediaSnapshot | null>("get_media_snapshot")); }
    catch (error) { root.querySelector("#floating-live")!.textContent = "MEDIA OFFLINE"; console.warn(error); }
  };
  void poll();
  window.setInterval(() => void poll(), 1200);
}
