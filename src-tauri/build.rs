use std::{fs, path::Path};

fn ensure_windows_icon() {
    let icon_path = Path::new("icons/icon.ico");
    if icon_path.exists() {
        return;
    }

    // Build a small valid 32x32, 32-bit ICO so Windows resource compilation
    // works in clean CI checkouts before the final branded artwork is added.
    let width = 32u32;
    let height = 32u32;
    let mut pixels = Vec::with_capacity((width * height * 4) as usize);

    for y in 0..height {
        for x in 0..width {
            let on_stroke = (y < 6 && (6..27).contains(&x))
                || (x > 22 && y < 27 && y > 5)
                || (y > 25 && (5..24).contains(&x))
                || (x + y > 28 && x + y < 34 && y > 5 && y < 26);
            let (r, g, b) = if on_stroke {
                (255, 255, 255)
            } else {
                (112, 64, 255)
            };
            pixels.extend_from_slice(&[b, g, r, 255]);
        }
    }

    let row_bytes = ((width + 31) / 32) * 4;
    let mask = vec![0u8; (row_bytes * height) as usize];
    let image_size = pixels.len() as u32 + mask.len() as u32;

    let mut ico = Vec::with_capacity(22 + 40 + image_size as usize);
    ico.extend_from_slice(&[0, 0, 1, 0, 1, 0]);
    ico.extend_from_slice(&[32, 32, 0, 0, 1, 0, 32, 0]);
    ico.extend_from_slice(&(40u32 + image_size).to_le_bytes());
    ico.extend_from_slice(&22u32.to_le_bytes());
    ico.extend_from_slice(&40u32.to_le_bytes());
    ico.extend_from_slice(&(width as i32).to_le_bytes());
    ico.extend_from_slice(&((height * 2) as i32).to_le_bytes());
    ico.extend_from_slice(&1u16.to_le_bytes());
    ico.extend_from_slice(&32u16.to_le_bytes());
    ico.extend_from_slice(&0u32.to_le_bytes());
    ico.extend_from_slice(&image_size.to_le_bytes());
    ico.extend_from_slice(&[0u8; 16]);
    ico.extend_from_slice(&pixels);
    ico.extend_from_slice(&mask);

    fs::create_dir_all("icons").expect("failed to create icon directory");
    fs::write(icon_path, ico).expect("failed to generate Windows application icon");
}

fn main() {
    if cfg!(target_os = "windows") {
        ensure_windows_icon();
    }
    tauri_build::build()
}
