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

#[cfg(target_os = "windows")]
mod media {
    use super::MediaSnapshot;
    use base64::Engine;
    use windows::Media::Control::{
        GlobalSystemMediaTransportControlsSessionManager as SessionManager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as PlaybackStatus,
    };
    use windows::Storage::Streams::DataReader;

    pub async fn snapshot() -> Result<Option<MediaSnapshot>, String> {
        let manager = SessionManager::RequestAsync()
            .map_err(|error| error.to_string())?
            .await
            .map_err(|error| error.to_string())?;

        let session = match manager.GetCurrentSession() {
            Ok(session) => session,
            Err(_) => return Ok(None),
        };

        let properties = session
            .TryGetMediaPropertiesAsync()
            .map_err(|error| error.to_string())?
            .await
            .map_err(|error| error.to_string())?;

        let playback = session
            .GetPlaybackInfo()
            .map_err(|error| error.to_string())?;
        let timeline = session
            .GetTimelineProperties()
            .map_err(|error| error.to_string())?;

        let title = properties
            .Title()
            .map(|value| value.to_string())
            .unwrap_or_default();
        let artist = properties
            .Artist()
            .map(|value| value.to_string())
            .unwrap_or_default();
        let album = properties
            .AlbumTitle()
            .map(|value| value.to_string())
            .unwrap_or_default();
        let source = session
            .SourceAppUserModelId()
            .map(|value| value.to_string())
            .unwrap_or_else(|_| "Windows media session".to_string());

        // The windows crate exposes these timeline accessors as fallible calls.
        // Keep the UI responsive when a media provider omits timeline data.
        let position = timeline
            .Position()
            .map(|value| value.Duration)
            .unwrap_or_default();
        let end = timeline
            .EndTime()
            .map(|value| value.Duration)
            .unwrap_or_default();
        let start = timeline
            .StartTime()
            .map(|value| value.Duration)
            .unwrap_or_default();
        let position_ms = position.max(0) as u64 / 10_000;
        let duration_ms = end.saturating_sub(start).max(0) as u64 / 10_000;
        let is_playing = playback
            .PlaybackStatus()
            .map(|status| status == PlaybackStatus::Playing)
            .unwrap_or(false);

        // GSMTC exposes album art as a WinRT stream reference. Read a bounded
        // payload and return a data URL so the webview never needs filesystem access.
        let artwork_url = if let Ok(thumbnail) = properties.Thumbnail() {
            if let Ok(stream) = thumbnail
                .OpenReadAsync()
                .and_then(|operation| operation.join())
            {
                let size = stream.Size().unwrap_or_default().min(5 * 1024 * 1024) as u32;
                let content_type = stream
                    .ContentType()
                    .ok()
                    .map(|value| value.to_string())
                    .filter(|value| value.starts_with("image/"))
                    .unwrap_or_else(|| "image/jpeg".to_string());
                if size > 0 {
                    if let Ok(input) = stream.GetInputStreamAt(0) {
                        if let Ok(reader) = DataReader::CreateDataReader(&input) {
                            if let Ok(loaded) = reader
                                .LoadAsync(size)
                                .and_then(|operation| operation.join())
                            {
                                let mut bytes = vec![0; loaded as usize];
                                if reader.ReadBytes(&mut bytes).is_ok() && !bytes.is_empty() {
                                    Some(format!(
                                        "data:{content_type};base64,{}",
                                        base64::engine::general_purpose::STANDARD.encode(bytes)
                                    ))
                                } else {
                                    None
                                }
                            } else {
                                None
                            }
                        } else {
                            None
                        }
                    } else {
                        None
                    }
                } else {
                    None
                }
            } else {
                None
            }
        } else {
            None
        };

        if title.is_empty() && artist.is_empty() {
            return Ok(None);
        }

        Ok(Some(MediaSnapshot {
            title,
            artist,
            album,
            source,
            artwork_url,
            is_playing,
            position_ms,
            duration_ms,
        }))
    }

    pub async fn control(action: &str) -> Result<bool, String> {
        let manager = SessionManager::RequestAsync()
            .map_err(|error| error.to_string())?
            .await
            .map_err(|error| error.to_string())?;
        let session = manager
            .GetCurrentSession()
            .map_err(|_| "No active Windows media session".to_string())?;

        let operation = match action {
            "play" => session.TryPlayAsync(),
            "pause" => session.TryPauseAsync(),
            "toggle" => {
                let playing = session
                    .GetPlaybackInfo()
                    .and_then(|info| info.PlaybackStatus())
                    .map(|status| status == PlaybackStatus::Playing)
                    .unwrap_or(false);
                if playing {
                    session.TryPauseAsync()
                } else {
                    session.TryPlayAsync()
                }
            }
            "next" => session.TrySkipNextAsync(),
            "previous" => session.TrySkipPreviousAsync(),
            _ => return Err("Unsupported playback action".to_string()),
        };

        operation
            .map_err(|error| error.to_string())?
            .await
            .map_err(|error| error.to_string())
    }
}

#[cfg(not(target_os = "windows"))]
mod media {
    use super::MediaSnapshot;

    pub async fn snapshot() -> Result<Option<MediaSnapshot>, String> {
        Ok(None)
    }

    pub async fn control(_action: &str) -> Result<bool, String> {
        Err("Media controls are currently supported on Windows only".to_string())
    }
}

#[tauri::command]
fn set_launch_at_startup(app: tauri::AppHandle, enabled: bool) -> Result<bool, String> {
    use tauri_plugin_autostart::ManagerExt;

    let manager = app.autolaunch();
    if enabled {
        manager.enable().map_err(|error| error.to_string())?;
    } else {
        manager.disable().map_err(|error| error.to_string())?;
    }
    manager.is_enabled().map_err(|error| error.to_string())
}

#[tauri::command]
async fn get_media_snapshot() -> Result<Option<MediaSnapshot>, String> {
    media::snapshot().await
}

#[tauri::command]
async fn control_media(action: String) -> Result<bool, String> {
    media::control(&action).await
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(
            tauri_plugin_autostart::Builder::new()
                .app_name("Dynamic Island Nixlek")
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            get_media_snapshot,
            control_media,
            set_launch_at_startup
        ])
        .run(tauri::generate_context!())
        .expect("error while running Dynamic Island Nixlek");
}
