use base64::{engine::general_purpose::STANDARD as BASE64, Engine as _};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::HashSet;
use std::fs;
use std::io::Write;
use std::path::{Component, Path, PathBuf};
use std::process::Command;
use std::sync::atomic::{AtomicBool, AtomicU64, AtomicUsize, Ordering};
use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize, WindowEvent};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};
use tauri_plugin_updater::UpdaterExt;

#[derive(Serialize, Deserialize, Clone, Copy, Debug)]
struct WindowState {
    x: i32,
    y: i32,
    width: u32,
    height: u32,
    maximized: bool,
}

struct WindowStateTracker {
    inner: Mutex<(Option<WindowState>, Option<Instant>)>,
    config_path: Option<PathBuf>,
    shown: AtomicBool,
    pending_maximize: AtomicBool,
}

struct WatcherState {
    last_fingerprint: Mutex<String>,
    last_self_write_ms: AtomicU64,
    in_progress_saves: AtomicUsize,
}

struct SaveGuard<'a>(&'a WatcherState);

impl<'a> Drop for SaveGuard<'a> {
    fn drop(&mut self) {
        self.0.in_progress_saves.fetch_sub(1, Ordering::SeqCst);
    }
}

static RESOLVED_DATA_DIR: OnceLock<PathBuf> = OnceLock::new();
const MAX_IMAGE_BYTES: usize = 25 * 1024 * 1024;
const MAX_WALK_DEPTH: usize = 12;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ImageFileInfo {
    path: String,
    size_bytes: u64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct CaptureResponse {
    ok: bool,
    path: Option<String>,
    data_url: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct UpdateInfo {
    available: bool,
    version: String,
    current_version: String,
    body: Option<String>,
}

#[derive(Serialize, Deserialize)]
struct NoteFile {
    path: String,
    content: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct LoadStoreResponse {
    ok: bool,
    mode: String,
    data_dir: String,
    meta: Option<Value>,
    files: Vec<NoteFile>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct SaveStorePayload {
    meta: Option<Value>,
    #[serde(default)]
    files: Vec<NoteFile>,
    #[serde(default)]
    delete_paths: Vec<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct OkResponse {
    ok: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SaveImageResponse {
    ok: bool,
    path: String,
    data_url: String,
}

/// Check whether a directory is writable using a unique probe filename to avoid concurrent races.
fn is_dir_writable(dir: &Path) -> bool {
    if fs::create_dir_all(dir).is_err() {
        return false;
    }
    let pid = std::process::id();
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    let probe = dir.join(format!(".write_probe.{pid}.{nanos}"));
    match fs::write(&probe, b"ok") {
        Ok(_) => {
            let _ = fs::remove_file(&probe);
            true
        }
        Err(_) => false,
    }
}

/// Compute the `data/` folder:
/// 1. Portable mode: if `data/` sits next to the exe (or inside project root during dev) and is writable, use it.
/// 2. Installed mode (.msi / .dmg / .deb in Program Files / Applications / /usr/bin):
///    use `~/Documents/LearningNotes/data` (easy to find & sync with Git).
/// 3. Final fallback: `app_data_dir()/data`.
fn compute_data_dir(app_data_fallback: Option<PathBuf>) -> PathBuf {
    if let Ok(exe_path) = std::env::current_exe() {
        if let Some(exe_dir) = exe_path.parent() {
            let sibling_data = exe_dir.join("data");
            if (sibling_data.exists() || exe_dir.join("index.html").exists())
                && is_dir_writable(&sibling_data)
            {
                return sibling_data;
            }
            for ancestor in exe_dir.ancestors().take(6) {
                if ancestor.join("index.html").exists() && ancestor.join("app.js").exists() {
                    let dev_data = ancestor.join("data");
                    if is_dir_writable(&dev_data) {
                        return dev_data;
                    }
                }
            }
        }
    }

    // Standard user Documents folder (works cleanly across Windows, macOS, Linux installs)
    let home = std::env::var_os("USERPROFILE")
        .or_else(|| std::env::var_os("HOME"))
        .map(PathBuf::from);
    if let Some(h) = home {
        let docs_data = h.join("Documents").join("LearningNotes").join("data");
        if is_dir_writable(&docs_data) {
            return docs_data;
        }
        let fallback = h.join(".learning-notes").join("data");
        if is_dir_writable(&fallback) {
            return fallback;
        }
    }

    if let Some(app_dir) = app_data_fallback {
        if is_dir_writable(&app_dir) {
            return app_dir;
        }
    }

    PathBuf::from("data")
}

fn resolve_data_dir() -> PathBuf {
    RESOLVED_DATA_DIR
        .get_or_init(|| compute_data_dir(None))
        .clone()
}

fn is_windows_reserved_name(seg: &str) -> bool {
    let stem = seg.split('.').next().unwrap_or(seg).trim_end();
    let upper = stem.to_ascii_uppercase();
    matches!(
        upper.as_str(),
        "CON"
            | "PRN"
            | "AUX"
            | "NUL"
            | "COM1"
            | "COM2"
            | "COM3"
            | "COM4"
            | "COM5"
            | "COM6"
            | "COM7"
            | "COM8"
            | "COM9"
            | "LPT1"
            | "LPT2"
            | "LPT3"
            | "LPT4"
            | "LPT5"
            | "LPT6"
            | "LPT7"
            | "LPT8"
            | "LPT9"
    )
}

fn is_safe_segment(seg: &str) -> bool {
    if seg.is_empty() || seg == "." || seg == ".." || seg.starts_with('.') {
        return false;
    }
    if seg.ends_with('.') || seg.ends_with(' ') || seg.contains(':') {
        return false;
    }
    if seg.chars().any(|c| c.is_control()) {
        return false;
    }
    if is_windows_reserved_name(seg) {
        return false;
    }
    true
}

fn is_allowed_image_ext(path: &Path) -> bool {
    path.extension()
        .and_then(|e| e.to_str())
        .map(|e| {
            matches!(
                e.to_ascii_lowercase().as_str(),
                "png" | "jpg" | "jpeg" | "webp" | "gif" | "svg"
            )
        })
        .unwrap_or(false)
}

fn is_markdown_rel_path(rel_path: &str) -> bool {
    let cleaned = rel_path.trim().replace('\\', "/");
    if cleaned.is_empty() {
        return false;
    }
    let parts: Vec<&str> = cleaned.split('/').filter(|s| !s.is_empty()).collect();
    if parts.is_empty() {
        return false;
    }
    if parts[0].eq_ignore_ascii_case("images") {
        return false;
    }
    Path::new(&cleaned)
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.eq_ignore_ascii_case("md"))
        .unwrap_or(false)
}

/// Prevent path traversal, hidden directories (`.git`/`.backups`), NTFS ADS, reserved device names, and symlinks/junctions.
fn safe_resolve_in_data(data_dir: &Path, rel_path: &str) -> Option<PathBuf> {
    let cleaned = rel_path.trim().replace('\\', "/");
    if cleaned.is_empty() {
        return None;
    }
    let rel = Path::new(&cleaned);
    if rel.is_absolute() {
        return None;
    }
    let mut segments: Vec<String> = Vec::new();
    for comp in rel.components() {
        match comp {
            Component::Normal(os_seg) => {
                let seg = os_seg.to_str()?;
                if !is_safe_segment(seg) {
                    return None;
                }
                segments.push(seg.to_string());
            }
            Component::CurDir => {}
            _ => return None,
        }
    }
    if segments.is_empty() {
        return None;
    }

    let _ = fs::create_dir_all(data_dir);
    let canon_base = fs::canonicalize(data_dir).ok()?;
    let mut cursor = data_dir.to_path_buf();
    for seg in segments {
        cursor.push(seg);
        if let Ok(meta) = fs::symlink_metadata(&cursor) {
            if meta.file_type().is_symlink() {
                return None;
            }
            let canon_cur = fs::canonicalize(&cursor).ok()?;
            if !canon_cur.starts_with(&canon_base) {
                return None;
            }
        }
    }
    Some(cursor)
}

/// Atomically write bytes via a sibling temp file + sync + rename.
fn atomic_write(path: &Path, bytes: &[u8]) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Failed to create dir: {e}"))?;
    }
    let file_name = path
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("file");
    let pid = std::process::id();
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    let tmp = path.with_file_name(format!(".{file_name}.{pid}.{nanos}.tmp"));

    let write_res = (|| -> std::io::Result<()> {
        let mut f = fs::File::create(&tmp)?;
        f.write_all(bytes)?;
        let _ = f.sync_all();
        Ok(())
    })();
    if let Err(e) = write_res {
        let _ = fs::remove_file(&tmp);
        return Err(format!("Failed to write temp file: {e}"));
    }

    if let Err(first_err) = fs::rename(&tmp, path) {
        std::thread::sleep(Duration::from_millis(25));
        if fs::rename(&tmp, path).is_err() {
            let _ = fs::remove_file(&tmp);
            return Err(format!(
                "Failed to atomically replace {}: {first_err}",
                path.display()
            ));
        }
    }
    Ok(())
}

/// Keep 3 rolling backups of valid `meta.json` inside `data/.backups/` (throttled to 5 min).
fn rotate_meta_backups(data_dir: &Path) {
    let bak_dir = data_dir.join(".backups");
    let bak1 = bak_dir.join("meta.json.bak1");
    if let Ok(meta) = fs::metadata(&bak1) {
        if let Ok(mtime) = meta.modified() {
            if let Ok(elapsed) = mtime.elapsed() {
                if elapsed < Duration::from_secs(300) {
                    return;
                }
            }
        }
    }
    let meta_path = data_dir.join("meta.json");
    let Ok(raw) = fs::read_to_string(&meta_path) else {
        return;
    };
    if raw.trim().len() <= 2 || serde_json::from_str::<Value>(&raw).is_err() {
        return;
    }
    if fs::create_dir_all(&bak_dir).is_err() {
        return;
    }
    let bak2 = bak_dir.join("meta.json.bak2");
    let bak3 = bak_dir.join("meta.json.bak3");
    if bak2.exists() {
        let _ = fs::rename(&bak2, &bak3);
    }
    if bak1.exists() {
        let _ = fs::rename(&bak1, &bak2);
    }
    let _ = atomic_write(&bak1, raw.as_bytes());
}

fn read_valid_json(path: &Path) -> Option<Value> {
    let raw = fs::read_to_string(path).ok()?;
    serde_json::from_str::<Value>(&raw).ok()
}

fn flush_window_state(tracker: &WindowStateTracker) {
    let Some(ref config_path) = tracker.config_path else {
        return;
    };
    let snapshot = {
        let Ok(mut guard) = tracker.inner.lock() else {
            return;
        };
        guard.1 = Some(Instant::now());
        guard.0
    };
    if let Some(state) = snapshot {
        if let Ok(json) = serde_json::to_string_pretty(&state) {
            let _ = atomic_write(config_path, json.as_bytes());
        }
    }
}

fn is_window_state_visible(state: &WindowState, window: &tauri::WebviewWindow) -> bool {
    if state.width < 640 || state.height < 480 || state.x <= -10000 || state.y <= -10000 {
        return false;
    }
    let Ok(monitors) = window.available_monitors() else {
        return false;
    };
    if monitors.is_empty() {
        return false;
    }
    let p1x = state.x.saturating_add(40);
    let p1y = state.y.saturating_add(40);
    let cx = state.x.saturating_add((state.width / 2) as i32);
    let cy = state.y.saturating_add((state.height / 2) as i32);
    monitors.iter().any(|m| {
        let pos = m.position();
        let size = m.size();
        let mx = pos.x;
        let my = pos.y;
        let mx2 = mx.saturating_add(size.width as i32);
        let my2 = my.saturating_add(size.height as i32);
        let p1_in = p1x >= mx && p1x < mx2 && p1y >= my && p1y < my2;
        let c_in = cx >= mx && cx < mx2 && cy >= my && cy < my2;
        p1_in || c_in
    })
}

fn reveal_main_window_once(app: &AppHandle) {
    let should_show = app
        .try_state::<WindowStateTracker>()
        .map(|t| !t.shown.swap(true, Ordering::SeqCst))
        .unwrap_or(true);
    if !should_show {
        return;
    }
    if let Some(window) = app.get_webview_window("main") {
        let pending_max = app
            .try_state::<WindowStateTracker>()
            .map(|t| t.pending_maximize.swap(false, Ordering::SeqCst))
            .unwrap_or(false);
        if pending_max {
            let _ = window.maximize();
        }
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn now_unix_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

fn collect_fingerprint_entries(dir: &Path, base_dir: &Path, depth: usize, out: &mut Vec<String>) {
    if depth > MAX_WALK_DEPTH {
        return;
    }
    let Ok(entries) = fs::read_dir(dir) else {
        return;
    };
    for entry in entries.flatten() {
        let Ok(ft) = entry.file_type() else {
            continue;
        };
        if ft.is_symlink() {
            continue;
        }
        let path = entry.path();
        let Some(name) = path.file_name().and_then(|n| n.to_str()) else {
            continue;
        };
        if name.starts_with('.') {
            continue;
        }
        if ft.is_dir() {
            if dir == base_dir && name.eq_ignore_ascii_case("images") {
                continue;
            }
            collect_fingerprint_entries(&path, base_dir, depth + 1, out);
        } else if ft.is_file() {
            if name.ends_with(".tmp") {
                continue;
            }
            let is_meta = dir == base_dir && name == "meta.json";
            let is_md = path
                .extension()
                .and_then(|e| e.to_str())
                .map(|e| e.eq_ignore_ascii_case("md"))
                .unwrap_or(false);
            if !is_meta && !is_md {
                continue;
            }
            let Ok(meta) = entry.metadata() else {
                continue;
            };
            let len = meta.len();
            let mtime_nanos = meta
                .modified()
                .ok()
                .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
                .map(|d| d.as_nanos())
                .unwrap_or(0);
            if let Ok(rel) = path.strip_prefix(base_dir) {
                let rel_str = rel.to_string_lossy().replace('\\', "/");
                out.push(format!("{rel_str}|{len}|{mtime_nanos}"));
            }
        }
    }
}

fn compute_data_fingerprint(data_dir: &Path) -> String {
    let mut entries = Vec::new();
    collect_fingerprint_entries(data_dir, data_dir, 0, &mut entries);
    entries.sort();
    let mut hash: u64 = 0xcbf29ce484222325;
    for entry in &entries {
        for b in entry.as_bytes() {
            hash ^= *b as u64;
            hash = hash.wrapping_mul(0x100000001b3);
        }
        hash ^= b'\n' as u64;
        hash = hash.wrapping_mul(0x100000001b3);
    }
    format!("{hash:016x}:{}", entries.len())
}

fn record_self_snapshot(watcher: &WatcherState, data_dir: &Path, mark_write: bool) {
    let fp = compute_data_fingerprint(data_dir);
    if let Ok(mut guard) = watcher.last_fingerprint.lock() {
        *guard = fp;
    }
    if mark_write {
        watcher.last_self_write_ms.store(now_unix_ms(), Ordering::SeqCst);
    }
}

fn collect_markdown_files(dir: &Path, base_dir: &Path, depth: usize, out: &mut Vec<NoteFile>) {
    if depth > MAX_WALK_DEPTH {
        return;
    }
    let Ok(entries) = fs::read_dir(dir) else {
        return;
    };
    for entry in entries.flatten() {
        let Ok(ft) = entry.file_type() else {
            continue;
        };
        if ft.is_symlink() {
            continue;
        }
        let path = entry.path();
        if ft.is_dir() {
            let is_hidden = path
                .file_name()
                .and_then(|n| n.to_str())
                .map(|n| n.starts_with('.'))
                .unwrap_or(false);
            if !is_hidden {
                collect_markdown_files(&path, base_dir, depth + 1, out);
            }
        } else if ft.is_file() {
            let is_md = path
                .extension()
                .and_then(|e| e.to_str())
                .map(|e| e.eq_ignore_ascii_case("md"))
                .unwrap_or(false);
            if !is_md {
                continue;
            }
            if let (Ok(rel), Ok(content)) = (path.strip_prefix(base_dir), fs::read_to_string(&path))
            {
                let rel_str = rel
                    .to_string_lossy()
                    .replace('\\', "/");
                out.push(NoteFile {
                    path: rel_str,
                    content,
                });
            }
        }
    }
}

fn remove_empty_parents(file_path: &Path, data_dir: &Path) {
    let mut curr = file_path.parent();
    while let Some(dir) = curr {
        if dir == data_dir || !dir.starts_with(data_dir) {
            break;
        }
        let is_empty = fs::read_dir(dir)
            .map(|mut it| it.next().is_none())
            .unwrap_or(false);
        if is_empty {
            let _ = fs::remove_dir(dir);
            curr = dir.parent();
        } else {
            break;
        }
    }
}

fn sanitize_stem(name: &str) -> String {
    let base = name
        .rsplit_once('.')
        .map(|(stem, _)| stem)
        .unwrap_or(name);
    let cleaned: String = base
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-')
        .take(32)
        .collect();
    if cleaned.is_empty() {
        "img".to_string()
    } else {
        cleaned
    }
}

fn mime_for_ext(ext: &str) -> &'static str {
    match ext {
        "jpg" | "jpeg" => "image/jpeg",
        "webp" => "image/webp",
        "gif" => "image/gif",
        "svg" => "image/svg+xml",
        _ => "image/png",
    }
}

#[tauri::command]
fn load_store(watcher: tauri::State<'_, WatcherState>) -> Result<LoadStoreResponse, String> {
    let data_dir = resolve_data_dir();
    fs::create_dir_all(&data_dir).map_err(|e| format!("Failed to create data dir: {e}"))?;

    let meta_path = data_dir.join("meta.json");
    let mut meta = if meta_path.exists() {
        read_valid_json(&meta_path)
    } else {
        None
    };
    if meta.is_none() {
        let bak_dir = data_dir.join(".backups");
        for name in ["meta.json.bak1", "meta.json.bak2", "meta.json.bak3"] {
            if let Some(val) = read_valid_json(&bak_dir.join(name)) {
                meta = Some(val);
                break;
            }
        }
    }

    let mut files = Vec::new();
    collect_markdown_files(&data_dir, &data_dir, 0, &mut files);
    record_self_snapshot(&watcher, &data_dir, false);

    Ok(LoadStoreResponse {
        ok: true,
        mode: "tauri".to_string(),
        data_dir: data_dir.to_string_lossy().to_string(),
        meta,
        files,
    })
}

#[tauri::command]
fn save_store(
    payload: SaveStorePayload,
    watcher: tauri::State<'_, WatcherState>,
) -> Result<OkResponse, String> {
    let data_dir = resolve_data_dir();
    fs::create_dir_all(&data_dir).map_err(|e| format!("Failed to create data dir: {e}"))?;

    // Validate every write and delete path upfront; never silently skip invalid paths.
    let mut validated_files: Vec<(String, PathBuf, String)> = Vec::with_capacity(payload.files.len());
    let mut written_lower: HashSet<String> = HashSet::with_capacity(payload.files.len());
    for f in payload.files {
        if !is_markdown_rel_path(&f.path) {
            return Err(format!("Rejected non-markdown note path: {}", f.path));
        }
        let target = safe_resolve_in_data(&data_dir, &f.path)
            .ok_or_else(|| format!("Invalid note path: {}", f.path))?;
        let norm_lower = f.path.trim().replace('\\', "/").to_ascii_lowercase();
        written_lower.insert(norm_lower.clone());
        validated_files.push((norm_lower, target, f.content));
    }

    let mut validated_deletes: Vec<(String, PathBuf)> = Vec::with_capacity(payload.delete_paths.len());
    for rel in payload.delete_paths {
        if !is_markdown_rel_path(&rel) {
            return Err(format!("Rejected non-markdown delete path: {}", rel));
        }
        let target = safe_resolve_in_data(&data_dir, &rel)
            .ok_or_else(|| format!("Invalid delete path: {}", rel))?;
        let norm_lower = rel.trim().replace('\\', "/").to_ascii_lowercase();
        validated_deletes.push((norm_lower, target));
    }

    watcher.in_progress_saves.fetch_add(1, Ordering::SeqCst);
    let _guard = SaveGuard(&watcher);
    watcher.last_self_write_ms.store(now_unix_ms(), Ordering::SeqCst);

    // 1. Write all new/updated markdown files BEFORE deleting old paths.
    for (_, target, content) in &validated_files {
        atomic_write(target, content.as_bytes())
            .map_err(|e| format!("Failed to write note {}: {e}", target.display()))?;
    }

    // 2. Rotate backups (throttled) and write meta.json.
    if let Some(meta) = payload.meta {
        let meta_json = serde_json::to_string_pretty(&meta)
            .map_err(|e| format!("Failed to serialize meta.json: {e}"))?;
        rotate_meta_backups(&data_dir);
        atomic_write(&data_dir.join("meta.json"), meta_json.as_bytes())
            .map_err(|e| format!("Failed to write meta.json: {e}"))?;
    }

    // 3. Delete obsolete paths only if they do not collide case-insensitively with written paths.
    for (norm_lower, target) in validated_deletes {
        if written_lower.contains(&norm_lower) {
            continue;
        }
        if let Ok(meta) = fs::symlink_metadata(&target) {
            if meta.file_type().is_file() {
                let _ = fs::remove_file(&target);
                remove_empty_parents(&target, &data_dir);
            }
        }
    }

    record_self_snapshot(&watcher, &data_dir, true);
    Ok(OkResponse { ok: true })
}

#[tauri::command]
fn save_image(
    name: String,
    data_url: String,
    overwrite_path: Option<String>,
) -> Result<SaveImageResponse, String> {
    if !data_url.starts_with("data:image/") {
        return Err("Invalid image data URL".to_string());
    }
    let Some(comma_idx) = data_url.find(',') else {
        return Err("Malformed data URL".to_string());
    };
    let header = &data_url[..comma_idx];
    let Some(semi_idx) = header.find(';') else {
        return Err("Malformed data URL header".to_string());
    };
    let raw_ext = header["data:image/".len()..semi_idx].to_ascii_lowercase();
    let ext = match raw_ext.as_str() {
        "jpeg" | "jpg" => "jpg",
        "webp" => "webp",
        "gif" => "gif",
        "svg+xml" | "svg" => "svg",
        _ => "png",
    };

    let b64 = &data_url[comma_idx + 1..];
    let bytes = BASE64
        .decode(b64.trim())
        .map_err(|e| format!("Failed to decode image: {e}"))?;
    if bytes.len() > MAX_IMAGE_BYTES {
        return Err("Image exceeds 25 MB limit".to_string());
    }

    let data_dir = resolve_data_dir();
    let images_dir = data_dir.join("images");
    fs::create_dir_all(&images_dir).map_err(|e| format!("Failed to create images dir: {e}"))?;

    if let Some(rel) = overwrite_path {
        let clean = rel
            .trim()
            .replace('\\', "/")
            .trim_start_matches("data/")
            .to_string();
        if clean.starts_with("images/") && is_allowed_image_ext(Path::new(&clean)) {
            if let Some(target) = safe_resolve_in_data(&data_dir, &clean) {
                atomic_write(&target, &bytes)
                    .map_err(|e| format!("Failed to overwrite image: {e}"))?;
                return Ok(SaveImageResponse {
                    ok: true,
                    path: clean,
                    data_url,
                });
            }
        }
        return Err("Invalid image overwrite path".to_string());
    }

    let stamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0);
    let file_name = format!("{}-{:x}.{}", sanitize_stem(&name), stamp, ext);
    let target = images_dir.join(&file_name);
    atomic_write(&target, &bytes).map_err(|e| format!("Failed to write image: {e}"))?;

    Ok(SaveImageResponse {
        ok: true,
        path: format!("images/{file_name}"),
        data_url,
    })
}

#[tauri::command]
fn list_images() -> Result<Vec<ImageFileInfo>, String> {
    let images_dir = resolve_data_dir().join("images");
    if !images_dir.exists() {
        return Ok(Vec::new());
    }
    let entries =
        fs::read_dir(&images_dir).map_err(|e| format!("Failed to read images dir: {e}"))?;
    let mut out = Vec::new();
    for entry in entries.flatten() {
        let path = entry.path();
        if !path.is_file() {
            continue;
        }
        let Some(name) = path.file_name().and_then(|n| n.to_str()) else {
            continue;
        };
        if name.starts_with('.') || name.ends_with(".tmp") {
            continue;
        }
        let size_bytes = entry.metadata().map(|m| m.len()).unwrap_or(0);
        out.push(ImageFileInfo {
            path: format!("images/{name}"),
            size_bytes,
        });
    }
    out.sort_by(|a, b| a.path.cmp(&b.path));
    Ok(out)
}

#[tauri::command]
fn delete_images(paths: Vec<String>) -> Result<usize, String> {
    let data_dir = resolve_data_dir();
    let images_dir = data_dir.join("images");
    let mut deleted = 0usize;
    for rel in paths {
        let clean = rel.trim().replace('\\', "/");
        let clean = clean.strip_prefix("data/").unwrap_or(&clean);
        if !clean.starts_with("images/") || !is_allowed_image_ext(Path::new(clean)) {
            continue;
        }
        if let Some(target) = safe_resolve_in_data(&data_dir, clean) {
            if target.starts_with(&images_dir) {
                if let Ok(meta) = fs::symlink_metadata(&target) {
                    if meta.file_type().is_file() && fs::remove_file(&target).is_ok() {
                        deleted += 1;
                    }
                }
            }
        }
    }
    Ok(deleted)
}

#[tauri::command]
fn show_window_ready(app: AppHandle) {
    reveal_main_window_once(&app);
}

#[tauri::command]
fn confirm_quit(app: AppHandle) {
    if let Some(tracker) = app.try_state::<WindowStateTracker>() {
        flush_window_state(&tracker);
    }
    app.exit(0);
}

#[tauri::command]
fn read_image(rel_path: String) -> Result<String, String> {
    let data_dir = resolve_data_dir();
    let clean = rel_path.trim().replace('\\', "/");
    let clean = clean.strip_prefix("data/").unwrap_or(&clean);
    if !clean.starts_with("images/") || !is_allowed_image_ext(Path::new(clean)) {
        return Err("Invalid image path".to_string());
    }
    let target = safe_resolve_in_data(&data_dir, clean)
        .ok_or_else(|| "Invalid image path".to_string())?;
    let meta = fs::symlink_metadata(&target).map_err(|e| format!("Failed to stat image: {e}"))?;
    if !meta.file_type().is_file() {
        return Err("Invalid image file".to_string());
    }
    let bytes = fs::read(&target).map_err(|e| format!("Failed to read image: {e}"))?;
    let ext = target
        .extension()
        .and_then(|e| e.to_str())
        .map(|s| s.to_ascii_lowercase())
        .unwrap_or_else(|| "png".to_string());
    let mime = mime_for_ext(&ext);
    Ok(format!("data:{mime};base64,{}", BASE64.encode(bytes)))
}

fn show_main_window(app: &AppHandle) {
    if let Some(tracker) = app.try_state::<WindowStateTracker>() {
        if !tracker.shown.load(Ordering::SeqCst) {
            reveal_main_window_once(app);
            return;
        }
    }
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn toggle_main_window(app: &AppHandle) {
    if let Some(tracker) = app.try_state::<WindowStateTracker>() {
        if !tracker.shown.load(Ordering::SeqCst) {
            reveal_main_window_once(app);
            return;
        }
    }
    if let Some(window) = app.get_webview_window("main") {
        let visible = window.is_visible().unwrap_or(false);
        let minimized = window.is_minimized().unwrap_or(false);
        if visible && !minimized {
            let _ = window.hide();
        } else {
            let _ = window.unminimize();
            let _ = window.show();
            let _ = window.set_focus();
        }
    }
}

#[cfg(target_os = "windows")]
fn windows_system_root() -> PathBuf {
    std::env::var_os("SystemRoot")
        .map(PathBuf::from)
        .unwrap_or_else(|| PathBuf::from(r"C:\Windows"))
}

fn open_dir_in_os(path: &Path) {
    let _ = fs::create_dir_all(path);
    #[cfg(target_os = "windows")]
    {
        let explorer = windows_system_root().join("explorer.exe");
        let _ = Command::new(explorer).arg(path).spawn();
    }
    #[cfg(target_os = "macos")]
    let _ = Command::new("open").arg(path).spawn();
    #[cfg(all(unix, not(target_os = "macos")))]
    let _ = Command::new("xdg-open").arg(path).spawn();
}

#[tauri::command]
async fn capture_screen_region(app: AppHandle) -> Result<CaptureResponse, String> {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.hide();
    }

    let stamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0);
    let data_dir = resolve_data_dir();
    let images_dir = data_dir.join("images");
    let _ = fs::create_dir_all(&images_dir);
    let file_name = format!("snip-{stamp:x}.png");
    let target_path = images_dir.join(&file_name);
    let target_for_task = target_path.clone();

    let captured = tauri::async_runtime::spawn_blocking(move || -> bool {
        // Give the OS compositor a moment to reveal the slide/video underneath (inside blocking thread)
        std::thread::sleep(std::time::Duration::from_millis(220));
        #[cfg(target_os = "windows")]
        {
            use std::os::windows::process::CommandExt;
            const CREATE_NO_WINDOW: u32 = 0x08000000;
            let ps_script = r#"
Add-Type -AssemblyName System.Windows.Forms,System.Drawing
Add-Type -Namespace Win32 -Name Clip -MemberDefinition '[DllImport("user32.dll")] public static extern uint GetClipboardSequenceNumber();'
$before = [Win32.Clip]::GetClipboardSequenceNumber()
Start-Process "ms-screenclip:"
$deadline = (Get-Date).AddSeconds(35)
while ((Get-Date) -lt $deadline) {
  Start-Sleep -Milliseconds 250
  $cur = [Win32.Clip]::GetClipboardSequenceNumber()
  if ($cur -ne $before -and [System.Windows.Forms.Clipboard]::ContainsImage()) {
    $img = [System.Windows.Forms.Clipboard]::GetImage()
    if ($null -ne $img) {
      $img.Save($env:LN_SNIP_OUT, [System.Drawing.Imaging.ImageFormat]::Png)
      $img.Dispose()
      exit 0
    }
  }
}
exit 2
"#;
            let ps_exe = windows_system_root()
                .join("System32")
                .join("WindowsPowerShell")
                .join("v1.0")
                .join("powershell.exe");
            let status = Command::new(ps_exe)
                .args(["-NoProfile", "-NonInteractive", "-Sta", "-Command", ps_script])
                .env("LN_SNIP_OUT", &target_for_task)
                .creation_flags(CREATE_NO_WINDOW)
                .status();
            return status.map(|s| s.success()).unwrap_or(false) && target_for_task.exists();
        }

        #[cfg(target_os = "macos")]
        {
            let status = Command::new("screencapture")
                .args(["-i", "-x"])
                .arg(&target_for_task)
                .status();
            return status.map(|s| s.success()).unwrap_or(false) && target_for_task.exists();
        }

        #[cfg(all(unix, not(target_os = "macos")))]
        {
            let candidates: &[(&str, &[&str])] = &[
                ("gnome-screenshot", &["-a", "-f"]),
                ("spectacle", &["-b", "-n", "-r", "-o"]),
                ("scrot", &["-s"]),
            ];
            for (bin, args) in candidates {
                let status = Command::new(bin)
                    .args(*args)
                    .arg(&target_for_task)
                    .status();
                if status.map(|s| s.success()).unwrap_or(false) && target_for_task.exists() {
                    return true;
                }
            }
            return false;
        }
    })
    .await
    .unwrap_or(false);

    show_main_window(&app);

    if !captured {
        let _ = fs::remove_file(&target_path);
        return Ok(CaptureResponse {
            ok: false,
            path: None,
            data_url: None,
        });
    }

    let bytes = fs::read(&target_path).map_err(|e| format!("Failed to read screenshot: {e}"))?;
    if bytes.is_empty() {
        let _ = fs::remove_file(&target_path);
        return Ok(CaptureResponse {
            ok: false,
            path: None,
            data_url: None,
        });
    }

    let data_url = format!("data:image/png;base64,{}", BASE64.encode(bytes));
    Ok(CaptureResponse {
        ok: true,
        path: Some(format!("images/{file_name}")),
        data_url: Some(data_url),
    })
}

#[tauri::command]
async fn check_for_update(app: AppHandle) -> Result<UpdateInfo, String> {
    let current_version = app.package_info().version.to_string();
    let updater = app.updater().map_err(|e| format!("Updater init failed: {e}"))?;
    match updater.check().await.map_err(|e| format!("Update check failed: {e}"))? {
        Some(update) => Ok(UpdateInfo {
            available: true,
            version: update.version,
            current_version: update.current_version,
            body: update.body,
        }),
        None => Ok(UpdateInfo {
            available: false,
            version: current_version.clone(),
            current_version,
            body: None,
        }),
    }
}

#[tauri::command]
async fn install_update(app: AppHandle) -> Result<(), String> {
    let updater = app.updater().map_err(|e| format!("Updater init failed: {e}"))?;
    let Some(update) = updater.check().await.map_err(|e| format!("Update check failed: {e}"))? else {
        return Ok(());
    };

    let app_for_progress = app.clone();
    let app_for_finish = app.clone();
    let mut downloaded: u64 = 0;

    update
        .download_and_install(
            move |chunk_len, content_len| {
                downloaded += chunk_len as u64;
                if let Some(total) = content_len {
                    if total > 0 {
                        let pct = ((downloaded as f64 / total as f64) * 100.0).min(100.0) as u32;
                        let _ = app_for_progress.emit("update-progress", pct);
                    }
                }
            },
            move || {
                let _ = app_for_finish.emit("update-status", "installing");
            },
        )
        .await
        .map_err(|e| format!("Update install failed: {e}"))?;

    let _ = app.emit("update-status", "restarting");
    std::thread::sleep(std::time::Duration::from_millis(250));
    app.restart();
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let hotkey = Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyN);

    tauri::Builder::default()
        // Signed in-app auto-updater via GitHub Releases latest.json
        .plugin(tauri_plugin_updater::Builder::new().build())
        // Re-opening LearningNotes.exe immediately shows the running window (< 0.05s)
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            show_main_window(app);
        }))
        // Global shortcut Ctrl+Alt+N toggles the window instantaneously from anywhere
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(move |app, matched, event| {
                    if matched == &hotkey && event.state() == ShortcutState::Pressed {
                        toggle_main_window(app);
                    }
                })
                .build(),
        )
        // Persist window geometry + flush pending saves before hiding to tray
        .on_window_event(|window, event| {
            if window.label() != "main" {
                return;
            }
            match event {
                WindowEvent::Moved(_) | WindowEvent::Resized(_) => {
                    let Some(tracker) = window.app_handle().try_state::<WindowStateTracker>() else {
                        return;
                    };
                    if !tracker.shown.load(Ordering::SeqCst)
                        || window.is_minimized().unwrap_or(false)
                    {
                        return;
                    }
                    let maximized = window.is_maximized().unwrap_or(false);
                    let mut should_flush = false;
                    if let Ok(mut guard) = tracker.inner.lock() {
                        let mut next = guard.0.unwrap_or(WindowState {
                            x: 100,
                            y: 100,
                            width: 1180,
                            height: 780,
                            maximized,
                        });
                        next.maximized = maximized;
                        if !maximized {
                            if let Ok(pos) = window.outer_position() {
                                next.x = pos.x;
                                next.y = pos.y;
                            }
                            if let Ok(size) = window.inner_size() {
                                if size.width >= 640 && size.height >= 480 {
                                    next.width = size.width;
                                    next.height = size.height;
                                }
                            }
                        }
                        guard.0 = Some(next);
                        should_flush = guard
                            .1
                            .map(|last| last.elapsed() >= Duration::from_millis(500))
                            .unwrap_or(true);
                    }
                    if should_flush {
                        flush_window_state(&tracker);
                    }
                }
                WindowEvent::CloseRequested { api, .. } => {
                    if let Some(tracker) = window.app_handle().try_state::<WindowStateTracker>() {
                        flush_window_state(&tracker);
                    }
                    let _ = window.emit("app-flush-save", ());
                    api.prevent_close();
                    let _ = window.hide();
                }
                _ => {}
            }
        })
        .setup(move |app| {
            // Keep native traffic lights on macOS; custom rounded dots are used on Windows/Linux
            #[cfg(target_os = "macos")]
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_decorations(true);
            }

            // Load persisted window geometry from app_config_dir (never inside data/)
            let config_path = app
                .path()
                .app_config_dir()
                .ok()
                .map(|dir| dir.join("window-state.json"));
            let mut initial_state: Option<WindowState> = None;
            let mut pending_max = false;
            if let Some(ref path) = config_path {
                if let Ok(raw) = fs::read_to_string(path) {
                    if let Ok(state) = serde_json::from_str::<WindowState>(&raw) {
                        if let Some(window) = app.get_webview_window("main") {
                            if is_window_state_visible(&state, &window) {
                                let _ = window.set_size(PhysicalSize::new(state.width, state.height));
                                let _ = window.set_position(PhysicalPosition::new(state.x, state.y));
                                pending_max = state.maximized;
                                initial_state = Some(state);
                            }
                        }
                    }
                }
            }
            app.manage(WindowStateTracker {
                inner: Mutex::new((initial_state, None)),
                config_path,
                shown: AtomicBool::new(false),
                pending_maximize: AtomicBool::new(pending_max),
            });

            // Guaranteed fallback reveal in case frontend JS fails to invoke show_window_ready
            let app_for_reveal = app.handle().clone();
            std::thread::spawn(move || {
                std::thread::sleep(Duration::from_millis(700));
                reveal_main_window_once(&app_for_reveal);
            });

            // Resolve & cache data directory once to eliminate concurrent .write_probe races
            let app_data_fallback = app.path().app_data_dir().ok().map(|d| d.join("data"));
            let resolved_dir = compute_data_dir(app_data_fallback);
            let _ = RESOLVED_DATA_DIR.set(resolved_dir.clone());

            // Background Live File Watcher (pure std, coalesces multi-file bursts like git pull)
            let initial_fp = compute_data_fingerprint(&resolved_dir);
            app.manage(WatcherState {
                last_fingerprint: Mutex::new(initial_fp),
                last_self_write_ms: AtomicU64::new(0),
                in_progress_saves: AtomicUsize::new(0),
            });
            let app_for_watch = app.handle().clone();
            std::thread::spawn(move || loop {
                let visible = app_for_watch
                    .get_webview_window("main")
                    .and_then(|w| w.is_visible().ok())
                    .unwrap_or(false);
                std::thread::sleep(Duration::from_millis(if visible { 2000 } else { 5000 }));

                let Some(watcher) = app_for_watch.try_state::<WatcherState>() else {
                    continue;
                };
                if watcher.in_progress_saves.load(Ordering::SeqCst) > 0 {
                    continue;
                }
                if now_unix_ms().saturating_sub(watcher.last_self_write_ms.load(Ordering::SeqCst))
                    < 1200
                {
                    continue;
                }
                let data_dir = resolve_data_dir();
                let fp = compute_data_fingerprint(&data_dir);
                let prev = watcher
                    .last_fingerprint
                    .lock()
                    .map(|g| g.clone())
                    .unwrap_or_default();
                if fp == prev {
                    continue;
                }
                // Wait briefly to coalesce bursts (e.g., git pull updating multiple .md files)
                std::thread::sleep(Duration::from_millis(250));
                if watcher.in_progress_saves.load(Ordering::SeqCst) > 0 {
                    continue;
                }
                if now_unix_ms().saturating_sub(watcher.last_self_write_ms.load(Ordering::SeqCst))
                    < 1200
                {
                    continue;
                }
                let fp2 = compute_data_fingerprint(&data_dir);
                if fp2 != fp {
                    continue;
                }
                let mut changed = false;
                if let Ok(mut guard) = watcher.last_fingerprint.lock() {
                    if *guard != fp2 {
                        *guard = fp2;
                        changed = true;
                    }
                }
                if changed {
                    if let Some(window) = app_for_watch.get_webview_window("main") {
                        let _ = window.emit("data-external-changed", ());
                    }
                }
            });

            let show_item = MenuItem::with_id(app, "show", "Show Learning Notes", true, None::<&str>)?;
            let data_item = MenuItem::with_id(app, "open_data", "Open data Folder", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_item, &data_item, &quit_item])?;

            let mut tray_builder = TrayIconBuilder::new()
                .tooltip("Learning Notes (Ctrl+Alt+N)")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id().as_ref() {
                    "show" => show_main_window(app),
                    "open_data" => open_dir_in_os(&resolve_data_dir()),
                    "quit" => {
                        if let Some(tracker) = app.try_state::<WindowStateTracker>() {
                            flush_window_state(&tracker);
                        }
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.emit("app-request-quit", ());
                        }
                        let app_exit = app.clone();
                        std::thread::spawn(move || {
                            for tick in 0..25 {
                                std::thread::sleep(Duration::from_millis(100));
                                let busy = app_exit
                                    .try_state::<WatcherState>()
                                    .map(|w| w.in_progress_saves.load(Ordering::SeqCst) > 0)
                                    .unwrap_or(false);
                                if tick >= 5 && !busy {
                                    break;
                                }
                            }
                            app_exit.exit(0);
                        });
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        toggle_main_window(tray.app_handle());
                    }
                });

            if let Some(icon) = app.default_window_icon() {
                tray_builder = tray_builder.icon(icon.clone());
            }
            let _ = tray_builder.build(app)?;

            // Register global hotkey without crashing if another app already owns it
            let _ = app.global_shortcut().register(hotkey);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            load_store,
            save_store,
            save_image,
            read_image,
            list_images,
            delete_images,
            capture_screen_region,
            check_for_update,
            install_update,
            show_window_ready,
            confirm_quit
        ])
        .run(tauri::generate_context!())
        .expect("error while running Learning Notes");
}
