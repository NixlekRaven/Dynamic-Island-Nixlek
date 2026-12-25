export interface MediaSnapshot {
  title: string;
  artist: string;
  album: string;
  source: string;
  artworkUrl: string | null;
  isPlaying: boolean;
  positionMs: number;
  durationMs: number;
}

export interface AppSettings {
  launchAtStartup: boolean;
  islandPosition: "top-center" | "top-left" | "top-right";
  accent: "violet" | "blue" | "mint";
}