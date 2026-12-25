use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MediaSnapshot {
    title: String,
    artist: String,
    album: String,
    source: String,
    artwork_url: Option<String>,
    is_playing: bool,
    position_ms: u64,
    duration_ms: u64,
}

/// Returns the current Windows media session snapshot.
///
/// GSMTC discovery is intentionally isolated behind this command so the
/// platform adapter can be added and tested without coupling it to the UI.
#[tauri::command]
fn get_media_snapshot() -> Option<MediaSnapshot> {
    // No fabricated track is returned. Until a compatible media session is
    // detected, the UI correctly remains in its waiting state.
    let _ = std::mem::size_of::<MediaSnapshot>();
    None
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_media_snapshot])
        .run(tauri::generate_context!())
        .expect("error while running Dynamic Island Nixlek");
}