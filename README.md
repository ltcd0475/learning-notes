# <img src="./assets/icon.svg" width="32" height="32" align="absmiddle" alt="Learning Notes icon" /> Learning Notes

[![Latest Release](https://img.shields.io/github/v/release/ltcd0475/learning-notes?label=release&color=007aff)](https://github.com/ltcd0475/learning-notes/releases/latest)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-34c759)](https://github.com/ltcd0475/learning-notes/releases/latest)

Fast, offline-first Cornell lecture notes built with **Tauri v2 (Rust + WebView2)** — ~4 MB native app, plain Markdown storage, zero cloud lock-in.

## Download

| Platform | Option | Link |
| :--- | :--- | :--- |
| **Windows** | **Portable (`git clone`)** — empty `data/` folder | `git clone https://github.com/ltcd0475/learning-notes.git` → open **`LearningNotes.exe`** |
| **Windows** | **Direct Download** | [LearningNotes.exe](https://github.com/ltcd0475/learning-notes/releases/latest/download/LearningNotes.exe) · [Setup (.exe)](https://github.com/ltcd0475/learning-notes/releases/download/v1.0.0/Learning.Notes_1.0.0_x64-setup.exe) · [Installer (.msi)](https://github.com/ltcd0475/learning-notes/releases/download/v1.0.0/Learning.Notes_1.0.0_x64_en-US.msi) |
| **macOS** | **Apple Silicon (M1–M4)** | [DMG Installer (.dmg)](https://github.com/ltcd0475/learning-notes/releases/download/v1.0.0/Learning.Notes_1.0.0_aarch64.dmg) |
| **Linux** | **x86_64** | [AppImage](https://github.com/ltcd0475/learning-notes/releases/download/v1.0.0/Learning.Notes_1.0.0_amd64.AppImage) · [Debian/Ubuntu (.deb)](https://github.com/ltcd0475/learning-notes/releases/download/v1.0.0/Learning.Notes_1.0.0_amd64.deb) · [Fedora/RHEL (.rpm)](https://github.com/ltcd0475/learning-notes/releases/download/v1.0.0/Learning.Notes-1.0.0-1.x86_64.rpm) |

> **Where are notes saved?** Portable `LearningNotes.exe` saves inside **`data/`** next to the exe. Installed apps save inside **`Documents/LearningNotes/data/`**.

---

## Features

- **Write (`Alt+1`)** — Cornell layout, **offline KaTeX**, equation numbering (`#1`, `$$...$$ #1`), shorthand (`->`, `=>`, `!!` → ★, `??` → ?), Markdown tables, code copy, **6-color highlights (`Ctrl+H`)**, screen capture, **Editable Vector Sketch Pad (`.svg`)**, image paste (`Ctrl+V`) with thumbnail strip, and offline formula plots (```` ```plot ````).
- **3-Level Wiki-Links & Knowledge Graph** — Link across **`[[Subject/]]`**, **`[[Subject/Note]]`**, **`[[Subject/Note#Key Term]]`**, and **`[[#Key Term]]`** with grouped autocomplete, automatic 4-way link updates on renames & moves, **Backlinks**, and an interactive **Vault Graph** (Current Subject or All Subjects).
- **Split View** — `Ctrl+Click` any note, Wiki-link, or Backlink to open a read-only reference pane side-by-side with draggable divider & Swap.
- **Recall (`Alt+2`) & Study Dashboard** — Built-in **SM-2 Spaced Repetition** queue + single-note curtain mode + **Stats** tab (84-day Activity Heatmap, Streaks, 7-day Review Forecast, Subject Mastery).
- **Filter (`Alt+3`) & Auto Mindmap (`Alt+4`)** — Focus on `★ Key` and `? Review` items; interactive Mindmap (`Title → Key Terms → – → +`) with KaTeX, drag-to-arrange, inline edit (`F2`), quick add (`Tab` / `Enter`), and `Ctrl+F` search.
- **Export, Focus & Desktop Polish** — **Subject Study Book PDF** (cover + TOC, Light-mode forced), **Anki `.tsv`** export, **Zen Mode (`Alt+Z`)** & **Mini Pomodoro**, **Command Palette (`Shift+Space`)**, smooth drag-and-drop note reordering, customizable shortcuts, Live File Watcher, atomic saves, signed auto-updates, system tray (`Ctrl+Alt+N`), Apple HIG Light/Dark theme, and **English / Vietnamese** UI.

---

## Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + Alt + N` | Show / hide app instantly from anywhere |
| `Shift + Space` / `Ctrl + Shift + P` | **Command Palette** (notes & commands) / Commands only |
| `Alt + 1 / 2 / 3 / 4` | Switch **Write / Recall / Filter / Mindmap** |
| `Alt + Z` | Toggle **Zen Mode** (distraction-free focus) |
| `Ctrl + Click` | Open note / Wiki-link in **Split View** (`[[Subject/]]` → Subject Vault Graph) |
| `Ctrl + B / I / H / M` | Bold / Italic / Highlight / Inline Math |
| `Enter` / `Shift + Enter` | Render & exit cell / Newline (auto-list) |
| `Tab` / `Shift + Tab` | Indent / Outdent · `Ctrl + Tab` switch cell |
| `Alt + ↑ / ↓` | Move item up / down · `Ctrl + Enter` add item |
| `Ctrl + Z / Y` | Undo / Redo · `Ctrl + F` find in note/Mindmap/Graph · `Ctrl + \` sidebar |
| **Recall** | `Space` reveal · `1–4` Again / Hard / Good / Easy |
| **Mindmap** | `F2` edit · `Tab` child · `Enter` sibling · `Del` remove · `Esc` fit |

---

## Data Layout

```text
learning-notes/
├── LearningNotes.exe        # Windows portable binary
├── data/
│   ├── meta.json
│   ├── images/              # Screenshots (.png) & vector sketches (.svg)
│   └── <Subject>/<Title>--<id>.md
├── src-tauri/               # Rust backend (Tauri v2)
└── index.html / styles.css / app.js / v2-engines.js / assets/ / vendor/
```

## Build Locally

```powershell
npm install --no-save @tauri-apps/cli@^2
npx tauri build
```

*(Push a `v*` tag to auto-build and sign all 3 platforms via GitHub Actions.)*
