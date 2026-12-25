/*
 * Learning Notes — Cornell + Markdown + offline KaTeX
 * Pure client-side app: zero runtime dependencies besides local vendor/katex.
 */

(function () {
  "use strict";

  const APP_VERSION = "1.0.0";
  const STORAGE_KEY = "cornell_notes_v1";
  const UI_PREFS_KEY = "cornell_notes_ui_v1";
  const LOCAL_ASSETS_KEY = "cornell_notes_assets_v1";
  const ACTIVITY_STORAGE_KEY = "cornell_notes_activity_v1";

  function getV2() {
    return globalThis.LN_V2 || null;
  }

  // ---------- i18n (English default + Vietnamese) ----------
  const I18N = {
    en: {
      appTitle: "Learning Notes",
      brandName: "Notes",
      newNote: "New Note",
      newSubjectTitle: "New subject",
      searchPlaceholder: "Filter notes…",
      findPlaceholder: "Find in note…",
      closeSidebar: "Close sidebar",
      toggleSidebar: "Toggle sidebar (Ctrl+\\)",
      saved: "Saved",
      savedData: "Saved (data/)",
      savedMd: "Saved (.md)",
      savedLocal: "Saved locally",
      saving: "Saving…",
      saveError: "Save error",
      modeWrite: "Write",
      modeRecall: "Recall",
      modeFilter: "Filter",
      modeMindmap: "Mindmap",
      modeWriteTitle: "Write mode (Alt+1)",
      modeRecallTitle: "Recall & Spaced Repetition (Alt+2)",
      modeFilterTitle: "Filter key items (Alt+3)",
      modeMindmapTitle: "Auto Mindmap (Alt+4)",
      srsDueTab: "Due Queue",
      srsNoteTab: "This Note",
      srsAgain: "Again",
      srsHard: "Hard",
      srsGood: "Good",
      srsEasy: "Easy",
      srsReveal: "Show Answer (Space)",
      srsAllDoneTitle: "All caught up!",
      srsAllDoneDesc: "No cards are due for review right now.",
      srsNextIn: "Next review in",
      srsReviewThisNote: "Review Current Note",
      srsNew: "New",
      srsOverdue: "Overdue",
      srsDueNow: "Due now",
      srsKbdHint: "Space reveal · 1 Again · 2 Hard · 3 Good · 4 Easy",
      srsReviewedLabel: "Reviewed",
      mmDepthCue: "Key Terms",
      mmDepthMain: "Bullets (–)",
      mmDepthAll: "All (+)",
      mmFit: "Fit",
      mmExpandAll: "Expand",
      mmCollapseAll: "Collapse",
      mmHint: "Click node to focus · Right-click node (or Tab / Enter / F2) to add child, sibling & edit · Click background to fit",
      undo: "Undo",
      redo: "Redo",
      undonePrefix: "Undone",
      redonePrefix: "Redone",
      themeToLight: "Switch to Light mode",
      themeToDark: "Switch to Dark mode",
      themeAuto: "Auto",
      themeLight: "Light",
      themeDark: "Dark",
      appearance: "Appearance",
      language: "Language",
      langName: "English",
      symbols: "Symbols",
      moreOptions: "More options",
      exportMd: "Export Markdown (.md)",
      importMd: "Import .md File",
      syncFolder: "Sync to Folder…",
      syncingFolder: "Syncing",
      backupJson: "Backup All (.json)",
      restoreJson: "Restore Backup (.json)",
      printPdf: "Print or Save PDF",
      duplicateNote: "Duplicate Note",
      moveNote: "Move to Subject…",
      manageSubject: "Rename / Delete Subject…",
      checkUpdate: "Check for Updates…",
      updateChecking: "Checking for updates…",
      updateUpToDate: "You are on the latest version.",
      updateAvailableTitle: "Update Available",
      updateNowBtn: "Update & Restart",
      updateLaterBtn: "Later",
      updateDownloading: "Downloading update",
      updateInstalling: "Installing update…",
      updateRestarting: "Restarting Learning Notes…",
      updateDesktopOnly: "In-app auto-update is available in the desktop app.",
      updateErrorPrefix: "Update check failed",
      deleteNote: "Delete Note…",
      untitled: "Untitled Note",
      noSubject: "Uncategorized",
      noteTitlePlaceholder: "Lecture title…",
      slidesPlaceholder: "Slides / source (e.g. Slides 12–28)",
      addLessonLink: "Add lesson link",
      editLessonLink: "Edit lesson link",
      summaryTitle: "Quick Summary (2–3 lines)",
      summaryTip: "Capture the core takeaway right after class",
      summaryPlaceholder: "Summarize today's lecture in 2–3 lines…",
      summaryEmpty: "Click to write a 2–3 line summary…",
      revealSummary: "Click to reveal summary",
      colCue: "Key Terms / Questions",
      colNotes: "Main Notes (Markdown & LaTeX)",
      cueMobile: "Key Terms / Questions",
      notesMobile: "Main Notes",
      cuePlaceholder: "Add a key term or question…",
      notesPlaceholder: "Click to add notes (Markdown & $LaTeX$)",
      notesEditPlaceholder: "Write notes (Markdown, ->, =>, $math$, ```plot)…",
      revealNotes: "Click to reveal notes",
      addRow: "Add Item",
      editorHint: '<kbd>Enter</kbd> render · <kbd>Shift+Enter</kbd> newline · <kbd>Tab</kbd>/<kbd>Shift+Tab</kbd> indent · <kbd>Ctrl+Tab</kbd> switch cell',
      badgeStar: "★ Key",
      badgeQuestion: "? Review",
      badgeDone: "✓ Remembered",
      remembered: "Remembered",
      needReview: "Review again",
      revealAll: "Reveal All",
      hideAll: "Hide All",
      revealedLabel: "Revealed",
      itemsLabel: "items",
      filterAll: "All",
      filterStar: "★ Key",
      filterQuestion: "? Review",
      showDimmed: "Show Dimmed",
      hideOthers: "Hide Others",
      emptyTitle: "No notes yet",
      emptyDesc: "Create a clean Cornell note with Markdown, offline LaTeX, image paste, and formula plots.",
      emptyFilterStar: "No items are marked as Key (★) yet.",
      emptyFilterQuestion: "No items are marked for Review (?).",
      emptyFilterAll: "No items are marked ★ or ? yet. Type <code>!! </code> / <code>?? </code> or use the row icons.",
      emptySubjects: "No subjects yet. Click the folder icon to create one.",
      emptySearch: "No notes match",
      closeDialog: "Close dialog",
      closePreview: "Close image preview",
      undoBtn: "Undo",
      copyBtn: "Copy",
      copiedBtn: "Copied",
      starTitle: "Mark as Key (★)",
      questionTitle: "Mark for Review (?)",
      numberTitle: "Number formula / item",
      imageTitle: "Insert image (or paste Ctrl+V)",
      moveUpTitle: "Move up",
      moveDownTitle: "Move down",
      deleteRowTitle: "Delete item",
      rowDeleted: "Item deleted.",
      symbolsTitle: "Symbols & LaTeX",
      sketch: "Sketch",
      sketchTitle: "Vector Sketch",
      sketchInsert: "Insert",
      sketchSave: "Save Changes",
      sketchClear: "Clear",
      sketchHint: "Drag to draw · Shift to snap · V Select · Delete removes selected · Ctrl+Z Undo",
      editSketch: "Edit Sketch",
      editBtn: "Edit",
      cancel: "Cancel",
      tabShorthand: "Shorthand",
      tabLatex: "Math & LaTeX",
      tabBlocks: "Blocks",
      tabShortcuts: "Shortcuts",
      groupShorthand: "Auto Shorthand (outside math)",
      groupBasicLatex: "Basic & Calculus",
      groupAdvancedMath: "Linear Algebra, Probability & Logic",
      groupBlocks: "Blocks, Diagrams & Code",
      groupShortcuts: "Keyboard Shortcuts",
      sketchSaved: "Saved vector sketch.",
      sketchEmpty: "Canvas is empty — draw something before inserting.",
      sketchLoadError: "This SVG does not contain editable sketch data.",
      openVideoAt: "Jump to",
      imgAltDefault: "image",
      newNoteTitle: "New Note",
      generalSubject: "General",
      importedFallbackTitle: "Imported Note",
      mainPointFallback: "Main Point",
      copySuffix: "(copy)",
      dateLabel: "Lecture date",
      summaryAriaLabel: "Session summary",
      rowNotesAria: "Notes for item",
      rowRevealAria: "Reveal answer for item",
      addNoteInSubject: "Add note in",
      undoChange: "change",
      undoCaptureScreen: "Capture screenshot",
      undoMarkKey: "Toggle Key mark",
      undoMarkReview: "Toggle Review mark",
      undoHighlight: "Change highlight color",
      undoRemoveHighlight: "Remove highlight",
      undoEditMindmap: "Edit on mindmap",
      undoAddChild: "Add child node",
      undoAddSibling: "Add sibling node",
      undoDeleteBranch: "Delete branch",
      undoDeleteBullet: "Delete bullet",
      undoRemoveImage: "Remove image",
      undoEditSummary: "Edit summary",
      undoEditCue: "Edit key term",
      undoEditNotes: "Edit notes",
      undoFormatText: "Format text",
      undoInsertSnippet: "Insert snippet",
      undoNewline: "New line",
      undoIndent: "Indent",
      undoOutdent: "Outdent",
      undoAddRow: "Add item",
      undoReorderRow: "Reorder items",
      undoDeleteRow: "Delete item",
      undoNumberRow: "Number formula",
      undoClearNumber: "Clear number",
      imgTooLargeBrowser: "Image is too large for browser storage. Open LearningNotes.exe to save files in data/images/.",
      captureDesktopOnly: "Direct screen capture is available in the desktop app. Press Win+Shift+S then Ctrl+V here.",
      screenshotInserted: "Screenshot inserted.",
      screenshotFailed: "Screen capture failed.",
      imgSaving: "Saving image…",
      imgSavedData: "Image saved to data/images/.",
      imgInserted: "Image inserted.",
      imgSaveFailed: "Failed to save image. Please try again.",
      imgZoomAlt: "Zoomed illustration",
      plotEmptyError: "Plot block has no function (e.g. y = x^3 - 3x)",
      mathInvalidLatex: "Invalid LaTeX syntax",
      plotUnknownSymbol: "Unknown symbol",
      plotInvalidChar: "Invalid character",
      plotExprEmpty: "Expression is empty",
      plotMissingOperand: "Expression is missing an operand",
      plotMissingParen: "Missing closing parenthesis \")\"",
      plotUnexpectedToken: "Unexpected syntax near",
      plotTrailingToken: "Unexpected trailing token",
      openLinkFallback: "Open link",
      numberSheetTitle: "Number Formula / Item",
      numberPlaceholder: "e.g. 1, 2.1, 3a, EQ-4",
      numberAria: "Formula or item number",
      numberHint: "Or number directly beside a display equation: <code>$$ f(x) = 0 $$ #1</code> (right-aligned like a textbook).",
      clearNumberBtn: "Remove Number",
      saveNumberBtn: "Save Number",
      linkSheetTitle: "Lesson Link",
      linkAria: "Lesson URL",
      linkHint: "Paste a YouTube, course, or PDF slide link. When a YouTube link is attached, timestamps like <code>12:34</code> or <code>1:05:20</code> become jump links.",
      linkError: "Enter a valid web URL (starting with http:// or https://).",
      clearLinkBtn: "Remove Link",
      saveLinkBtn: "Save Link",
      linkRemoved: "Lesson link removed.",
      linkSavedYouTube: "YouTube link saved (type 12:34 to add a jump chip).",
      linkSaved: "Lesson link saved.",
      subjectPlaceholder: "e.g. Linear Algebra",
      subjectNameAria: "Subject name",
      createSubjectBtn: "Create Subject",
      subjectCreatedPrefix: "Created subject",
      needMoreSubjects: "Create another subject before moving this note.",
      moveNoteTitle: "Move Note to Subject",
      moveTargetAria: "Target subject",
      moveNoteBtn: "Move Note",
      movedNotePrefix: "Moved to subject",
      deleteNoteTitle: "Delete Note?",
      deleteNoteBtn: "Delete Note",
      noteDeleted: "Note deleted.",
      exportedMd: "Exported Markdown (.md).",
      syncFolderBrowserHint: "Open via http://localhost on Chrome/Edge to sync directly to a folder.",
      syncFolderError: "Cannot open folder. Check write permissions or use Export Markdown.",
      duplicatedNote: "Note duplicated.",
      backupSaved: "Backup downloaded (.json).",
      invalidBackup: "Invalid .json backup file.",
      copyFailed: "Could not copy to clipboard.",
      cleanImages: "Clean Unused Images…",
      cleanImagesTitle: "Clean Unused Images",
      cleanImagesNone: "No unused images found.",
      cleanImagesConfirmBtn: "Delete Unused",
      cmdPlaceholder: "Search notes or type > for commands…",
      cmdSectionRecent: "Recent Notes",
      cmdSectionNotes: "Matching Notes",
      cmdSectionCommands: "Commands",
      cmdEmpty: "No matching notes or commands.",
      cmdFooterHint: "↑↓ Navigate · Enter Open · Esc Close · > Commands",
      cmdNewNote: "New Note",
      cmdNewSubject: "New Subject…",
      cmdModeWrite: "Switch to Write Mode",
      cmdModeRecall: "Switch to Recall Mode",
      cmdModeFilter: "Switch to Filter Mode",
      cmdModeMindmap: "Switch to Mindmap Mode",
      cmdCaptureScreen: "Capture Screenshot & Insert",
      cmdSketch: "Open Vector Sketch Pad",
      cmdSymbols: "Open Symbols & LaTeX",
      cmdFindInNote: "Find in Current Note",
      cmdToggleSidebar: "Toggle Sidebar",
      cmdToggleTheme: "Cycle Light / Dark Theme",
      cmdToggleLang: "Switch Language (EN / VI)",
      cmdExportMd: "Export Markdown (.md)",
      cmdPrintPdf: "Print or Save PDF",
      cmdCleanImages: "Clean Unused Images…",
      cmdCheckUpdate: "Check for Updates…",
      watcherSynced: "Synced changes from disk.",
      watcherDiskUpdated: "Notes changed on disk.",
      watcherReloadBtn: "Reload",
      shortcutsSettings: "Keyboard Shortcuts…",
      shortcutsSheetTitle: "Keyboard Shortcuts",
      shortcutsHint: "Click any shortcut, then press a new key combination. Use Ctrl/Alt + key, or Shift+Space / Shift+F1–F12. Press Esc to cancel.",
      shortcutsRecording: "Press keys…",
      shortcutsReset: "Reset Defaults",
      shortcutsResetDone: "Shortcuts reset to defaults.",
      shortcutsSaved: "Shortcut updated.",
      shortcutsConflict: "Swapped conflicting shortcut with",
      shortcutsInvalid: "Use Ctrl/Alt + key, or Shift+Space / Shift+F1–F12 (bare letters are blocked so typing stays safe).",
      shortcutsDone: "Done",
      cmdShortcuts: "Customize Keyboard Shortcuts…",
      scPalette: "Command Palette / Search All",
      scPaletteCommands: "Command Mode (>)",
      scFindInNote: "Find in Current Note",
      scNewNote: "New Note",
      scToggleSidebar: "Toggle Sidebar",
      scModeWrite: "Write Mode",
      scModeRecall: "Recall Mode",
      scModeFilter: "Filter Mode",
      scModeMindmap: "Mindmap Mode",
      scUndo: "Undo",
      scRedo: "Redo",
      undoMoveNote: "Move note",
      movedNoteOrder: "Note order updated.",
      wikiLinksUpdated: "Updated wiki-links",
      wikiLinkMissingCreated: "Created linked note.",
      wikiLinkTermNotFound: "Key Term not found in this note.",
      wikiLinkSubjectHint: "Click to open subject · Ctrl+Click for Vault Graph",
      wikiLinkSubjectCreated: "Created linked subject.",
      wikiLinkEmptySubject: "Subject not found.",
      wikiSuggestThisNote: "This note",
      wikiSuggestKeyTerm: "Key Term",
      wikiSuggestSectionSubjects: "Subjects",
      wikiSuggestSectionNotes: "Notes",
      wikiSuggestSectionTerms: "Key Terms",
      subjectNameDuplicate: "A subject with this name already exists.",
      subjectNameInvalid: "Subject name cannot contain [ ] | or leading/trailing /.",
      backlinksTitle: "Backlinks",
      wikiSuggestEmpty: "No matching notes",
      wikiLinkOpenHint: "Click to open · Ctrl+Click for Split View",
      mindmapTabNote: "Note Mindmap",
      mindmapTabGraph: "Vault Graph",
      vaultScopeSubject: "Current Subject",
      vaultScopeAll: "All Subjects",
      vaultGraphEmpty: "No notes to graph yet.",
      vaultGraphCtxOpen: "Open Note",
      vaultGraphCtxSplit: "Open in Split View",
      vaultGraphNodesCount: "notes",
      vaultGraphLinksCount: "links",
      splitOpen: "Open in Split View",
      splitSwap: "Swap",
      splitEdit: "Edit",
      splitClose: "Close",
      splitSelfWarn: "This note is already open on the left.",
      splitNoOtherNote: "Create another note first to use Split View.",
      splitPaneLabel: "Reference",
      cmdSplitOpen: "Open Split View (Reference Pane)",
      cmdSplitClose: "Close Split View",
      recallTabStats: "Stats",
      statsCurrentStreak: "Current Streak",
      statsBestStreak: "Best Streak",
      statsReviewsToday: "Reviews Today",
      statsMastered: "Mastered (≥7d)",
      statsDaysUnit: "days",
      statsHeatmapTitle: "Activity (Last 12 Weeks)",
      statsLess: "Less",
      statsMore: "More",
      statsForecastTitle: "Upcoming Reviews (Next 7 Days)",
      statsForecastToday: "Today",
      statsMasteryTitle: "Subject Mastery",
      statsNoNotes: "No items yet",
      statsActivityTooltip: "reviews · edits · focus",
      cmdStudyStats: "Open Study Stats & Heatmap",
      menuExportSubjectPdf: "Export Subject Study Book (PDF)…",
      menuExportAnki: "Export Anki Flashcards (.tsv)…",
      bookCoverNotes: "notes",
      bookCoverGenerated: "Generated",
      bookTocTitle: "Table of Contents",
      bookEmptySubject: "This subject has no notes to export.",
      bookMissingImages: "images could not be loaded for print.",
      ankiSheetTitle: "Export Anki Flashcards (.tsv)",
      ankiScopeLabel: "Scope",
      ankiScopeNote: "Current Note",
      ankiScopeSubject: "Current Subject",
      ankiScopeAll: "All Notes",
      ankiFlaggedOnly: "Flagged items only (★ Key / ? Review)",
      ankiPreviewCount: "flashcards ready",
      ankiExportBtn: "Export .tsv",
      ankiExportedToast: "Exported Anki flashcards:",
      ankiNoCards: "No flashcards match the selected scope.",
      cmdExportSubjectPdf: "Export Subject Study Book (PDF)…",
      cmdExportAnki: "Export Anki Flashcards (.tsv)…",
      menuZenMode: "Zen Mode",
      menuPomodoro: "Pomodoro Timer",
      scZenMode: "Toggle Zen Mode",
      zenExit: "Exit Zen",
      pomoStartPause: "Start / Pause Pomodoro",
      pomoOptions: "Pomodoro options",
      pomoPreset25: "25 / 5 min",
      pomoPreset50: "50 / 10 min",
      pomoPreset15: "15 / 3 min",
      pomoReset: "Reset Timer",
      pomoMute: "Mute Chime",
      pomoUnmute: "Unmute Chime",
      pomoHide: "Hide Timer",
      pomoFocusDone: "Focus session complete! Time for a short break.",
      pomoBreakDone: "Break finished! Ready to focus again.",
      pomoPhaseFocus: "Focus",
      pomoPhaseBreak: "Break",
      cmdZenMode: "Toggle Zen Mode",
      cmdPomodoro: "Show / Hide Pomodoro Timer",
      cmdVaultGraph: "Open Vault Graph",
    },
    vi: {
      appTitle: "Ghi chú bài giảng",
      brandName: "Ghi chú",
      newNote: "Bài mới",
      newSubjectTitle: "Tạo môn học mới",
      searchPlaceholder: "Lọc danh sách bài…",
      findPlaceholder: "Tìm trong bài…",
      closeSidebar: "Đóng thanh môn học",
      toggleSidebar: "Ẩn/hiện thanh môn học (Ctrl+\\)",
      saved: "Đã lưu",
      savedData: "Đã lưu (data/)",
      savedMd: "Đã lưu (.md)",
      savedLocal: "Đã lưu máy",
      saving: "Đang lưu…",
      saveError: "Lỗi lưu data/",
      modeWrite: "Ghi bài",
      modeRecall: "Ôn bài",
      modeFilter: "Lọc ý",
      modeMindmap: "Sơ đồ",
      modeWriteTitle: "Ghi bài (Alt+1)",
      modeRecallTitle: "Ôn bài & Lịch ôn thông minh (Alt+2)",
      modeFilterTitle: "Lọc ý trọng tâm và chưa hiểu (Alt+3)",
      modeMindmapTitle: "Sơ đồ tư duy tự động (Alt+4)",
      srsDueTab: "Cần ôn ngay",
      srsNoteTab: "Bài hiện tại",
      srsAgain: "Quên",
      srsHard: "Khó",
      srsGood: "Nhớ",
      srsEasy: "Dễ",
      srsReveal: "Hiện đáp án (Space)",
      srsAllDoneTitle: "Đã ôn xong hết rồi!",
      srsAllDoneDesc: "Hiện chưa có ý nào đến hạn ôn tập.",
      srsNextIn: "Lần ôn tiếp theo sau",
      srsReviewThisNote: "Ôn bài hiện tại",
      srsNew: "Mới",
      srsOverdue: "Quá hạn",
      srsDueNow: "Đến hạn",
      srsKbdHint: "Space hiện đáp án · 1 Quên · 2 Khó · 3 Nhớ · 4 Dễ",
      srsReviewedLabel: "Đã ôn",
      mmDepthCue: "Từ khóa",
      mmDepthMain: "Ý chính (–)",
      mmDepthAll: "Tất cả (+)",
      mmFit: "Vừa khung",
      mmExpandAll: "Mở hết",
      mmCollapseAll: "Thu gọn",
      mmHint: "Bấm node để zoom gần · Chuột phải node (hoặc Tab / Enter / F2) để thêm nhánh con, ngang hàng & sửa · Bấm nền trống để xem toàn cảnh",
      undo: "Hoàn tác",
      redo: "Làm lại",
      undonePrefix: "Đã hoàn tác",
      redonePrefix: "Đã làm lại",
      themeToLight: "Chuyển sang giao diện Sáng",
      themeToDark: "Chuyển sang giao diện Tối",
      themeAuto: "Tự động",
      themeLight: "Sáng",
      themeDark: "Tối",
      appearance: "Giao diện",
      language: "Ngôn ngữ",
      langName: "Tiếng Việt",
      symbols: "Ký hiệu",
      moreOptions: "Thêm tùy chọn",
      exportMd: "Xuất Markdown (.md)",
      importMd: "Nhập tệp .md",
      syncFolder: "Chọn thư mục lưu .md…",
      syncingFolder: "Đang đồng bộ",
      backupJson: "Sao lưu toàn bộ (.json)",
      restoreJson: "Khôi phục bản sao lưu (.json)",
      printPdf: "In hoặc lưu PDF",
      duplicateNote: "Nhân đôi bài này",
      moveNote: "Chuyển sang môn học…",
      manageSubject: "Đổi tên / xóa môn học…",
      checkUpdate: "Kiểm tra cập nhật…",
      updateChecking: "Đang kiểm tra bản mới…",
      updateUpToDate: "Bạn đang dùng phiên bản mới nhất.",
      updateAvailableTitle: "Có bản cập nhật mới",
      updateNowBtn: "Cập nhật & khởi động lại",
      updateLaterBtn: "Để sau",
      updateDownloading: "Đang tải bản cập nhật",
      updateInstalling: "Đang cài đặt…",
      updateRestarting: "Đang khởi động lại Learning Notes…",
      updateDesktopOnly: "Tự động cập nhật chỉ hoạt động trên bản desktop (.exe / .msi / .dmg / .AppImage).",
      updateErrorPrefix: "Không kiểm tra được cập nhật",
      deleteNote: "Xóa bài giảng…",
      untitled: "Bài chưa đặt tên",
      noSubject: "Chưa phân môn",
      noteTitlePlaceholder: "Tên bài giảng…",
      slidesPlaceholder: "Số slide / nguồn (VD: Slide 12–28)",
      addLessonLink: "Thêm link bài học",
      editLessonLink: "Sửa link bài học",
      summaryTitle: "Tóm tắt nhanh (2–3 dòng)",
      summaryTip: "Chốt ý trong 5 phút sau giờ học",
      summaryPlaceholder: "Tóm gọn bài hôm nay trong 2–3 dòng…",
      summaryEmpty: "Bấm để viết 2–3 dòng tóm tắt bài hôm nay…",
      revealSummary: "Nhấn để hiện tóm tắt",
      colCue: "Từ khóa / Câu hỏi",
      colNotes: "Nội dung chính (Markdown & LaTeX)",
      cueMobile: "Từ khóa / Câu hỏi",
      notesMobile: "Nội dung chính",
      cuePlaceholder: "Thêm từ khóa hoặc câu hỏi…",
      notesPlaceholder: "Bấm để ghi ý chính (hỗ trợ Markdown & $LaTeX$)",
      notesEditPlaceholder: "Ghi ý chính (Markdown, ->, =>, $công thức$, ```plot)…",
      revealNotes: "Nhấn để hiện ý chính",
      addRow: "Thêm ý mới",
      editorHint: '<kbd>Enter</kbd> render · <kbd>Shift+Enter</kbd> xuống dòng · <kbd>Tab</kbd>/<kbd>Shift+Tab</kbd> thụt lề · <kbd>Ctrl+Tab</kbd> đổi ô',
      badgeStar: "★ Trọng tâm",
      badgeQuestion: "? Xem lại",
      badgeDone: "✓ Đã nhớ",
      remembered: "Đã nhớ",
      needReview: "Cần xem lại",
      revealAll: "Hiện tất cả",
      hideAll: "Che lại",
      revealedLabel: "Đã lật",
      itemsLabel: "ý",
      filterAll: "Tất cả",
      filterStar: "★ Trọng tâm",
      filterQuestion: "? Xem lại",
      showDimmed: "Hiện mờ dòng khác",
      hideOthers: "Ẩn hẳn dòng khác",
      emptyTitle: "Chưa có bài giảng nào",
      emptyDesc: "Tạo một bài ghi chú mới theo bố cục Cornell, có sẵn Markdown và công thức LaTeX.",
      emptyFilterStar: "Chưa có ý nào được đánh dấu Trọng tâm (★).",
      emptyFilterQuestion: "Không có ý nào đang đánh dấu Xem lại (?).",
      emptyFilterAll: "Chưa có ý nào được đánh dấu ★ hoặc ?. Gõ <code>!! </code> / <code>?? </code> hoặc nhấn biểu tượng trên từng khối.",
      emptySubjects: "Chưa có môn học nào. Nhấn biểu tượng thư mục để tạo môn đầu tiên.",
      emptySearch: "Không tìm thấy bài nào khớp",
      closeDialog: "Đóng hộp thoại",
      closePreview: "Đóng xem ảnh",
      undoBtn: "Hoàn tác",
      copyBtn: "Copy",
      copiedBtn: "Đã chép",
      starTitle: "Đánh dấu Trọng tâm (★)",
      questionTitle: "Đánh dấu Cần xem lại (?)",
      numberTitle: "Đánh số công thức / ý",
      imageTitle: "Chèn ảnh vào ý này (hoặc Ctrl+V)",
      moveUpTitle: "Đưa lên trên",
      moveDownTitle: "Đưa xuống dưới",
      deleteRowTitle: "Xóa ý này",
      rowDeleted: "Đã xóa 1 ý.",
      symbolsTitle: "Ký hiệu & LaTeX nhanh",
      sketch: "Vẽ phác",
      sketchTitle: "Vẽ phác thảo vector",
      sketchInsert: "Chèn vào bài",
      sketchSave: "Lưu thay đổi",
      sketchClear: "Xóa hết",
      sketchHint: "Kéo để vẽ · Giữ Shift để thẳng/vuông · V Chọn & di chuyển · Delete xóa hình chọn · Ctrl+Z Hoàn tác",
      editSketch: "Sửa hình vẽ",
      editBtn: "Sửa",
      cancel: "Hủy",
      tabShorthand: "Viết tắt",
      tabLatex: "Toán & LaTeX",
      tabBlocks: "Khối & Hình",
      tabShortcuts: "Phím tắt",
      groupShorthand: "Gõ tắt tự đổi (ngoài công thức)",
      groupBasicLatex: "Cơ bản & Giải tích",
      groupAdvancedMath: "Đại số tuyến tính, Xác suất & Logic",
      groupBlocks: "Khối nội dung, Đồ thị & Phác thảo",
      groupShortcuts: "Phím tắt",
      sketchSaved: "Đã lưu hình phác thảo.",
      sketchEmpty: "Bảng vẽ đang trống — hãy vẽ gì đó trước khi chèn.",
      sketchLoadError: "Tệp SVG này không có dữ liệu phác thảo để sửa.",
      openVideoAt: "Mở video tại",
      imgAltDefault: "ảnh",
      newNoteTitle: "Bài giảng mới",
      generalSubject: "Môn chung",
      importedFallbackTitle: "Bài nhập từ .md",
      mainPointFallback: "Ý chính",
      copySuffix: "(bản sao)",
      dateLabel: "Ngày học",
      summaryAriaLabel: "Tóm tắt cuối buổi",
      rowNotesAria: "Nội dung ý",
      rowRevealAria: "Hiện đáp án ý",
      addNoteInSubject: "Thêm bài trong",
      undoChange: "thay đổi",
      undoCaptureScreen: "Chụp màn hình",
      undoMarkKey: "Đánh dấu Trọng tâm",
      undoMarkReview: "Đánh dấu Xem lại",
      undoHighlight: "Đổi màu tô sáng",
      undoRemoveHighlight: "Bỏ tô sáng",
      undoEditMindmap: "Sửa trên sơ đồ",
      undoAddChild: "Thêm nhánh con",
      undoAddSibling: "Thêm ý ngang hàng",
      undoDeleteBranch: "Xóa ý trên sơ đồ",
      undoDeleteBullet: "Xóa nhánh trên sơ đồ",
      undoRemoveImage: "Xóa ảnh",
      undoEditSummary: "Sửa tóm tắt",
      undoEditCue: "Sửa từ khóa",
      undoEditNotes: "Sửa nội dung",
      undoFormatText: "Định dạng chữ",
      undoInsertSnippet: "Chèn nội dung",
      undoNewline: "Xuống dòng",
      undoIndent: "Thụt lề",
      undoOutdent: "Thụt lùi",
      undoAddRow: "Thêm ý mới",
      undoReorderRow: "Đổi thứ tự ý",
      undoDeleteRow: "Xóa ý",
      undoNumberRow: "Đánh số công thức",
      undoClearNumber: "Gỡ số hiệu",
      imgTooLargeBrowser: "Ảnh hơi lớn để lưu trong trình duyệt. Hãy mở bằng LearningNotes.exe để lưu file ảnh vào data/images/.",
      captureDesktopOnly: "Chụp trực tiếp chỉ có trên app desktop (.exe). Trên web hãy nhấn Win+Shift+S rồi Ctrl+V.",
      screenshotInserted: "Đã chèn ảnh chụp màn hình.",
      screenshotFailed: "Không chụp được màn hình.",
      imgSaving: "Đang lưu ảnh…",
      imgSavedData: "Đã lưu ảnh vào data/images/.",
      imgInserted: "Đã chèn ảnh.",
      imgSaveFailed: "Không lưu được ảnh. Hãy thử lại.",
      imgZoomAlt: "Hình minh họa phóng to",
      plotEmptyError: "Khối plot chưa có hàm số (VD: y = x^3 - 3x)",
      mathInvalidLatex: "Cú pháp LaTeX chưa hợp lệ",
      plotUnknownSymbol: "Không nhận diện ký hiệu",
      plotInvalidChar: "Ký tự không hợp lệ",
      plotExprEmpty: "Biểu thức trống",
      plotMissingOperand: "Biểu thức thiếu toán hạng",
      plotMissingParen: "Thiếu dấu đóng ngoặc \")\"",
      plotUnexpectedToken: "Không hiểu cú pháp gần",
      plotTrailingToken: "Dư ký tự",
      openLinkFallback: "Mở liên kết",
      numberSheetTitle: "Đánh số công thức / ý",
      numberPlaceholder: "Ví dụ: 1, 2.1, 3a, EQ-4",
      numberAria: "Số hiệu công thức hoặc ý",
      numberHint: "Hoặc đánh số trực tiếp bên cạnh khối công thức: <code>$$ f(x) = 0 $$ #1</code> (tự canh lề phải giống sách giáo khoa).",
      clearNumberBtn: "Gỡ số",
      saveNumberBtn: "Lưu số",
      linkSheetTitle: "Link bài học",
      linkAria: "Đường dẫn bài học",
      linkHint: "Dán link YouTube, khóa học, slide PDF… Khi gắn link YouTube, gõ mốc thời gian như <code>12:34</code> hoặc <code>1:05:20</code> trong ghi chú sẽ tự thành nút tua nhanh tới đúng đoạn đó.",
      linkError: "Hãy nhập đường dẫn web hợp lệ (bắt đầu bằng http:// hoặc https://).",
      clearLinkBtn: "Gỡ link",
      saveLinkBtn: "Lưu link",
      linkRemoved: "Đã gỡ link bài học.",
      linkSavedYouTube: "Đã gắn video YouTube (gõ 12:34 để tạo mốc tua).",
      linkSaved: "Đã lưu link bài học.",
      subjectPlaceholder: "Ví dụ: Vật lý đại cương",
      subjectNameAria: "Tên môn học",
      createSubjectBtn: "Tạo môn học",
      subjectCreatedPrefix: "Đã tạo môn",
      needMoreSubjects: "Hãy tạo thêm 1 môn học khác trước khi chuyển bài.",
      moveNoteTitle: "Chuyển bài sang môn khác",
      moveTargetAria: "Chọn môn học đích",
      moveNoteBtn: "Chuyển bài",
      movedNotePrefix: "Đã chuyển sang môn",
      deleteNoteTitle: "Xóa bài giảng?",
      deleteNoteBtn: "Xóa bài giảng",
      noteDeleted: "Đã xóa bài giảng.",
      exportedMd: "Đã xuất tệp Markdown (.md).",
      syncFolderBrowserHint: "Mở qua http://localhost trên Chrome/Edge để lưu thẳng ra thư mục.",
      syncFolderError: "Không mở được thư mục. Hãy kiểm tra quyền ghi hoặc dùng Xuất Markdown.",
      duplicatedNote: "Đã nhân đôi bài giảng.",
      backupSaved: "Đã tải bản sao lưu (.json).",
      invalidBackup: "Tệp sao lưu .json không hợp lệ.",
      copyFailed: "Không sao chép được.",
      cleanImages: "Dọn ảnh không dùng…",
      cleanImagesTitle: "Dọn ảnh không dùng",
      cleanImagesNone: "Không có ảnh thừa nào.",
      cleanImagesConfirmBtn: "Xóa ảnh thừa",
      cmdPlaceholder: "Tìm toàn bộ bài hoặc gõ > để chạy lệnh…",
      cmdSectionRecent: "Bài gần đây",
      cmdSectionNotes: "Bài giảng khớp",
      cmdSectionCommands: "Lệnh nhanh",
      cmdEmpty: "Không tìm thấy bài giảng hoặc lệnh phù hợp.",
      cmdFooterHint: "↑↓ Di chuyển · Enter Mở · Esc Đóng · > Chế độ lệnh",
      cmdNewNote: "Tạo bài giảng mới",
      cmdNewSubject: "Tạo môn học mới…",
      cmdModeWrite: "Chuyển sang Ghi bài (Write)",
      cmdModeRecall: "Chuyển sang Ôn bài (Recall)",
      cmdModeFilter: "Chuyển sang Lọc ý (Filter)",
      cmdModeMindmap: "Chuyển sang Sơ đồ tư duy (Mindmap)",
      cmdCaptureScreen: "Chụp màn hình & chèn ảnh",
      cmdSketch: "Mở bảng vẽ phác thảo (Sketch)",
      cmdSymbols: "Mở bảng Ký hiệu & LaTeX",
      cmdFindInNote: "Tìm nhanh trong bài đang mở",
      cmdToggleSidebar: "Ẩn/hiện thanh môn học",
      cmdToggleTheme: "Đổi giao diện Sáng / Tối / Tự động",
      cmdToggleLang: "Đổi ngôn ngữ (EN / VI)",
      cmdExportMd: "Xuất tệp Markdown (.md)",
      cmdPrintPdf: "In hoặc lưu PDF",
      cmdCleanImages: "Dọn ảnh không dùng…",
      cmdCheckUpdate: "Kiểm tra cập nhật…",
      watcherSynced: "Đã đồng bộ thay đổi từ ổ đĩa.",
      watcherDiskUpdated: "Có thay đổi mới từ ổ đĩa.",
      watcherReloadBtn: "Tải lại",
      shortcutsSettings: "Cài đặt phím tắt…",
      shortcutsSheetTitle: "Cài đặt phím tắt",
      shortcutsHint: "Bấm vào một phím tắt rồi nhấn tổ hợp mới. Hỗ trợ Ctrl/Alt + phím, hoặc Shift+Space / Shift+F1–F12. Nhấn Esc để hủy.",
      shortcutsRecording: "Nhấn tổ hợp phím…",
      shortcutsReset: "Khôi phục mặc định",
      shortcutsResetDone: "Đã khôi phục phím tắt mặc định.",
      shortcutsSaved: "Đã lưu phím tắt mới.",
      shortcutsConflict: "Đã hoán đổi phím tắt trùng với",
      shortcutsInvalid: "Hãy dùng Ctrl/Alt + phím, hoặc Shift+Space / Shift+F1–F12 (không cho gán chữ đơn lẻ để tránh kẹt khi gõ).",
      shortcutsDone: "Xong",
      cmdShortcuts: "Cài đặt phím tắt…",
      scPalette: "Mở Command Palette / Tìm toàn bộ",
      scPaletteCommands: "Chế độ chạy lệnh (>)",
      scFindInNote: "Tìm nhanh trong bài đang mở",
      scNewNote: "Tạo bài giảng mới",
      scToggleSidebar: "Ẩn/hiện thanh môn học",
      scModeWrite: "Chế độ Ghi bài",
      scModeRecall: "Chế độ Ôn bài",
      scModeFilter: "Chế độ Lọc ý",
      scModeMindmap: "Chế độ Sơ đồ tư duy",
      scUndo: "Hoàn tác",
      scRedo: "Làm lại",
      undoMoveNote: "Di chuyển bài giảng",
      movedNoteOrder: "Đã sắp xếp lại bài giảng.",
      wikiLinksUpdated: "Đã cập nhật liên kết wiki",
      wikiLinkMissingCreated: "Đã tạo bài liên kết mới.",
      wikiLinkTermNotFound: "Không tìm thấy Từ khóa này trong bài.",
      wikiLinkSubjectHint: "Bấm để mở môn · Ctrl+Click xem Đồ thị môn",
      wikiLinkSubjectCreated: "Đã tạo môn học liên kết mới.",
      wikiLinkEmptySubject: "Không tìm thấy môn học này.",
      wikiSuggestThisNote: "Bài này",
      wikiSuggestKeyTerm: "Từ khóa",
      wikiSuggestSectionSubjects: "Môn học",
      wikiSuggestSectionNotes: "Bài giảng",
      wikiSuggestSectionTerms: "Từ khóa",
      subjectNameDuplicate: "Đã có môn học trùng tên này.",
      subjectNameInvalid: "Tên môn không được chứa [ ] | hoặc dấu / ở đầu/cuối.",
      backlinksTitle: "Liên kết trỏ về",
      wikiSuggestEmpty: "Không có bài phù hợp",
      wikiLinkOpenHint: "Bấm để mở · Ctrl+Click mở Split View",
      mindmapTabNote: "Sơ đồ bài",
      mindmapTabGraph: "Đồ thị môn",
      vaultScopeSubject: "Môn hiện tại",
      vaultScopeAll: "Tất cả môn",
      vaultGraphEmpty: "Chưa có bài giảng để dựng đồ thị.",
      vaultGraphCtxOpen: "Mở bài giảng",
      vaultGraphCtxSplit: "Mở trong Split View",
      vaultGraphNodesCount: "bài",
      vaultGraphLinksCount: "liên kết",
      splitOpen: "Mở trong Split View",
      splitSwap: "Đổi bên",
      splitEdit: "Sửa",
      splitClose: "Đóng",
      splitSelfWarn: "Bài này đang mở sẵn ở bên trái.",
      splitNoOtherNote: "Hãy tạo thêm ít nhất 1 bài khác để dùng Split View.",
      splitPaneLabel: "Tham khảo",
      cmdSplitOpen: "Mở Split View (Khung tham khảo)",
      cmdSplitClose: "Đóng Split View",
      recallTabStats: "Thống kê",
      statsCurrentStreak: "Chuỗi hiện tại",
      statsBestStreak: "Chuỗi dài nhất",
      statsReviewsToday: "Ôn hôm nay",
      statsMastered: "Đã thuộc (≥7 ngày)",
      statsDaysUnit: "ngày",
      statsHeatmapTitle: "Hoạt động 12 tuần qua",
      statsLess: "Ít",
      statsMore: "Nhiều",
      statsForecastTitle: "Dự báo ôn tập 7 ngày tới",
      statsForecastToday: "Hôm nay",
      statsMasteryTitle: "Mức độ thành thạo theo môn",
      statsNoNotes: "Chưa có mục nào",
      statsActivityTooltip: "ôn · sửa · phiên tập trung",
      cmdStudyStats: "Mở Thống kê & Heatmap học tập",
      menuExportSubjectPdf: "Xuất sách ôn tập theo môn (PDF)…",
      menuExportAnki: "Xuất thẻ Anki (.tsv)…",
      bookCoverNotes: "bài giảng",
      bookCoverGenerated: "Xuất ngày",
      bookTocTitle: "Mục lục",
      bookEmptySubject: "Môn này chưa có bài giảng để xuất.",
      bookMissingImages: "ảnh chưa thể tải khi in.",
      ankiSheetTitle: "Xuất thẻ ghi nhớ Anki (.tsv)",
      ankiScopeLabel: "Phạm vi",
      ankiScopeNote: "Bài đang mở",
      ankiScopeSubject: "Môn hiện tại",
      ankiScopeAll: "Tất cả bài giảng",
      ankiFlaggedOnly: "Chỉ xuất ý đánh dấu (★ Trọng tâm / ? Xem lại)",
      ankiPreviewCount: "thẻ sẵn sàng",
      ankiExportBtn: "Xuất .tsv",
      ankiExportedToast: "Đã xuất thẻ Anki:",
      ankiNoCards: "Không có thẻ nào khớp phạm vi đã chọn.",
      cmdExportSubjectPdf: "Xuất sách ôn tập theo môn (PDF)…",
      cmdExportAnki: "Xuất thẻ Anki (.tsv)…",
      menuZenMode: "Chế độ Tập trung (Zen)",
      menuPomodoro: "Đồng hồ Pomodoro",
      scZenMode: "Bật/tắt chế độ Zen",
      zenExit: "Thoát Zen",
      pomoStartPause: "Bắt đầu / Tạm dừng Pomodoro",
      pomoOptions: "Tùy chọn Pomodoro",
      pomoPreset25: "25 / 5 phút",
      pomoPreset50: "50 / 10 phút",
      pomoPreset15: "15 / 3 phút",
      pomoReset: "Đặt lại đồng hồ",
      pomoMute: "Tắt chuông",
      pomoUnmute: "Bật chuông",
      pomoHide: "Ẩn đồng hồ",
      pomoFocusDone: "Hoàn thành phiên tập trung! Nghỉ giải lao ngắn nhé.",
      pomoBreakDone: "Hết giờ nghỉ! Sẵn sàng tập trung tiếp.",
      pomoPhaseFocus: "Tập trung",
      pomoPhaseBreak: "Nghỉ",
      cmdZenMode: "Bật/tắt chế độ Tập trung (Zen)",
      cmdPomodoro: "Hiện / Ẩn đồng hồ Pomodoro",
      cmdVaultGraph: "Mở Đồ thị liên kết (Vault Graph)",
    },
  };

  function getLang() {
    return ui.lang === "vi" ? "vi" : "en";
  }

  function t(key) {
    const dict = I18N[getLang()] || I18N.en;
    return dict[key] !== undefined ? dict[key] : I18N.en[key] || key;
  }

  function applyI18n() {
    const lang = getLang();
    document.documentElement.setAttribute("lang", lang);
    document.title = t("appTitle");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });
    if (typeof updateZenExitBtn === "function") updateZenExitBtn();
    if (typeof renderPomodoroDisplay === "function") renderPomodoroDisplay();

    const search = document.getElementById("search-input");
    if (search) {
      search.placeholder = t("searchPlaceholder");
      search.setAttribute("aria-label", t("searchPlaceholder"));
    }
    const findInp = document.getElementById("find-input");
    if (findInp) {
      findInp.placeholder = t("findPlaceholder");
      findInp.setAttribute("aria-label", t("findPlaceholder"));
    }
    const closeSb = document.getElementById("btn-close-sidebar");
    if (closeSb) {
      closeSb.title = t("closeSidebar");
      closeSb.setAttribute("aria-label", t("closeSidebar"));
    }
    const toggleSb = document.getElementById("btn-toggle-sidebar");
    if (toggleSb) {
      const tip = `${t("scToggleSidebar")} (${formatShortcutDisplay(getShortcut("toggleSidebar"))})`;
      toggleSb.title = tip;
      toggleSb.setAttribute("aria-label", t("scToggleSidebar"));
    }
    const newSub = document.getElementById("btn-new-subject");
    if (newSub) {
      newSub.title = t("newSubjectTitle");
      newSub.setAttribute("aria-label", t("newSubjectTitle"));
    }
    const sketchBtn = document.getElementById("btn-sketch");
    if (sketchBtn) {
      sketchBtn.title = t("sketchTitle");
      sketchBtn.setAttribute("aria-label", t("sketchTitle"));
    }
    const sketchHint = document.getElementById("sketch-hint");
    if (sketchHint) sketchHint.textContent = t("sketchHint");
    const symBtn = document.getElementById("btn-symbols");
    if (symBtn) {
      symBtn.title = t("symbolsTitle");
      symBtn.setAttribute("aria-label", t("symbolsTitle"));
    }
    const moreBtn = document.getElementById("btn-more");
    if (moreBtn) {
      moreBtn.title = t("moreOptions");
      moreBtn.setAttribute("aria-label", t("moreOptions"));
    }
    const closeSheetBtn = document.getElementById("btn-close-sheet");
    if (closeSheetBtn) closeSheetBtn.setAttribute("aria-label", t("closeDialog"));
    const closeLbBtn = document.getElementById("btn-close-lightbox");
    if (closeLbBtn) closeLbBtn.setAttribute("aria-label", t("closePreview"));
    const toastUndoBtn = document.getElementById("toast-undo");
    if (toastUndoBtn) toastUndoBtn.textContent = t("undoBtn");
    const langMenuLabel = document.getElementById("lang-menu-label");
    if (langMenuLabel) langMenuLabel.textContent = t("langName");

    document.querySelectorAll(".segmented [data-mode-btn]").forEach((btn) => {
      const m = btn.dataset.modeBtn;
      if (m === "write") btn.title = `${t("scModeWrite")} (${formatShortcutDisplay(getShortcut("modeWrite"))})`;
      else if (m === "recall") btn.title = `${t("scModeRecall")} (${formatShortcutDisplay(getShortcut("modeRecall"))})`;
      else if (m === "filter") btn.title = `${t("scModeFilter")} (${formatShortcutDisplay(getShortcut("modeFilter"))})`;
      else if (m === "mindmap") btn.title = `${t("scModeMindmap")} (${formatShortcutDisplay(getShortcut("modeMindmap"))})`;
    });

    applyTheme();
    updateHistoryButtons();
    setSaveState(folderBackend ? t("savedData") : folderHandle ? t("savedMd") : t("saved"));
  }

  function toggleLanguage() {
    ui.lang = getLang() === "en" ? "vi" : "en";
    saveUiPrefs();
    renderCache.clear();
    applyI18n();
    renderChrome();
    renderSidebar();
    renderPaper();
    syncSplitPane();
  }

  // Memoized render cache for Markdown + KaTeX + SVG plots (keeps large notes instant)
  const renderCache = new Map();
  const MAX_RENDER_CACHE = 400;

  function updateRecallStrip(note) {
    if (mode !== "recall" || recallView !== "note" || !note) return;
    const total = note.rows.length + (note.summary.trim() ? 1 : 0);
    const shown =
      note.rows.filter((r) => revealedIds.has(r.id)).length +
      (note.summary.trim() && revealedIds.has("summary") ? 1 : 0);
    const pct = total > 0 ? Math.round((shown / total) * 100) : 0;
    const strip = document.querySelector(".mode-strip");
    if (!strip) return;
    const label = strip.querySelector(".recall-progress-label");
    const fill = strip.querySelector(".progress-fill");
    if (label) label.textContent = `${t("revealedLabel")} ${shown}/${total} ${t("itemsLabel")}`;
    if (fill) fill.style.width = `${pct}%`;
  }

  // Icons use a clean inline stroke set (1.75px) matching system text weight.
  const ICONS = {
    chevron: '<svg class="icon chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>',
    plus: '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>',
    star: '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.8-5.4 2.8 1-6-4.4-4.3 6.1-.9Z"></path></svg>',
    question: '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M9.6 9.3a2.4 2.4 0 1 1 3.7 2c-.8.5-1.3 1-1.3 1.9M12 17h.01"></path></svg>',
    up: '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 15-6-6-6 6"></path></svg>',
    down: '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>',
    trash: '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"></path></svg>',
    eye: '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
    check: '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"></path></svg>',
    link: '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"></path><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"></path></svg>',
    play: '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"></polygon></svg>',
    edit: '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>',
    image: '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"></rect><circle cx="8.5" cy="9.5" r="1.5"></circle><path d="m21 15-4.5-4.5L7 20"></path></svg>',
    hash: '<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16"></path></svg>',
  };

  // ---------- Default sample data ----------
  function createId(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function createDefaultData() {
    const subId = "sub_default";
    return {
      subjects: [
        { id: subId, name: "Your Notes", collapsed: false },
      ],
      notes: [
        {
          id: "note_1",
          subjectId: subId,
          title: "Notes 1",
          date: todayISO(),
          slides: "",
          url: "",
          updatedAt: Date.now(),
          rows: [
            {
              id: "r1",
              cue: "",
              notes: "",
              starred: false,
              question: false,
            },
          ],
          summary: "",
        },
      ],
      activeNoteId: "note_1",
    };
  }

  // ---------- State ----------
  let data = loadData();
  let ui = loadUiPrefs();
  let activityLog = {};
  let bestStreak = 0;
  loadActivityState();
  let mode = "write"; // "write" | "recall" | "filter" | "mindmap"
  let filterKind = "all"; // "all" | "star" | "question"
  let hideNonMatching = true;
  let searchQuery = "";
  let revealedIds = new Set(); // row IDs + "summary"
  let rememberedIds = new Set(); // active recall grading per session
  let recallView = "due"; // "due" | "note" | "stats"
  let srsRevealed = false;
  let srsSessionDone = 0;
  let mindmapDepth = 5; // 1 = Key Terms, 2 = Bullets (-), 5 = All (+, •, ◦)
  let mindmapSubView = "mindmap"; // "mindmap" | "graph"
  let vaultGraphScope = "subject"; // "subject" | "all"
  let vaultGraphSubjectId = null; // optional explicit subject override from Ctrl+Click [[Subject/]]
  let mindmapCollapsed = new Set();
  let splitNoteId = null;
  let editingTarget = null; // { rowId, field: "cue" | "notes" } or { summary: true }
  let lastFocusedEditor = null; // { el, rowId, field, start, end }
  let folderHandle = null; // File System Access API directory handle (session)
  let folderBackend = false; // true when /api/data (LearningNotes.exe or npm start) is active
  let noteFileMap = {}; // { [noteId]: "Subject/Title--id.md" }
  let pendingSyncIds = new Set(); // dirty note IDs or "__ALL__"
  let saveTimer = null;
  let toastTimer = null;
  let undoAction = null;
  let sharedAudioCtx = null;
  const lastEditLogByNote = new Map();
  let activeWikiSuggestCleanup = null;
  let pomoState = {
    visible: false,
    phase: "focus",
    running: false,
    remainingMs: ((ui.pomodoro && ui.pomodoro.focusMin) || 25) * 60000,
    endAt: 0,
    timerId: null,
  };

  function playGentleChime(muted = false) {
    if (muted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!sharedAudioCtx) sharedAudioCtx = new AC();
      const schedule = () => {
        const now = sharedAudioCtx.currentTime;
        [
          [523.25, 0],
          [659.25, 0.16],
        ].forEach(([freq, offset]) => {
          const osc = sharedAudioCtx.createOscillator();
          const gain = sharedAudioCtx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + offset);
          gain.gain.setValueAtTime(0.0001, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.11, now + offset + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.45);
          osc.connect(gain);
          gain.connect(sharedAudioCtx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.48);
        });
      };
      if (sharedAudioCtx.state === "suspended") {
        sharedAudioCtx.resume().then(schedule).catch(() => {});
      } else {
        schedule();
      }
    } catch (_) {}
  }

  function loadActivityState() {
    const v2 = getV2();
    try {
      const raw = localStorage.getItem(ACTIVITY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          activityLog = v2 ? v2.sanitizeActivityLog(parsed.activityLog) : {};
          const bs = Number(parsed.bestStreak);
          bestStreak = Number.isFinite(bs) && bs > 0 ? Math.floor(bs) : 0;
        }
      }
    } catch (_) {}
  }

  function saveActivityState() {
    try {
      localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify({ activityLog, bestStreak }));
    } catch (_) {}
  }

  function mergeDiskActivity(diskMeta) {
    const v2 = getV2();
    if (!diskMeta || typeof diskMeta !== "object") return;
    if (v2 && diskMeta.activityLog) {
      activityLog = v2.mergeActivityLogs(activityLog, diskMeta.activityLog);
    }
    const bs = Number(diskMeta.bestStreak);
    if (Number.isFinite(bs) && bs > bestStreak) {
      bestStreak = Math.floor(bs);
    }
    saveActivityState();
  }

  function logStudyActivity(kind, delta = 1, shouldPersist = true) {
    const v2 = getV2();
    if (!v2) return;
    const today = v2.toIsoLocal(Date.now());
    activityLog = v2.recordActivity(activityLog, today, kind, delta);
    const stats = v2.computeStudyStats(data.notes, data.subjects, activityLog, Date.now(), bestStreak);
    if (stats.longestStreak > bestStreak) {
      bestStreak = stats.longestStreak;
    }
    saveActivityState();
    if (shouldPersist) {
      pendingMetaDirty = true;
      persistData(null, false);
    }
  }

  function logEditActivityThrottled(noteId) {
    if (!noteId) return;
    const now = Date.now();
    const prev = lastEditLogByNote.get(noteId) || 0;
    if (now - prev < 5 * 60 * 1000) return;
    lastEditLogByNote.set(noteId, now);
    logStudyActivity("edits", 1, false);
  }

  // ---------- App-level Undo / Redo History ----------
  const historyUndo = [];
  const historyRedo = [];
  const MAX_HISTORY = 80;
  let lastEditSnapshotKey = "";

  function snapshotData(label) {
    return { label: label || t("undoChange"), json: JSON.stringify(data) };
  }

  function recordUndo(label, dedupeKey = "") {
    if (dedupeKey && dedupeKey === lastEditSnapshotKey) return;
    lastEditSnapshotKey = dedupeKey;
    historyUndo.push(snapshotData(label));
    if (historyUndo.length > MAX_HISTORY) historyUndo.shift();
    historyRedo.length = 0;
    updateHistoryButtons();
  }

  function clearUndoDedupe() {
    lastEditSnapshotKey = "";
  }

  // ---------- Customizable Shortcuts Engine ----------
  const DEFAULT_SHORTCUTS = {
    palette: "Shift+Space",
    paletteCommands: "Ctrl+Shift+P",
    findInNote: "Ctrl+F",
    newNote: "Ctrl+Shift+N",
    toggleSidebar: "Ctrl+\\",
    zenMode: "Alt+Z",
    modeWrite: "Alt+1",
    modeRecall: "Alt+2",
    modeFilter: "Alt+3",
    modeMindmap: "Alt+4",
    undo: "Ctrl+Z",
    redo: "Ctrl+Y",
  };

  const SHORTCUT_DEFS = [
    { id: "palette", labelKey: "scPalette" },
    { id: "paletteCommands", labelKey: "scPaletteCommands" },
    { id: "findInNote", labelKey: "scFindInNote" },
    { id: "newNote", labelKey: "scNewNote" },
    { id: "toggleSidebar", labelKey: "scToggleSidebar" },
    { id: "zenMode", labelKey: "scZenMode" },
    { id: "modeWrite", labelKey: "scModeWrite" },
    { id: "modeRecall", labelKey: "scModeRecall" },
    { id: "modeFilter", labelKey: "scModeFilter" },
    { id: "modeMindmap", labelKey: "scModeMindmap" },
    { id: "undo", labelKey: "scUndo" },
    { id: "redo", labelKey: "scRedo" },
  ];

  let isRecordingShortcut = false;
  let activeShortcutRecordCleanup = null;

  function getShortcut(actionId) {
    if (ui && ui.shortcuts && typeof ui.shortcuts[actionId] === "string" && ui.shortcuts[actionId]) {
      return ui.shortcuts[actionId];
    }
    return DEFAULT_SHORTCUTS[actionId] || "";
  }

  function normalizeKeyFromEvent(e) {
    const code = String(e.code || "");
    if (code === "Space") return "Space";
    if (code === "Backslash") return "\\";
    if (code === "Slash") return "/";
    if (code === "Minus") return "-";
    if (code === "Equal") return "=";
    if (code === "BracketLeft") return "[";
    if (code === "BracketRight") return "]";
    if (code === "Period") return ".";
    if (code === "Comma") return ",";
    if (code === "Semicolon") return ";";
    if (code === "Quote") return "'";
    if (code === "Backquote") return "`";
    if (/^Key([A-Z])$/.test(code)) return code.slice(3);
    if (/^Digit([0-9])$/.test(code)) return code.slice(5);
    if (/^F([1-9]|1[0-2])$/.test(code)) return code;
    if (/^Arrow(Up|Down|Left|Right)$/.test(code)) return code;
    if (code === "Escape" || code === "Enter" || code === "Tab" || code === "Backspace" || code === "Delete") {
      return code;
    }

    const raw = String(e.key || "");
    if (!raw || raw === "Shift" || raw === "Control" || raw === "Alt" || raw === "Meta" || raw === "OS") {
      return "";
    }
    if (raw === " ") return "Space";
    if (raw.length === 1) return raw.toUpperCase();
    return raw;
  }

  function eventToShortcut(e) {
    const key = normalizeKeyFromEvent(e);
    if (!key) return "";
    const parts = [];
    if (e.ctrlKey || e.metaKey) parts.push("Ctrl");
    if (e.altKey) parts.push("Alt");
    if (e.shiftKey) parts.push("Shift");
    parts.push(key);
    return parts.join("+");
  }

  function isValidCustomShortcut(combo) {
    const str = String(combo || "").trim();
    if (!str) return false;
    const parts = str.split("+").filter(Boolean);
    if (!parts.length) return false;
    const key = parts[parts.length - 1];
    const hasCtrl = parts.includes("Ctrl");
    const hasAlt = parts.includes("Alt");
    const hasShift = parts.includes("Shift");
    if (!key || key === "Ctrl" || key === "Alt" || key === "Shift") return false;
    if (!hasCtrl && !hasAlt && /^(Escape|Enter|Tab|Backspace|Delete)$/.test(key)) return false;
    if (hasCtrl || hasAlt) return true;
    if (hasShift && (key === "Space" || /^F([1-9]|1[0-2])$/.test(key))) return true;
    return false;
  }

  function isBareShiftShortcut(combo) {
    const str = String(combo || "");
    return str.startsWith("Shift+") && !str.includes("Ctrl+") && !str.includes("Alt+");
  }

  function matchesShortcut(e, combo) {
    if (!combo) return false;
    const pressed = eventToShortcut(e);
    return Boolean(pressed) && pressed.toLowerCase() === String(combo).toLowerCase();
  }

  function formatShortcutDisplay(combo) {
    const str = String(combo || "");
    if (!str) return "";
    const isMac = /Mac/i.test(navigator.platform || "");
    return isMac ? str.replace(/\bCtrl\+/g, "⌘") : str;
  }

  function updateHistoryButtons() {
    const uBtn = document.getElementById("btn-undo");
    const rBtn = document.getElementById("btn-redo");
    const uKbd = formatShortcutDisplay(getShortcut("undo"));
    const rKbd = formatShortcutDisplay(getShortcut("redo"));
    if (uBtn) {
      uBtn.disabled = historyUndo.length === 0;
      const top = historyUndo[historyUndo.length - 1];
      const text = top ? `${t("undo")}: ${top.label} (${uKbd})` : `${t("undo")} (${uKbd})`;
      uBtn.title = text;
      uBtn.setAttribute("aria-label", text);
    }
    if (rBtn) {
      rBtn.disabled = historyRedo.length === 0;
      const top = historyRedo[historyRedo.length - 1];
      const text = top ? `${t("redo")}: ${top.label} (${rKbd})` : `${t("redo")} (${rKbd})`;
      rBtn.title = text;
      rBtn.setAttribute("aria-label", text);
    }
  }

  function performUndo() {
    if (historyUndo.length === 0) return;
    clearPendingRenameFlushes();
    const entry = historyUndo.pop();
    historyRedo.push(snapshotData(entry.label));
    try {
      data = JSON.parse(entry.json);
    } catch (_) {
      return;
    }
    editingTarget = null;
    clearUndoDedupe();
    persistData(null, true);
    renderChrome();
    renderSidebar();
    renderPaper();
    syncSplitPane();
    updateHistoryButtons();
    showToast(`${t("undonePrefix")}: ${entry.label}`);
  }

  function performRedo() {
    if (historyRedo.length === 0) return;
    clearPendingRenameFlushes();
    const entry = historyRedo.pop();
    historyUndo.push(snapshotData(entry.label));
    try {
      data = JSON.parse(entry.json);
    } catch (_) {
      return;
    }
    editingTarget = null;
    clearUndoDedupe();
    persistData(null, true);
    renderChrome();
    renderSidebar();
    renderPaper();
    syncSplitPane();
    updateHistoryButtons();
    showToast(`${t("redonePrefix")}: ${entry.label}`);
  }

  // ---------- Appearance (System / Light / Dark) ----------
  function getEffectiveTheme() {
    if (ui.theme === "dark" || ui.theme === "light") return ui.theme;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme() {
    const modeVal = ui.theme === "dark" || ui.theme === "light" ? ui.theme : "system";
    if (modeVal === "system") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", modeVal);
    }
    const isDark = getEffectiveTheme() === "dark";
    const sun = document.getElementById("theme-icon-sun");
    const moon = document.getElementById("theme-icon-moon");
    const btn = document.getElementById("btn-theme");
    const menuLabel = document.getElementById("theme-menu-label");
    if (sun && moon) {
      sun.style.display = isDark ? "block" : "none";
      moon.style.display = isDark ? "none" : "block";
    }
    if (btn) {
      const tip = isDark ? t("themeToLight") : t("themeToDark");
      btn.title = tip;
      btn.setAttribute("aria-label", tip);
    }
    if (menuLabel) {
      menuLabel.textContent = modeVal === "system" ? t("themeAuto") : modeVal === "dark" ? t("themeDark") : t("themeLight");
    }
  }

  function toggleThemeQuick() {
    ui.theme = getEffectiveTheme() === "dark" ? "light" : "dark";
    saveUiPrefs();
    applyTheme();
  }

  function cycleThemeSetting() {
    const order = ["system", "light", "dark"];
    const curr = ui.theme === "dark" || ui.theme === "light" ? ui.theme : "system";
    ui.theme = order[(order.indexOf(curr) + 1) % order.length];
    saveUiPrefs();
    applyTheme();
    const label = ui.theme === "system" ? t("themeAuto") : ui.theme === "dark" ? t("themeDark") : t("themeLight");
    showToast(`${t("appearance")}: ${label}`);
  }

  function prefersReducedMotion() {
    try {
      return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (_) {
      return false;
    }
  }

  function sanitizeStoreData(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    if (!Array.isArray(raw.subjects) || !Array.isArray(raw.notes)) return null;
    const subjects = raw.subjects
      .filter((s) => s && typeof s === "object" && !Array.isArray(s))
      .map((s) => ({
        id: typeof s.id === "string" && s.id.trim() ? s.id.trim() : createId("sub"),
        name: typeof s.name === "string" ? s.name : t("generalSubject"),
        collapsed: Boolean(s.collapsed),
      }));
    const validSubIds = new Set(subjects.map((s) => s.id));
    const notes = raw.notes
      .filter((n) => n && typeof n === "object" && !Array.isArray(n))
      .map((n) => {
        const rows = Array.isArray(n.rows)
          ? n.rows
              .filter((r) => r && typeof r === "object" && !Array.isArray(r))
              .map((r) => {
                const rowObj = {
                  id: typeof r.id === "string" && r.id.trim() ? r.id.trim() : createId("r"),
                  cue: typeof r.cue === "string" ? r.cue : "",
                  notes: typeof r.notes === "string" ? r.notes : "",
                  starred: Boolean(r.starred),
                  question: Boolean(r.question),
                  eqNumber: typeof r.eqNumber === "string" ? r.eqNumber : "",
                };
                if (r.srs && typeof r.srs === "object" && !Array.isArray(r.srs)) {
                  const due = Number(r.srs.due);
                  const ivl = Number(r.srs.ivl);
                  const ef = Number(r.srs.ef);
                  const rep = Number(r.srs.rep);
                  if (Number.isFinite(due) && Number.isFinite(ivl) && Number.isFinite(ef) && Number.isFinite(rep)) {
                    rowObj.srs = { due, ivl, ef: Math.max(1.3, ef), rep: Math.max(0, Math.floor(rep)) };
                  }
                }
                return rowObj;
              })
          : [];
        let subId = typeof n.subjectId === "string" && n.subjectId.trim() ? n.subjectId.trim() : "";
        if (!subId || (validSubIds.size > 0 && !validSubIds.has(subId))) {
          if (subjects.length === 0) {
            const fb = { id: createId("sub"), name: t("generalSubject"), collapsed: false };
            subjects.push(fb);
            validSubIds.add(fb.id);
          }
          subId = subjects[0].id;
        }
        return {
          id: typeof n.id === "string" && n.id.trim() ? n.id.trim() : createId("note"),
          subjectId: subId,
          title: typeof n.title === "string" ? n.title : t("untitled"),
          date: typeof n.date === "string" ? n.date : todayISO(),
          slides: typeof n.slides === "string" ? n.slides : "",
          url: normalizeLessonUrl(typeof n.url === "string" ? n.url : ""),
          pinned: Boolean(n.pinned),
          updatedAt: Number.isFinite(Number(n.updatedAt)) ? Number(n.updatedAt) : Date.now(),
          rows,
          summary: typeof n.summary === "string" ? n.summary : "",
        };
      });
    const noteOrder = {};
    if (raw.noteOrder && typeof raw.noteOrder === "object" && !Array.isArray(raw.noteOrder)) {
      for (const k of Object.keys(raw.noteOrder)) {
        if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
        if (Array.isArray(raw.noteOrder[k])) {
          noteOrder[k] = raw.noteOrder[k].filter((id) => typeof id === "string" && id.trim());
        }
      }
    }
    const activeNoteId =
      typeof raw.activeNoteId === "string" && notes.some((n) => n.id === raw.activeNoteId)
        ? raw.activeNoteId
        : notes[0]?.id || null;
    return { subjects, notes, noteOrder, activeNoteId };
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const clean = sanitizeStoreData(JSON.parse(raw));
        if (clean) return clean;
      }
    } catch (_) {}
    return createDefaultData();
  }

  function hasLocalStorageData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed.notes) && parsed.notes.length > 0;
    } catch (_) {
      return false;
    }
  }

  function computeNoteRelPath(note) {
    const subjectName = getSubject(note.subjectId)?.name || "Chua-phan-mon";
    const subDir = safeFilename(subjectName);
    const shortId = safeFilename(note.id).slice(-12) || "note";
    const fileStem = safeFilename(note.title || "bai-giang");
    return `${subDir}/${fileStem}--${shortId}.md`;
  }

  function getTauriInvoke() {
    return (typeof window !== "undefined" && window.__TAURI__ && window.__TAURI__.core && typeof window.__TAURI__.core.invoke === "function")
      ? window.__TAURI__.core.invoke
      : null;
  }
  let tauriMode = false;
  let pendingMetaDirty = false;
  let activeSyncPromise = null;
  const IMAGE_CACHE_MAX = 64;
  const TAURI_IMAGE_CONCURRENCY = 4;
  const tauriImageCache = new Map();
  const tauriImageInflight = new Map();
  const tauriImageQueue = [];
  let tauriImageActive = 0;

  function cacheGetImage(key) {
    if (!tauriImageCache.has(key)) return undefined;
    const val = tauriImageCache.get(key);
    tauriImageCache.delete(key);
    tauriImageCache.set(key, val);
    return val;
  }

  function cacheSetImage(key, val) {
    if (tauriImageCache.has(key)) tauriImageCache.delete(key);
    tauriImageCache.set(key, val);
    while (tauriImageCache.size > IMAGE_CACHE_MAX) {
      const oldest = tauriImageCache.keys().next().value;
      if (oldest === undefined) break;
      tauriImageCache.delete(oldest);
    }
  }

  function cacheDeleteImage(key) {
    tauriImageCache.delete(key);
  }

  function pumpTauriImageQueue() {
    while (tauriImageActive < TAURI_IMAGE_CONCURRENCY && tauriImageQueue.length > 0) {
      const task = tauriImageQueue.shift();
      tauriImageActive++;
      task()
        .catch(() => {})
        .finally(() => {
          tauriImageActive--;
          pumpTauriImageQueue();
        });
    }
  }

  function fetchTauriImage(relPath) {
    const cached = cacheGetImage(relPath);
    if (cached) return Promise.resolve(cached);
    if (tauriImageInflight.has(relPath)) return tauriImageInflight.get(relPath);
    const invoke = getTauriInvoke();
    if (!invoke) return Promise.resolve("");

    const promise = new Promise((resolve) => {
      tauriImageQueue.push(async () => {
        try {
          const dataUrl = await invoke("read_image", { relPath });
          if (dataUrl) cacheSetImage(relPath, dataUrl);
          resolve(dataUrl || "");
        } catch (err) {
          console.warn("Failed to load Tauri image:", relPath, err);
          resolve("");
        } finally {
          tauriImageInflight.delete(relPath);
        }
      });
      pumpTauriImageQueue();
    });
    tauriImageInflight.set(relPath, promise);
    return promise;
  }

  function hydrateTauriImages(container, scrollRoot = null) {
    if (!container) return;
    if (container._lnImgObserver) {
      try { container._lnImgObserver.disconnect(); } catch (_) {}
      container._lnImgObserver = null;
    }
    if (!tauriMode) return;
    const imgs = Array.from(container.querySelectorAll("img[data-tauri-img]"));
    if (!imgs.length) return;

    const loadImg = (img) => {
      const relPath = img.dataset.tauriImg;
      if (!relPath) return;
      const cached = cacheGetImage(relPath);
      if (cached) {
        img.src = cached;
        img.removeAttribute("data-tauri-img");
        return;
      }
      fetchTauriImage(relPath).then((dataUrl) => {
        if (dataUrl && img.dataset.tauriImg === relPath) {
          img.src = dataUrl;
          img.removeAttribute("data-tauri-img");
        }
      });
    };

    if (typeof IntersectionObserver !== "function") {
      imgs.forEach(loadImg);
      return;
    }

    const workspace = scrollRoot || document.getElementById("workspace") || null;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const img = entry.target;
          obs.unobserve(img);
          loadImg(img);
        });
      },
      { root: workspace, rootMargin: "300px 0px" }
    );
    container._lnImgObserver = obs;

    imgs.forEach((img) => {
      const relPath = img.dataset.tauriImg;
      if (relPath && cacheGetImage(relPath)) {
        loadImg(img);
      } else {
        obs.observe(img);
      }
    });
  }

  function runSyncQueued(syncAll) {
    if (!folderBackend) return Promise.resolve();
    const run = async () => {
      try {
        await syncDataFolder(syncAll);
        setSaveState(t("savedData"));
      } catch (err) {
        console.warn("Project data/ sync failed:", err);
        setSaveState(t("saveError"));
      }
    };
    const prev = activeSyncPromise || Promise.resolve();
    activeSyncPromise = prev.then(run, run);
    return activeSyncPromise;
  }

  async function flushPendingSaveNow() {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    flushLocalStorage();
    if (folderBackend && (pendingSyncIds.size > 0 || pendingMetaDirty)) {
      const all = pendingSyncIds.has("__ALL__");
      await runSyncQueued(all);
    } else if (activeSyncPromise) {
      await activeSyncPromise;
    }
  }

  const noteDirtyRev = new Map();
  function markNotesDirty(noteIds) {
    if (!Array.isArray(noteIds) || !noteIds.length) return;
    noteIds.forEach((id) => {
      if (!id) return;
      pendingSyncIds.add(id);
      noteDirtyRev.set(id, (noteDirtyRev.get(id) || 0) + 1);
    });
  }
  let metaDirtyRev = 0;
  let syncAllRev = 0;
  let pendingExternalCheck = false;

  async function syncDataFolder(syncAll = false) {
    if (!folderBackend) return;
    // Snapshot dirty revisions BEFORE awaiting IPC/HTTP so mid-flight edits are never wiped
    const flushedIds = new Set(pendingSyncIds);
    const flushedRevs = new Map();
    flushedIds.forEach((id) => {
      if (id !== "__ALL__") flushedRevs.set(id, noteDirtyRev.get(id) || 0);
    });
    const flushedAllRev = syncAllRev;
    const flushedMetaRev = metaDirtyRev;
    const doAll = syncAll || flushedIds.has("__ALL__");

    const files = [];
    const deletePaths = [];
    const nextFileMap = {};

    const validIds = new Set(data.notes.map((n) => n.id));
    for (const [id, oldPath] of Object.entries(noteFileMap)) {
      if (!validIds.has(id)) {
        deletePaths.push(oldPath);
      }
    }

    for (const note of data.notes) {
      const relPath = computeNoteRelPath(note);
      const prevPath = noteFileMap[note.id];
      const pathChanged = prevPath && prevPath !== relPath;
      nextFileMap[note.id] = relPath;

      if (doAll || !prevPath || pathChanged || flushedIds.has(note.id)) {
        if (pathChanged) deletePaths.push(prevPath);
        files.push({ path: relPath, content: noteToMarkdown(note) });
      }
    }

    const meta = {
      version: 1,
      subjects: data.subjects,
      activeNoteId: data.activeNoteId,
      fileMap: nextFileMap,
      noteOrder: data.noteOrder || {},
      activityLog,
      bestStreak,
    };

    const invoke = getTauriInvoke();
    if (tauriMode && invoke) {
      await invoke("save_store", { payload: { meta, files, deletePaths } });
    } else {
      const res = await fetch("/api/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meta, files, deletePaths }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    }

    noteFileMap = nextFileMap;
    flushedRevs.forEach((rev, id) => {
      if ((noteDirtyRev.get(id) || 0) === rev) {
        pendingSyncIds.delete(id);
      }
    });
    if (flushedIds.has("__ALL__") && syncAllRev === flushedAllRev) {
      pendingSyncIds.delete("__ALL__");
    }
    if (metaDirtyRev === flushedMetaRev) {
      pendingMetaDirty = false;
    }

    // If newer edits arrived during the await, flush them right after
    if (pendingSyncIds.size > 0 || pendingMetaDirty) {
      persistData(null, pendingSyncIds.has("__ALL__"));
    } else if (pendingExternalCheck) {
      pendingExternalCheck = false;
      setTimeout(() => handleExternalDataChange(), 50);
    }
  }

  function parseDiskPayload(payload) {
    const diskFiles = Array.isArray(payload?.files) ? payload.files : [];
    const diskMeta = payload?.meta && typeof payload.meta === "object" ? payload.meta : null;
    if (diskFiles.length === 0 && !(diskMeta && Array.isArray(diskMeta.subjects))) {
      return null;
    }

    const subjects = Array.isArray(diskMeta?.subjects) ? diskMeta.subjects.map((s) => ({ ...s })) : [];
    const notes = [];
    const loadedMap = {};

    for (const f of diskFiles) {
      const fallbackTitle = f.path.split("/").pop().replace(/\.md$/i, "").replace(/--[a-z0-9_-]+$/i, "");
      const parsed = parseMarkdownToNote(f.content, fallbackTitle);
      let subject = null;
      if (parsed.subjectName) {
        subject = subjects.find((s) => s.name.toLowerCase() === parsed.subjectName.toLowerCase());
        if (!subject) {
          subject = { id: createId("sub"), name: parsed.subjectName, collapsed: false };
          subjects.push(subject);
        }
      } else {
        const folderName = f.path.includes("/") ? f.path.split("/")[0] : t("generalSubject");
        subject = subjects.find((s) => safeFilename(s.name).toLowerCase() === folderName.toLowerCase());
        if (!subject) {
          subject = { id: createId("sub"), name: folderName, collapsed: false };
          subjects.push(subject);
        }
      }

      const noteId = parsed.id || createId("note");
      loadedMap[noteId] = f.path;
      notes.push({
        id: noteId,
        subjectId: subject.id,
        title: parsed.title,
        date: parsed.date,
        slides: parsed.slides,
        url: parsed.url || "",
        pinned: Boolean(parsed.pinned),
        updatedAt: parsed.updatedAt || Date.now(),
        rows: parsed.rows,
        summary: parsed.summary,
      });
    }

    notes.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    const noteOrder = diskMeta?.noteOrder && typeof diskMeta.noteOrder === "object" ? { ...diskMeta.noteOrder } : {};
    return { subjects, notes, loadedMap, diskMeta, noteOrder };
  }

  async function reloadFromDiskBackend(showNotice = true) {
    const invoke = getTauriInvoke();
    if (!tauriMode || !invoke) return false;
    try {
      const payload = await invoke("load_store");
      if (!payload || !payload.ok) return false;
      const parsedState = parseDiskPayload(payload);
      if (!parsedState) return false;
      const prevActiveId = data.activeNoteId;
      const activeId =
        prevActiveId && parsedState.notes.some((n) => n.id === prevActiveId)
          ? prevActiveId
          : parsedState.diskMeta?.activeNoteId && parsedState.notes.some((n) => n.id === parsedState.diskMeta.activeNoteId)
          ? parsedState.diskMeta.activeNoteId
          : parsedState.notes[0]?.id || null;

      saveCurrentNoteScroll();
      clearPendingRenameFlushes();
      data = { subjects: parsedState.subjects, notes: parsedState.notes, activeNoteId: activeId, noteOrder: parsedState.noteOrder };
      mergeDiskActivity(parsedState.diskMeta);
      noteFileMap = parsedState.loadedMap;
      historyUndo.length = 0;
      historyRedo.length = 0;
      updateHistoryButtons();
      editingTarget = null;
      renderCache.clear();
      flushLocalStorage();
      renderChrome();
      renderSidebar();
      renderPaper();
      syncSplitPane();
      if (data.activeNoteId) {
        requestAnimationFrame(() => restoreNoteScroll(data.activeNoteId));
      }
      setSaveState(t("savedData"));
      if (showNotice) showToast(t("watcherSynced"));
      return true;
    } catch (err) {
      console.warn("External reload failed:", err);
      return false;
    }
  }

  async function handleExternalDataChange() {
    if (saveTimer || pendingSyncIds.size > 0 || pendingMetaDirty) {
      pendingExternalCheck = true;
      return;
    }
    const activeEl = document.activeElement;
    const sheetOpen = !document.getElementById("sheet-backdrop")?.hidden;
    const isTypingInPaper =
      Boolean(editingTarget) ||
      Boolean(sketchState.open) ||
      sheetOpen ||
      Boolean(
        activeEl &&
          (activeEl.tagName === "TEXTAREA" || activeEl.tagName === "INPUT") &&
          typeof activeEl.closest === "function" &&
          activeEl.closest("#paper")
      );
    if (isTypingInPaper) {
      showToast(t("watcherDiskUpdated"), () => {
        reloadFromDiskBackend(true);
      });
      const undoBtn = document.getElementById("toast-undo");
      if (undoBtn) undoBtn.textContent = t("watcherReloadBtn");
      return;
    }
    await reloadFromDiskBackend(true);
  }

  async function initFolderBackend() {
    let payload = null;
    const invoke = getTauriInvoke();

    // 1. Prefer native Tauri v2 Rust backend (direct filesystem access, zero HTTP server)
    if (invoke) {
      try {
        payload = await invoke("load_store");
        if (payload && payload.ok) {
          tauriMode = true;
          folderBackend = true;
        }
      } catch (err) {
        console.warn("Tauri load_store failed:", err);
      }
    }

    // 2. Fallback to local HTTP /api/data (server.mjs or legacy LearningNotes.exe)
    if (!folderBackend && window.location.protocol !== "file:") {
      try {
        const res = await fetch("/api/data", { cache: "no-store" });
        if (!res.ok) return false;
        payload = await res.json();
        if (!payload || !payload.ok) return false;
        folderBackend = true;
      } catch (_) {
        folderBackend = false;
        return false;
      }
    }

    if (!folderBackend || !payload) return false;

    try {
      const parsedState = parseDiskPayload(payload);
      if (parsedState) {
        const activeId =
          parsedState.diskMeta?.activeNoteId &&
          parsedState.notes.some((n) => n.id === parsedState.diskMeta.activeNoteId)
            ? parsedState.diskMeta.activeNoteId
            : parsedState.notes[0]?.id || null;

        data = { subjects: parsedState.subjects, notes: parsedState.notes, activeNoteId: activeId, noteOrder: parsedState.noteOrder };
        mergeDiskActivity(parsedState.diskMeta);
        noteFileMap = parsedState.loadedMap;
        flushLocalStorage();
        setSaveState(t("savedData"));
        return true;
      }

      // First run with empty data/ folder: migrate localStorage notes if present, else seed defaults
      if (hasLocalStorageData()) {
        data = loadData();
      } else {
        data = createDefaultData();
      }
      await syncDataFolder(true);
      setSaveState(t("savedData"));
      return true;
    } catch (_) {
      folderBackend = false;
      return false;
    }
  }

  function loadUiPrefs() {
    let parsed = null;
    try {
      const raw = localStorage.getItem(UI_PREFS_KEY);
      if (raw) parsed = JSON.parse(raw);
    } catch (_) {}
    const out = parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : { sidebarCollapsed: false, theme: "system", lang: "en" };
    if (!out.lang) out.lang = "en";
    const ratio = Number(out.splitRatio);
    out.splitRatio = Number.isFinite(ratio) ? Math.min(0.72, Math.max(0.28, ratio)) : 0.5;
    const p = out.pomodoro && typeof out.pomodoro === "object" && !Array.isArray(out.pomodoro) ? out.pomodoro : {};
    const focusMin = [15, 25, 50].includes(Number(p.focusMin)) ? Number(p.focusMin) : 25;
    const breakMin = focusMin === 50 ? 10 : focusMin === 15 ? 3 : 5;
    out.pomodoro = { focusMin, breakMin, muted: Boolean(p.muted) };
    if (out.shortcuts && typeof out.shortcuts === "object" && !Array.isArray(out.shortcuts)) {
      out.shortcuts = { ...DEFAULT_SHORTCUTS, ...out.shortcuts };
    }
    return out;
  }

  function saveUiPrefs() {
    try {
      localStorage.setItem(UI_PREFS_KEY, JSON.stringify(ui));
    } catch (_) {}
  }

  function flushLocalStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function persistData(syncNote = null, forceAll = false) {
    if (syncNote && syncNote.id) {
      pendingSyncIds.add(syncNote.id);
      noteDirtyRev.set(syncNote.id, (noteDirtyRev.get(syncNote.id) || 0) + 1);
    }
    if (forceAll) {
      pendingSyncIds.add("__ALL__");
      syncAllRev += 1;
    }
    pendingMetaDirty = true;
    metaDirtyRev += 1;

    setSaveState(t("saving"));
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      saveTimer = null;
      flushLocalStorage();
      if (folderBackend) {
        const all = pendingSyncIds.has("__ALL__");
        await runSyncQueued(all);
        return;
      }
      if (folderHandle) {
        try {
          const idsToWrite = pendingSyncIds.has("__ALL__")
            ? data.notes.map((n) => n.id)
            : Array.from(pendingSyncIds);
          for (const nid of idsToWrite) {
            const noteObj = data.notes.find((n) => n.id === nid);
            if (noteObj) await writeNoteToFolder(folderHandle, noteObj);
          }
          pendingSyncIds.clear();
          pendingMetaDirty = false;
          setSaveState(t("savedMd"));
          return;
        } catch (err) {
          console.warn("Folder sync failed:", err);
          setSaveState(t("savedLocal"));
          return;
        }
      }
      pendingSyncIds.clear();
      pendingMetaDirty = false;
      setSaveState(folderHandle ? t("savedMd") : t("saved"));
    }, 260);
  }

  function setSaveState(text) {
    const el = document.getElementById("save-state");
    if (el) el.textContent = text;
  }

  function getActiveNote() {
    return data.notes.find((n) => n.id === data.activeNoteId) || null;
  }

  function getSubject(subjectId) {
    return data.subjects.find((s) => s.id === subjectId) || null;
  }

  // ---------- Images: Safe Resolve, Upload & Lightbox ----------
  let pendingImageTarget = null;

  let localAssetsCache = null;

  function loadLocalAssets() {
    if (localAssetsCache) return localAssetsCache;
    try {
      const raw = localStorage.getItem(LOCAL_ASSETS_KEY);
      localAssetsCache = raw ? JSON.parse(raw) : {};
      if (!localAssetsCache || typeof localAssetsCache !== "object") localAssetsCache = {};
    } catch (_) {
      localAssetsCache = {};
    }
    return localAssetsCache;
  }

  function getLocalAsset(relPath) {
    const clean = String(relPath || "").replace(/^data\//, "");
    return loadLocalAssets()[clean] || "";
  }

  function putLocalAsset(relPath, dataUrl) {
    const clean = String(relPath || "").replace(/^data\//, "");
    const map = loadLocalAssets();
    map[clean] = dataUrl;
    try {
      localStorage.setItem(LOCAL_ASSETS_KEY, JSON.stringify(map));
      return true;
    } catch (_) {
      return false;
    }
  }

  function resolveSafeImageSrc(rawSrc) {
    const src = String(rawSrc || "").trim();
    if (!src) return "";
    if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/i.test(src)) {
      return src;
    }
    if (/^https:\/\//i.test(src)) {
      return normalizeLessonUrl(src);
    }
    if (/^(?:images|data\/images)\/[a-zA-Z0-9_.\-/]+$/.test(src) && !src.includes("..")) {
      const clean = src.replace(/^data\//, "");
      if (tauriMode) {
        return cacheGetImage(clean) || `__TAURI_IMG__:${clean}`;
      }
      const localUrl = getLocalAsset(clean);
      if (localUrl) return localUrl;
      return window.location.protocol === "file:" ? `data/${clean}` : `/data/${clean}`;
    }
    return "";
  }

  function isSketchImageSrc(rawSrc) {
    const s = String(rawSrc || "").trim().toLowerCase();
    return s.startsWith("data:image/svg+xml") || /\.svg(?:\?.*)?$/.test(s);
  }

  function encodeUtf8Base64(str) {
    const bytes = new TextEncoder().encode(String(str || ""));
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function decodeUtf8Base64(b64) {
    const bin = atob(String(b64 || "").replace(/\s+/g, ""));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function svgToDataUrl(svgText) {
    return `data:image/svg+xml;base64,${encodeUtf8Base64(svgText)}`;
  }

  function dataUrlToSvg(dataUrl) {
    const idx = String(dataUrl || "").indexOf(",");
    if (idx < 0) return "";
    return decodeUtf8Base64(dataUrl.slice(idx + 1));
  }

  async function saveSketchSvg(svgText, overwritePath = null) {
    const dataUrl = svgToDataUrl(svgText);
    const invoke = getTauriInvoke();
    if (tauriMode && invoke) {
      const cleanOverwrite = overwritePath && !overwritePath.startsWith("data:")
        ? overwritePath.replace(/^data\//, "")
        : null;
      const res = await invoke("save_image", {
        name: "sketch.svg",
        dataUrl,
        overwritePath: cleanOverwrite,
      });
      if (!res || !res.ok || !res.path) throw new Error("Tauri sketch save failed");
      cacheSetImage(res.path, res.dataUrl || dataUrl);
      return res.path;
    }
    const shortPath =
      overwritePath && !overwritePath.startsWith("data:")
        ? overwritePath.replace(/^data\//, "")
        : `images/sketch-${Date.now().toString(16)}.svg`;
    if (putLocalAsset(shortPath, dataUrl)) {
      return shortPath;
    }
    return dataUrl;
  }

  async function loadSketchSvgText(rawSrc) {
    const src = String(rawSrc || "").trim();
    if (!src) return "";
    if (src.startsWith("data:image/svg+xml")) {
      return dataUrlToSvg(src);
    }
    const clean = src.replace(/^data\//, "");
    if (tauriMode) {
      const dataUrl = await fetchTauriImage(clean);
      return dataUrl ? dataUrlToSvg(dataUrl) : "";
    }
    const localUrl = getLocalAsset(clean);
    if (localUrl) return dataUrlToSvg(localUrl);
    const resolved = resolveSafeImageSrc(src);
    if (!resolved) return "";
    const resp = await fetch(resolved);
    if (!resp.ok) return "";
    return await resp.text();
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(reader.error || new Error("Read failed"));
      reader.readAsDataURL(file);
    });
  }

  async function saveImageFile(file) {
    const dataUrl = await readFileAsDataUrl(file);
    const invoke = getTauriInvoke();
    if (tauriMode && invoke) {
      const res = await invoke("save_image", { name: file.name || "pasted", dataUrl });
      if (!res || !res.ok || !res.path) throw new Error("Tauri image save failed");
      cacheSetImage(res.path, res.dataUrl || dataUrl);
      return res.path;
    }
    if (folderBackend) {
      const res = await fetch("/api/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: file.name || "pasted", dataUrl }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json.ok || !json.path) throw new Error(json.error || "Upload failed");
      return json.path; // e.g. "images/pasted-abc123.png"
    }
    if (dataUrl.length > 1500000) {
      showToast(t("imgTooLargeBrowser"));
    }
    const extMatch = dataUrl.match(/^data:image\/([a-z0-9+.-]+);/i);
    const ext = extMatch ? (extMatch[1] === "jpeg" ? "jpg" : extMatch[1] === "svg+xml" ? "svg" : extMatch[1]) : "png";
    const shortPath = `images/img-${Date.now().toString(16)}.${ext}`;
    if (putLocalAsset(shortPath, dataUrl)) {
      return shortPath;
    }
    return dataUrl;
  }

  let isCapturingScreen = false;

  async function captureScreenAndInsert(targetInfo) {
    const invoke = getTauriInvoke();
    if (!tauriMode || !invoke) {
      showToast(t("captureDesktopOnly"));
      return;
    }
    const note = getActiveNote();
    if (!note || isCapturingScreen) return;
    isCapturingScreen = true;
    try {
      const res = await invoke("capture_screen_region");
      if (!res || !res.ok || !res.path) return;
      if (res.dataUrl) cacheSetImage(res.path, res.dataUrl);
      const mdSnippet = `![screenshot](${res.path})`;

      if (targetInfo && targetInfo.textarea && document.body.contains(targetInfo.textarea)) {
        const ta = targetInfo.textarea;
        const s = targetInfo.start ?? ta.selectionStart ?? ta.value.length;
        const e = targetInfo.end ?? ta.selectionEnd ?? ta.value.length;
        const prefix = s > 0 && ta.value[s - 1] !== "\n" ? "\n" : "";
        const suffix = e < ta.value.length && ta.value[e] !== "\n" ? "\n" : "";
        const nextVal = ta.value.slice(0, s) + prefix + mdSnippet + suffix + ta.value.slice(e);
        recordUndo(t("undoCaptureScreen"));
        ta.value = nextVal;
        const nextPos = s + prefix.length + mdSnippet.length;
        ta.selectionStart = ta.selectionEnd = nextPos;
        const savedVal = typeof ta._restoreEmbeds === "function" ? ta._restoreEmbeds(nextVal) : nextVal;
        if (targetInfo.field === "summary") note.summary = savedVal;
        else if (targetInfo.row) targetInfo.row[targetInfo.field] = savedVal;
        note.updatedAt = Date.now();
        autoResize(ta);
        if (typeof ta._refreshImageStrip === "function") ta._refreshImageStrip();
        persistData(note);
        ta.focus();
      } else if (targetInfo && targetInfo.field === "summary") {
        recordUndo(t("undoCaptureScreen"));
        note.summary = (note.summary ? note.summary + "\n" : "") + mdSnippet;
        note.updatedAt = Date.now();
        persistData(note);
        renderPaper();
      } else if (targetInfo && targetInfo.rowId) {
        const r = note.rows.find((item) => item.id === targetInfo.rowId);
        if (r) {
          recordUndo(t("undoCaptureScreen"));
          const f = targetInfo.field || "notes";
          r[f] = (r[f] ? r[f] + "\n" : "") + mdSnippet;
          note.updatedAt = Date.now();
          persistData(note);
          renderPaper();
        }
      }
      showToast(t("screenshotInserted"));
    } catch (err) {
      console.warn("Screen capture failed:", err);
      showToast(t("screenshotFailed"));
    } finally {
      isCapturingScreen = false;
    }
  }

  async function insertImageIntoTarget(file, targetInfo) {
    if (!file || !file.type || !file.type.startsWith("image/")) return;
    const note = getActiveNote();
    if (!note) return;
    try {
      showToast(t("imgSaving"));
      const srcPath = await saveImageFile(file);
      const mdSnippet = `![image](${srcPath})`;

      if (targetInfo && targetInfo.textarea && document.body.contains(targetInfo.textarea)) {
        const ta = targetInfo.textarea;
        const s = ta.selectionStart ?? ta.value.length;
        const e = ta.selectionEnd ?? ta.value.length;
        const prefix = s > 0 && ta.value[s - 1] !== "\n" ? "\n" : "";
        const suffix = e < ta.value.length && ta.value[e] !== "\n" ? "\n" : "";
        const nextVal = ta.value.slice(0, s) + prefix + mdSnippet + suffix + ta.value.slice(e);
        ta.value = nextVal;
        const nextPos = s + prefix.length + mdSnippet.length;
        ta.selectionStart = ta.selectionEnd = nextPos;
        const savedVal = typeof ta._restoreEmbeds === "function" ? ta._restoreEmbeds(nextVal) : nextVal;
        if (targetInfo.field === "summary") note.summary = savedVal;
        else if (targetInfo.row) targetInfo.row[targetInfo.field] = savedVal;
        note.updatedAt = Date.now();
        autoResize(ta);
        if (typeof ta._refreshImageStrip === "function") ta._refreshImageStrip();
        persistData(note);
      } else if (targetInfo && targetInfo.field === "summary") {
        note.summary = (note.summary ? note.summary + "\n" : "") + mdSnippet;
        note.updatedAt = Date.now();
        persistData(note);
        renderPaper();
      } else if (targetInfo && targetInfo.rowId) {
        const r = note.rows.find((item) => item.id === targetInfo.rowId);
        if (r) {
          const f = targetInfo.field || "notes";
          r[f] = (r[f] ? r[f] + "\n" : "") + mdSnippet;
          note.updatedAt = Date.now();
          persistData(note);
          renderPaper();
        }
      }
      showToast(folderBackend ? t("imgSavedData") : t("imgInserted"));
    } catch (err) {
      console.warn("Image insert failed:", err);
      showToast(t("imgSaveFailed"));
    }
  }

  let lightboxRawSrc = "";
  let lastFocusedBeforeLightbox = null;

  function openLightbox(src, caption = "", rawSrc = "") {
    const lb = document.getElementById("lightbox");
    const img = document.getElementById("lightbox-img");
    const cap = document.getElementById("lightbox-caption");
    const editBtn = document.getElementById("btn-lightbox-edit");
    lastFocusedBeforeLightbox = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lightboxRawSrc = rawSrc || "";
    img.src = src;
    img.alt = caption || t("imgZoomAlt");
    if (caption) {
      cap.textContent = caption;
      cap.hidden = false;
    } else {
      cap.textContent = "";
      cap.hidden = true;
    }
    if (editBtn) {
      editBtn.hidden = !isSketchImageSrc(lightboxRawSrc);
      editBtn.textContent = t("editSketch");
    }
    lb.hidden = false;
    const closeBtn = document.getElementById("btn-close-lightbox");
    if (closeBtn) closeBtn.focus();
  }

  // ---------- Native-Feel Right-Click Context Menu ----------
  let activeContextMenu = null;
  let activeContextMenuTrigger = null;

  function closeContextMenu(restoreFocus = false) {
    if (activeContextMenu) {
      activeContextMenu.remove();
      activeContextMenu = null;
    }
    const trigger = activeContextMenuTrigger;
    activeContextMenuTrigger = null;
    if (restoreFocus && trigger && trigger.isConnected) {
      try { trigger.focus(); } catch (_) {}
    }
  }

  function showContextMenu(x, y, entries) {
    closeContextMenu();
    closeMarkColorPopover();
    if (!entries || !entries.length) return;
    activeContextMenuTrigger =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const menu = document.createElement("div");
    menu.className = "context-menu";
    menu.setAttribute("role", "menu");
    menu.addEventListener("mousedown", (e) => e.preventDefault());
    menu.addEventListener("keydown", (e) => {
      const items = Array.from(menu.querySelectorAll('[role="menuitem"]:not([disabled])'));
      if (!items.length) return;
      const curIdx = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        items[(curIdx + 1) % items.length].focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        items[(curIdx <= 0 ? items.length : curIdx) - 1].focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        items[0].focus();
      } else if (e.key === "End") {
        e.preventDefault();
        items[items.length - 1].focus();
      }
    });

    entries.forEach((entry) => {
      if (entry.sep) {
        const sep = document.createElement("div");
        sep.className = "context-menu-sep";
        sep.setAttribute("role", "separator");
        menu.appendChild(sep);
        return;
      }
      if (entry.colors) {
        const row = document.createElement("div");
        row.className = "context-menu-colors";
        const lbl = document.createElement("span");
        lbl.className = "context-menu-colors-label";
        lbl.textContent = entry.label;
        const dots = document.createElement("div");
        dots.className = "context-menu-colors-dots";
        APP_COLORS.filter((c) => c.highlight).forEach((c) => {
          const d = document.createElement("button");
          d.type = "button";
          d.className = "mark-color-dot";
          d.style.setProperty("--swatch", c.swatch || c.hex);
          const cname = getLang() === "vi" ? c.vi : c.en;
          d.title = cname;
          d.setAttribute("aria-label", cname);
          d.addEventListener("click", () => {
            closeContextMenu();
            entry.onPick(c.id);
          });
          dots.appendChild(d);
        });
        row.append(lbl, dots);
        menu.appendChild(row);
        return;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `context-menu-item${entry.danger ? " is-danger" : ""}`;
      btn.setAttribute("role", "menuitem");
      if (entry.disabled) btn.disabled = true;
      btn.innerHTML = `<span>${escapeHtml(entry.label)}</span>${entry.kbd ? `<span class="context-menu-kbd">${escapeHtml(entry.kbd)}</span>` : ""}`;
      btn.addEventListener("click", () => {
        closeContextMenu();
        if (typeof entry.action === "function") entry.action();
      });
      menu.appendChild(btn);
    });

    document.body.appendChild(menu);
    activeContextMenu = menu;

    const rect = menu.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - rect.width - 8, x));
    const top = Math.max(8, Math.min(window.innerHeight - rect.height - 8, y));
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    const firstItem = menu.querySelector('[role="menuitem"]:not([disabled])');
    if (firstItem) {
      try { firstItem.focus(); } catch (_) {}
    }
  }

  function initContextMenu() {
    document.addEventListener("pointerdown", (e) => {
      if (activeContextMenu && !activeContextMenu.contains(e.target)) {
        closeContextMenu();
      }
    }, true);
    window.addEventListener("blur", closeContextMenu);
    window.addEventListener("resize", closeContextMenu);

    document.addEventListener("contextmenu", (e) => {
      if (!document.getElementById("sketch-backdrop").hidden) return;
      const vi = getLang() === "vi";

      // 1. Inside Markdown editor textarea
      const ta = e.target.closest("textarea.cell-editor");
      if (ta && typeof ta._applyWrap === "function") {
        e.preventDefault();
        const hasSel = ta.selectionStart !== ta.selectionEnd;
        const selectedText = ta.value.slice(ta.selectionStart, ta.selectionEnd);
        showContextMenu(e.clientX, e.clientY, [
          { label: vi ? "In đậm" : "Bold", kbd: "Ctrl+B", action: () => ta._applyWrap("**", "**") },
          { label: vi ? "In nghiêng" : "Italic", kbd: "Ctrl+I", action: () => ta._applyWrap("*", "*") },
          { label: vi ? "Công thức Toán" : "Inline Math", kbd: "Ctrl+M", action: () => ta._applyWrap("$", "$") },
          {
            colors: true,
            label: vi ? "Tô sáng" : "Highlight",
            onPick: (colId) => ta._applyWrap(colId === "yellow" ? "==" : `==[${colId}]`, "=="),
          },
          { sep: true },
          {
            label: vi ? "Chụp màn hình & chèn" : "Capture Screenshot & Insert",
            action: () => {
              const ctx = ta._editorCtx;
              captureScreenAndInsert({
                textarea: ta,
                row: ctx ? ctx.row : null,
                rowId: ctx && ctx.row ? ctx.row.id : null,
                field: ctx ? ctx.field : "notes",
                start: ta.selectionStart ?? ta.value.length,
                end: ta.selectionEnd ?? ta.value.length,
              });
            },
          },
          {
            label: vi ? "Vẽ phác thảo (Sketch)" : "Insert Vector Sketch",
            action: () => {
              const ctx = ta._editorCtx;
              if (ctx) {
                lastFocusedEditor = {
                  rowId: ctx.row ? ctx.row.id : null,
                  field: ctx.field,
                  start: ta.selectionStart,
                  end: ta.selectionEnd,
                };
              }
              openSketchPad();
            },
          },
          {
            label: vi ? "Chèn đồ thị (plot)" : "Insert Function Plot",
            action: () => ta._insertSnippet("\n```plot\ny = x^3 - 3x\nx: -3..3\nmark: -1, 1\n```\n"),
          },
          { sep: true },
          {
            label: vi ? "Cắt" : "Cut",
            kbd: "Ctrl+X",
            disabled: !hasSel,
            action: () => {
              if (navigator.clipboard) navigator.clipboard.writeText(selectedText).catch(() => {});
              ta._insertSnippet("");
            },
          },
          {
            label: vi ? "Sao chép" : "Copy",
            kbd: "Ctrl+C",
            disabled: !hasSel,
            action: () => {
              if (navigator.clipboard) navigator.clipboard.writeText(selectedText).catch(() => {});
            },
          },
          {
            label: vi ? "Dán" : "Paste",
            kbd: "Ctrl+V",
            action: async () => {
              try {
                if (navigator.clipboard && navigator.clipboard.readText) {
                  const clip = await navigator.clipboard.readText();
                  if (clip) ta._insertSnippet(clip);
                }
              } catch (_) {}
            },
          },
        ]);
        return;
      }

      // 2a. Sidebar subject header
      const subHeader = e.target.closest(".subject-header[data-subject-id]");
      if (subHeader) {
        e.preventDefault();
        const targetSub = getSubject(subHeader.dataset.subjectId);
        if (!targetSub) return;
        const subNotesCount = data.notes.filter((n) => n.subjectId === targetSub.id).length;
        showContextMenu(e.clientX, e.clientY, [
          {
            label: vi ? "+ Thêm bài mới trong môn này" : "+ New Note in Subject",
            action: () => createNewNote(targetSub.id),
          },
          {
            label: targetSub.collapsed
              ? (vi ? "Mở rộng danh sách bài" : "Expand Subject")
              : (vi ? "Thu gọn danh sách bài" : "Collapse Subject"),
            action: () => {
              targetSub.collapsed = !targetSub.collapsed;
              persistData();
              renderSidebar();
            },
          },
          {
            label: vi ? "Đổi tên môn học…" : "Rename Subject…",
            action: () => openRenameSubjectSheet(targetSub.id),
          },
          {
            label: t("menuExportSubjectPdf"),
            action: () => exportSubjectStudyBook(targetSub.id),
          },
          { sep: true },
          {
            label: vi
              ? `Xóa môn học (${subNotesCount} bài)`
              : `Delete Subject (${subNotesCount})`,
            danger: true,
            action: () => deleteSubjectById(targetSub.id),
          },
        ]);
        return;
      }

      // 2b. Sidebar note item
      const noteBtn = e.target.closest(".note-nav-item[data-note-id]");
      if (noteBtn) {
        e.preventDefault();
        const targetNote = data.notes.find((n) => n.id === noteBtn.dataset.noteId);
        if (!targetNote) return;
        showContextMenu(e.clientX, e.clientY, [
          {
            label: t("splitOpen"),
            action: () => openSplitView(targetNote.id),
          },
          {
            label: targetNote.pinned
              ? (vi ? "Bỏ ghim bài" : "Unpin Note")
              : (vi ? "Ghim bài lên đầu" : "Pin Note to Top"),
            action: () => {
              targetNote.pinned = !targetNote.pinned;
              persistData(targetNote);
              renderSidebar();
            },
          },
          {
            label: vi ? "Nhân đôi bài này" : "Duplicate Note",
            action: () => {
              selectNote(targetNote.id);
              handleMenuAction("duplicate-note");
            },
          },
          {
            label: vi ? "Chuyển môn học…" : "Move to Subject…",
            action: () => {
              selectNote(targetNote.id);
              openMoveNoteSheet();
            },
          },
          { sep: true },
          {
            label: vi ? "Xóa bài giảng…" : "Delete Note…",
            danger: true,
            action: () => {
              selectNote(targetNote.id);
              openDeleteNoteSheet();
            },
          },
        ]);
        return;
      }

      // 3. Cornell row (view mode)
      const rowEl = e.target.closest(".cornell-row[data-row-id]");
      if (rowEl && mode !== "recall") {
        const note = getActiveNote();
        if (!note) return;
        const rowIdx = note.rows.findIndex((r) => r.id === rowEl.dataset.rowId);
        if (rowIdx < 0) return;
        const row = note.rows[rowIdx];
        e.preventDefault();
        showContextMenu(e.clientX, e.clientY, [
          {
            label: row.starred
              ? (vi ? "Bỏ ★ Trọng tâm" : "Unmark ★ Key")
              : (vi ? "Đánh dấu ★ Trọng tâm" : "Mark as ★ Key"),
            action: () => {
              recordUndo(t("undoMarkKey"));
              row.starred = !row.starred;
              note.updatedAt = Date.now();
              persistData(note);
              renderPaper();
              renderSidebar();
            },
          },
          {
            label: row.question
              ? (vi ? "Bỏ ? Xem lại" : "Unmark ? Review")
              : (vi ? "Đánh dấu ? Xem lại" : "Mark for ? Review"),
            action: () => {
              recordUndo(t("undoMarkReview"));
              row.question = !row.question;
              note.updatedAt = Date.now();
              persistData(note);
              renderPaper();
              renderSidebar();
            },
          },
          {
            label: vi ? "Đánh số công thức / ý…" : "Number Formula / Item…",
            action: () => openRowNumberSheet(note, row),
          },
          { sep: true },
          {
            label: vi ? "Đẩy lên trên" : "Move Up",
            kbd: "Alt+↑",
            disabled: rowIdx === 0,
            action: () => moveRow(note, rowIdx, -1),
          },
          {
            label: vi ? "Đẩy xuống dưới" : "Move Down",
            kbd: "Alt+↓",
            disabled: rowIdx === note.rows.length - 1,
            action: () => moveRow(note, rowIdx, 1),
          },
          {
            label: vi ? "Thêm ý mới bên dưới" : "Add Item Below",
            kbd: "Ctrl+Enter",
            action: () => addRow(note, rowIdx, "cue"),
          },
          { sep: true },
          {
            label: vi ? "Xóa ý này" : "Delete Item",
            danger: true,
            action: () => deleteRow(note, rowIdx),
          },
        ]);
      }
    });
  }

  function closeLightbox() {
    const lb = document.getElementById("lightbox");
    if (lb) lb.hidden = true;
    lightboxRawSrc = "";
    if (lastFocusedBeforeLightbox && document.body.contains(lastFocusedBeforeLightbox)) {
      try { lastFocusedBeforeLightbox.focus(); } catch (_) {}
    }
    lastFocusedBeforeLightbox = null;
  }

  // ---------- Shared Color Palette (Highlight + Vector Sketch) ----------
  const APP_COLORS = [
    { id: "ink", hex: "#1c1c1e", en: "Black", vi: "Đen", highlight: false },
    { id: "yellow", hex: "#f5b800", swatch: "#ffd60a", en: "Yellow", vi: "Vàng", highlight: true },
    { id: "red", hex: "#ff3b30", en: "Red", vi: "Đỏ", highlight: true },
    { id: "pink", hex: "#f48fb1", swatch: "#ff8fb8", en: "Pastel Pink", vi: "Hồng pastel", highlight: true },
    { id: "green", hex: "#34c759", en: "Green", vi: "Xanh lá", highlight: true },
    { id: "blue", hex: "#007aff", en: "Blue", vi: "Xanh dương", highlight: true },
    { id: "purple", hex: "#af52de", en: "Purple", vi: "Tím", highlight: true },
  ];
  const HIGHLIGHT_COLOR_IDS = APP_COLORS.filter((c) => c.highlight).map((c) => c.id);
  const HIGHLIGHT_RE_SRC = `==(?:\\[(${HIGHLIGHT_COLOR_IDS.join("|")})\\])?(.+?)==`;
  let activeMarkPopover = null;
  let activeMarkDismiss = null;

  function closeMarkColorPopover() {
    if (activeMarkDismiss) {
      document.removeEventListener("pointerdown", activeMarkDismiss, true);
      activeMarkDismiss = null;
    }
    if (activeMarkPopover) {
      activeMarkPopover.remove();
      activeMarkPopover = null;
    }
  }

  function applyHighlightColorChange(field, rowId, markIdx, nextColor) {
    const note = getActiveNote();
    if (!note) return;
    let source = "";
    let row = null;
    if (field === "summary") {
      source = note.summary || "";
    } else {
      row = note.rows.find((r) => r.id === rowId);
      if (!row) return;
      source = row[field] || "";
    }

    let seen = 0;
    let changed = false;
    const updated = source.replace(new RegExp(HIGHLIGHT_RE_SRC, "g"), (full, _oldCol, inner) => {
      if (seen++ !== markIdx) return full;
      changed = true;
      if (!nextColor) return inner;
      return nextColor === "yellow" ? `==${inner}==` : `==[${nextColor}]${inner}==`;
    });
    if (!changed) return;

    recordUndo(nextColor ? t("undoHighlight") : t("undoRemoveHighlight"));
    if (field === "summary") note.summary = updated;
    else row[field] = updated;
    note.updatedAt = Date.now();
    renderCache.clear();
    persistData(note);
    renderPaper();
  }

  function openMarkColorPopover(markEl, field, rowId, markIdx) {
    closeMarkColorPopover();
    const current = markEl.dataset.markColor || "yellow";
    const pop = document.createElement("div");
    pop.className = "mark-color-popover";
    pop.setAttribute("role", "toolbar");
    pop.setAttribute("aria-label", getLang() === "vi" ? "Đổi màu tô sáng" : "Highlight color");

    APP_COLORS.filter((c) => c.highlight).forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `mark-color-dot${current === c.id ? " is-active" : ""}`;
      btn.style.setProperty("--swatch", c.swatch || c.hex);
      const lbl = getLang() === "vi" ? c.vi : c.en;
      btn.title = lbl;
      btn.setAttribute("aria-label", lbl);
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeMarkColorPopover();
        applyHighlightColorChange(field, rowId, markIdx, c.id);
      });
      pop.appendChild(btn);
    });

    const rem = document.createElement("button");
    rem.type = "button";
    rem.className = "mark-color-remove";
    rem.textContent = "×";
    rem.title = getLang() === "vi" ? "Bỏ tô sáng" : "Remove highlight";
    rem.setAttribute("aria-label", rem.title);
    rem.addEventListener("click", (e) => {
      e.stopPropagation();
      closeMarkColorPopover();
      applyHighlightColorChange(field, rowId, markIdx, "");
    });
    pop.appendChild(rem);

    document.body.appendChild(pop);
    activeMarkPopover = pop;

    const rect = markEl.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - popRect.width - 8, rect.left + rect.width / 2 - popRect.width / 2));
    const top = rect.top - popRect.height - 8 > 8 ? rect.top - popRect.height - 8 : rect.bottom + 8;
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;

    setTimeout(() => {
      if (activeMarkPopover !== pop) return;
      const dismiss = (ev) => {
        if (!activeMarkPopover || activeMarkPopover.contains(ev.target)) return;
        closeMarkColorPopover();
      };
      activeMarkDismiss = dismiss;
      document.addEventListener("pointerdown", dismiss, true);
    }, 0);
  }

  // ---------- Offline Formula Plotter (Safe recursive-descent parser -> SVG) ----------
  const PLOT_FUNCS = Object.assign(Object.create(null), {
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    cot: (v) => 1 / Math.tan(v),
    sec: (v) => 1 / Math.cos(v),
    csc: (v) => 1 / Math.sin(v),
    asin: Math.asin,
    acos: Math.acos,
    atan: Math.atan,
    sinh: Math.sinh,
    cosh: Math.cosh,
    tanh: Math.tanh,
    sqrt: Math.sqrt,
    cbrt: Math.cbrt,
    abs: Math.abs,
    ln: Math.log,
    log: Math.log10 ? Math.log10 : (v) => Math.log(v) / Math.LN10,
    log2: Math.log2 ? Math.log2 : (v) => Math.log(v) / Math.LN2,
    exp: Math.exp,
    floor: Math.floor,
    ceil: Math.ceil,
    round: Math.round,
    sign: Math.sign,
  });

  function tokenizeMathExpr(raw) {
    const src = String(raw || "")
      .replace(/−|–/g, "-")
      .replace(/×|·/g, "*")
      .replace(/÷/g, "/")
      .replace(/π/g, "pi");
    const tokens = [];
    let i = 0;

    while (i < src.length) {
      const ch = src[i];
      if (/\s/.test(ch)) {
        i++;
        continue;
      }
      if (/\d/.test(ch) || (ch === "." && /\d/.test(src[i + 1] || ""))) {
        let num = "";
        while (i < src.length && /[\d.]/.test(src[i])) num += src[i++];
        tokens.push({ type: "num", value: Number(num) });
        continue;
      }
      if (/[a-zA-Z]/.test(ch)) {
        let id = "";
        while (i < src.length && /[a-zA-Z0-9]/.test(src[i])) id += src[i++];
        const low = id.toLowerCase();
        if (low === "pi") tokens.push({ type: "num", value: Math.PI });
        else if (low === "e") tokens.push({ type: "num", value: Math.E });
        else if (low === "x") tokens.push({ type: "var", value: "x" });
        else if (Object.hasOwn(PLOT_FUNCS, low)) tokens.push({ type: "fn", value: low });
        else {
          // Support compact products like "2xsin" or "xe" -> split char by char if unknown
          for (const letter of low) {
            if (letter === "x") tokens.push({ type: "var", value: "x" });
            else if (letter === "e") tokens.push({ type: "num", value: Math.E });
            else throw new Error(`${t("plotUnknownSymbol")} "${id}"`);
          }
        }
        continue;
      }
      if ("+-*/^(),".includes(ch)) {
        tokens.push({ type: "op", value: ch });
        i++;
        continue;
      }
      throw new Error(`${t("plotInvalidChar")} "${ch}"`);
    }

    // Insert implicit multiplication tokens (e.g. 3x, 2(x+1), xsin(x), (x+1)(x-1))
    const out = [];
    for (let k = 0; k < tokens.length; k++) {
      const curr = tokens[k];
      const prev = out[out.length - 1];
      if (prev) {
        const prevEndsValue =
          prev.type === "num" || prev.type === "var" || (prev.type === "op" && prev.value === ")");
        const currStartsValue =
          curr.type === "num" ||
          curr.type === "var" ||
          curr.type === "fn" ||
          (curr.type === "op" && curr.value === "(");
        if (prevEndsValue && currStartsValue) {
          out.push({ type: "op", value: "*" });
        }
      }
      out.push(curr);
    }
    return out;
  }

  function compileMathExpr(expr) {
    const tokens = tokenizeMathExpr(expr);
    if (tokens.length === 0) throw new Error(t("plotExprEmpty"));

    function parse(posStart) {
      let pos = posStart;
      const peek = () => tokens[pos];
      const consume = () => tokens[pos++];

      function parseExpr() {
        const left = parseTerm();
        return left;
      }

      function parseAddSub() {
        let node = parseMulDiv();
        while (peek() && peek().type === "op" && (peek().value === "+" || peek().value === "-")) {
          const op = consume().value;
          const right = parseMulDiv();
          const prev = node;
          node = op === "+" ? (x) => prev(x) + right(x) : (x) => prev(x) - right(x);
        }
        return node;
      }

      function parseTerm() {
        return parseAddSub();
      }

      function parseMulDiv() {
        let node = parseUnary();
        while (peek() && peek().type === "op" && (peek().value === "*" || peek().value === "/")) {
          const op = consume().value;
          const right = parseUnary();
          const prev = node;
          node = op === "*" ? (x) => prev(x) * right(x) : (x) => prev(x) / right(x);
        }
        return node;
      }

      function parseUnary() {
        if (peek() && peek().type === "op" && (peek().value === "+" || peek().value === "-")) {
          const op = consume().value;
          const operand = parseUnary();
          return op === "-" ? (x) => -operand(x) : operand;
        }
        return parsePower();
      }

      function parsePower() {
        let base = parsePrimary();
        if (peek() && peek().type === "op" && peek().value === "^") {
          consume();
          const exp = parseUnary(); // right-associative, handles 2^-3
          const prev = base;
          base = (x) => Math.pow(prev(x), exp(x));
        }
        return base;
      }

      function parsePrimary() {
        const tok = peek();
        if (!tok) throw new Error(t("plotMissingOperand"));
        if (tok.type === "num") {
          consume();
          const v = tok.value;
          return () => v;
        }
        if (tok.type === "var") {
          consume();
          return (x) => x;
        }
        if (tok.type === "fn") {
          const fnName = consume().value;
          const fn = Object.hasOwn(PLOT_FUNCS, fnName) ? PLOT_FUNCS[fnName] : null;
          if (peek() && peek().type === "op" && peek().value === "(") {
            consume();
            const arg = parseExpr();
            if (!peek() || peek().value !== ")") throw new Error(`${t("plotMissingParen")} (${fnName})`);
            consume();
            return (x) => fn(arg(x));
          }
          const arg = parseUnary();
          return (x) => fn(arg(x));
        }
        if (tok.type === "op" && tok.value === "(") {
          consume();
          const inner = parseExpr();
          if (!peek() || peek().value !== ")") throw new Error(t("plotMissingParen"));
          consume();
          return inner;
        }
        throw new Error(`${t("plotUnexpectedToken")} "${tok.value}"`);
      }

      const fn = parseExpr();
      if (pos !== tokens.length) {
        throw new Error(`${t("plotTrailingToken")} "${tokens[pos].value}"`);
      }
      return fn;
    }

    return parse(0);
  }

  function parseRangeSpec(raw, fallback) {
    const m = String(raw || "").match(/(-?\d+(?:\.\d+)?)\s*(?:\.\.|to|,)\s*(-?\d+(?:\.\d+)?)/i);
    if (!m) return fallback;
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return fallback;
    return [a, b];
  }

  function computeNiceStep(span, targetTicks = 6) {
    const raw = span / Math.max(1, targetTicks);
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / pow;
    if (norm <= 1.2) return 1 * pow;
    if (norm <= 2.5) return 2 * pow;
    if (norm <= 5.5) return 5 * pow;
    return 10 * pow;
  }

  function fmtTick(v) {
    if (Math.abs(v) < 1e-9) return "0";
    if (Math.abs(v) >= 1000 || (Math.abs(v) < 0.01 && v !== 0)) return v.toExponential(1);
    return Number(v.toFixed(2)).toString();
  }

  function renderPlotBlock(rawSpec) {
    const lines = String(rawSpec || "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));

    let title = "";
    let xRange = [-5, 5];
    let yRange = null;
    const marks = [];
    const customPoints = [];
    const exprs = [];

    for (const line of lines) {
      if (/^title\s*:/i.test(line)) {
        title = line.replace(/^title\s*:/i, "").trim();
      } else if (/^x\s*:/i.test(line)) {
        xRange = parseRangeSpec(line.replace(/^x\s*:/i, ""), xRange);
      } else if (/^y\s*:/i.test(line)) {
        yRange = parseRangeSpec(line.replace(/^y\s*:/i, ""), null);
      } else if (/^mark\s*:/i.test(line)) {
        line
          .replace(/^mark\s*:/i, "")
          .split(",")
          .forEach((p) => {
            const val = Number(p.trim());
            if (Number.isFinite(val)) marks.push(val);
          });
      } else if (/^points\s*:/i.test(line)) {
        const matches = line.matchAll(/\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)/g);
        for (const m of matches) {
          customPoints.push({ x: Number(m[1]), y: Number(m[2]) });
        }
      } else {
        const cleaned = line.replace(/^[a-zA-Z]\s*\(\s*x\s*\)\s*=\s*/i, "").replace(/^y\s*=\s*/i, "");
        exprs.push({ label: line, expr: cleaned });
      }
    }

    if (exprs.length === 0) {
      return `<div class="plot-card"><div class="math-error">${escapeHtml(t("plotEmptyError"))}</div></div>`;
    }

    const compiled = [];
    const errors = [];
    exprs.forEach((item) => {
      try {
        compiled.push({ ...item, fn: compileMathExpr(item.expr) });
      } catch (err) {
        errors.push(`${item.label}: ${err.message}`);
      }
    });

    if (compiled.length === 0) {
      return `<div class="plot-card"><div class="math-error">${escapeHtml(errors.join(" · "))}</div></div>`;
    }

    const rawXMin = Math.max(-1e9, Math.min(1e9, xRange[0]));
    const rawXMax = Math.max(-1e9, Math.min(1e9, xRange[1]));
    const [xMin, xMax] = rawXMax > rawXMin ? [rawXMin, rawXMax] : [-5, 5];
    const samples = 420;
    const allSamples = compiled.map((c) => {
      const pts = [];
      for (let k = 0; k <= samples; k++) {
        const x = xMin + ((xMax - xMin) * k) / samples;
        let y = NaN;
        try {
          y = c.fn(x);
        } catch (_) {}
        pts.push({ x, y: Number.isFinite(y) ? y : NaN });
      }
      return pts;
    });

    // Determine Y range (auto-clamp extreme spikes if user didn't specify y:)
    let yMin, yMax;
    if (yRange) {
      [yMin, yMax] = yRange;
    } else {
      const finiteYs = [];
      allSamples.forEach((pts) => pts.forEach((p) => { if (Number.isFinite(p.y)) finiteYs.push(p.y); }));
      customPoints.forEach((p) => { if (Number.isFinite(p.y)) finiteYs.push(p.y); });
      if (finiteYs.length === 0) {
        yMin = -5;
        yMax = 5;
      } else {
        finiteYs.sort((a, b) => a - b);
        const loIdx = Math.floor(finiteYs.length * 0.02);
        const hiIdx = Math.min(finiteYs.length - 1, Math.floor(finiteYs.length * 0.98));
        const rawMin = finiteYs[0];
        const rawMax = finiteYs[finiteYs.length - 1];
        const trimMin = finiteYs[loIdx];
        const trimMax = finiteYs[hiIdx];
        // Only trim if raw range blows up (> 6x trimmed range, e.g. 1/x or tan(x))
        const useTrim = trimMax > trimMin && rawMax - rawMin > (trimMax - trimMin) * 6;
        yMin = useTrim ? trimMin : rawMin;
        yMax = useTrim ? trimMax : rawMax;
        if (Math.abs(yMax - yMin) < 1e-6) {
          yMin -= 2;
          yMax += 2;
        } else {
          const pad = (yMax - yMin) * 0.12;
          yMin -= pad;
          yMax += pad;
        }
      }
    }

    const W = 600;
    const H = 300;
    const padL = 44;
    const padR = 18;
    const padT = 18;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const xSpan = xMax - xMin;
    const ySpan = yMax - yMin;

    const toPxX = (x) => padL + ((x - xMin) / xSpan) * plotW;
    const toPxY = (y) => padT + plotH - ((y - yMin) / ySpan) * plotH;

    // Grid & ticks
    const gridParts = [];
    const xStep = computeNiceStep(xSpan, 7);
    const yStep = computeNiceStep(ySpan, 5);
    const xStart = Math.ceil(xMin / xStep) * xStep;
    const yStart = Math.ceil(yMin / yStep) * yStep;
    const MAX_TICKS = 60;

    if (Number.isFinite(xStep) && xStep > 0) {
      for (let k = 0; k <= MAX_TICKS; k++) {
        const x = xStart + k * xStep;
        if (x > xMax + xStep * 1e-6) break;
        const px = toPxX(x).toFixed(1);
        gridParts.push(`<line x1="${px}" y1="${padT}" x2="${px}" y2="${padT + plotH}" class="plot-grid" />`);
        gridParts.push(`<text x="${px}" y="${H - 9}" class="plot-tick" text-anchor="middle">${fmtTick(x)}</text>`);
      }
    }
    if (Number.isFinite(yStep) && yStep > 0) {
      for (let k = 0; k <= MAX_TICKS; k++) {
        const y = yStart + k * yStep;
        if (y > yMax + yStep * 1e-6) break;
        const py = toPxY(y).toFixed(1);
        gridParts.push(`<line x1="${padL}" y1="${py}" x2="${padL + plotW}" y2="${py}" class="plot-grid" />`);
        gridParts.push(`<text x="${padL - 8}" y="${Number(py) + 4}" class="plot-tick" text-anchor="end">${fmtTick(y)}</text>`);
      }
    }

    // Axes
    const axisParts = [];
    if (yMin <= 0 && yMax >= 0) {
      const y0 = toPxY(0).toFixed(1);
      axisParts.push(`<line x1="${padL}" y1="${y0}" x2="${padL + plotW}" y2="${y0}" class="plot-axis" />`);
    }
    if (xMin <= 0 && xMax >= 0) {
      const x0 = toPxX(0).toFixed(1);
      axisParts.push(`<line x1="${x0}" y1="${padT}" x2="${x0}" y2="${padT + plotH}" class="plot-axis" />`);
    }

    // Curve paths (with discontinuity split)
    const clipId = `plot-clip-${Math.random().toString(36).slice(2, 9)}`;
    const curveParts = [];
    const seriesColors = ["var(--plot-1)", "var(--plot-2)", "var(--plot-3)", "var(--plot-4)"];

    allSamples.forEach((pts, sIdx) => {
      const color = seriesColors[sIdx % seriesColors.length];
      let d = "";
      let prevY = null;
      let penDown = false;
      for (const p of pts) {
        if (!Number.isFinite(p.y) || p.y < yMin - ySpan * 2 || p.y > yMax + ySpan * 2) {
          penDown = false;
          prevY = null;
          continue;
        }
        if (prevY !== null && Math.abs(p.y - prevY) > ySpan * 0.85) {
          penDown = false;
        }
        const px = toPxX(p.x).toFixed(2);
        const py = toPxY(p.y).toFixed(2);
        d += penDown ? ` L ${px} ${py}` : ` M ${px} ${py}`;
        penDown = true;
        prevY = p.y;
      }
      if (d) {
        curveParts.push(`<path d="${d.trim()}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />`);
      }
    });

    // Marked x points & explicit (x, y) points
    const dotParts = [];
    marks.forEach((mx) => {
      if (mx < xMin || mx > xMax) return;
      const my = compiled[0].fn(mx);
      if (!Number.isFinite(my) || my < yMin || my > yMax) return;
      const px = toPxX(mx).toFixed(1);
      const py = toPxY(my).toFixed(1);
      const label = `(${fmtTick(mx)}, ${fmtTick(my)})`;
      dotParts.push(`<circle cx="${px}" cy="${py}" r="4.5" fill="var(--bg-cell)" stroke="var(--plot-1)" stroke-width="2.2" />`);
      dotParts.push(`<text x="${Number(px) + 7}" y="${Number(py) - 7}" class="plot-point-label">${escapeHtml(label)}</text>`);
    });
    customPoints.forEach((pt) => {
      if (pt.x < xMin || pt.x > xMax || pt.y < yMin || pt.y > yMax) return;
      const px = toPxX(pt.x).toFixed(1);
      const py = toPxY(pt.y).toFixed(1);
      const label = `(${fmtTick(pt.x)}, ${fmtTick(pt.y)})`;
      dotParts.push(`<circle cx="${px}" cy="${py}" r="4.5" fill="var(--bg-cell)" stroke="var(--plot-2)" stroke-width="2.2" />`);
      dotParts.push(`<text x="${Number(px) + 7}" y="${Number(py) - 7}" class="plot-point-label">${escapeHtml(label)}</text>`);
    });

    // Legend with KaTeX rendering
    const legendHtml = compiled
      .map((c, idx) => {
        const color = seriesColors[idx % seriesColors.length];
        const texLabel = c.label
          .replace(/sqrt\(([^)]+)\)/gi, "\\sqrt{$1}")
          .replace(/pi/gi, "\\pi")
          .replace(/\b(sin|cos|tan|cot|ln|log)\b/gi, "\\$1");
        return `<span class="plot-legend-item"><span class="plot-swatch" style="background:${color}" aria-hidden="true"></span><span>${renderMath(texLabel, false)}</span></span>`;
      })
      .join("");

    return `
      <figure class="plot-card">
        ${title ? `<figcaption class="plot-title">${escapeHtml(title)}</figcaption>` : ""}
        <svg class="plot-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(title || compiled.map((c) => c.label).join(", "))}">
          <defs><clipPath id="${clipId}"><rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" /></clipPath></defs>
          ${gridParts.join("")}
          ${axisParts.join("")}
          <g clip-path="url(#${clipId})">${curveParts.join("")}${dotParts.join("")}</g>
          <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="none" class="plot-frame" />
        </svg>
        <div class="plot-legend">${legendHtml}</div>
        ${errors.length ? `<div class="math-error" style="margin-top:6px">${escapeHtml(errors.join(" · "))}</div>` : ""}
      </figure>
    `;
  }

  // ---------- HTML Escaping & Markdown + KaTeX Renderer ----------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderMath(tex, displayMode) {
    if (!window.katex) {
      return `<span class="math-error">${escapeHtml(tex)}</span>`;
    }
    try {
      return window.katex.renderToString(tex.trim(), {
        displayMode,
        throwOnError: true,
        strict: "ignore",
      });
    } catch (_) {
      return `<span class="math-error" title="${escapeHtml(t("mathInvalidLatex"))}">${escapeHtml(
        displayMode ? `$$${tex}$$` : `$${tex}$`
      )}</span>`;
    }
  }

  // ---------- Lesson URL & YouTube Timestamp Helpers ----------
  function normalizeLessonUrl(raw) {
    const trimmed = String(raw || "").trim();
    if (!trimmed) return "";
    const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    try {
      const parsed = new URL(withScheme);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
      return parsed.href;
    } catch (_) {
      return "";
    }
  }

  function getYouTubeVideoId(url) {
    const safe = normalizeLessonUrl(url);
    if (!safe) return null;
    try {
      const u = new URL(safe);
      const host = u.hostname.replace(/^(www|m|music)\./, "");
      if (host === "youtu.be") {
        const id = u.pathname.slice(1).split("/")[0];
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
      if (host === "youtube.com") {
        const v = u.searchParams.get("v");
        if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
        const m = u.pathname.match(/^\/(?:shorts|live|embed)\/([a-zA-Z0-9_-]{11})/);
        if (m) return m[1];
      }
    } catch (_) {}
    return null;
  }

  function getLessonLinkInfo(url) {
    const safe = normalizeLessonUrl(url);
    if (!safe) return null;
    const ytId = getYouTubeVideoId(safe);
    if (ytId) {
      return { href: safe, label: "YouTube", isYouTube: true, ytId };
    }
    try {
      const host = new URL(safe).hostname.replace(/^www\./, "");
      return { href: safe, label: host || t("openLinkFallback"), isYouTube: false, ytId: null };
    } catch (_) {
      return { href: safe, label: t("openLinkFallback"), isYouTube: false, ytId: null };
    }
  }

  function timestampToSeconds(ts) {
    const parts = ts.split(":").map(Number);
    if (parts.length === 2) {
      const [m, s] = parts;
      if (s >= 60) return null;
      return m * 60 + s;
    }
    if (parts.length === 3) {
      const [h, m, s] = parts;
      if (m >= 60 || s >= 60) return null;
      return h * 3600 + m * 60 + s;
    }
    return null;
  }

  function renderInline(raw, lessonUrl = "") {
    const cleanInput = String(raw || "").replace(/[\u0000-\u0002]/g, "");
    const tokens = [];
    const stash = (html) => {
      const id = `\u0000T${tokens.length}\u0000`;
      tokens.push(html);
      return id;
    };

    // 1. Stash inline code
    let text = cleanInput.replace(/`([^`\n]+)`/g, (_, code) =>
      stash(`<code>${escapeHtml(code)}</code>`)
    );

    // 2. Stash display math $$...$$ inside a line
    text = text.replace(/\$\$([^$]+?)\$\$/g, (_, tex) =>
      stash(`<div class="katex-block">${renderMath(tex, true)}</div>`)
    );

    // 3. Stash inline math $...$ (avoid matching prices like "$5 and $10" across spaces)
    text = text.replace(/(?<!\\)\$(?!\s)((?:\\.|[^$\\])+?)(?<!\s)\$/g, (_, tex) =>
      stash(renderMath(tex, false))
    );

    // 3b. Stash safe Markdown images ![alt](src) BEFORE links
    text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, rawSrc) => {
      const resolved = resolveSafeImageSrc(rawSrc);
      if (!resolved) return escapeHtml(alt || `[${t("imgAltDefault")}]`);
      const cleanAlt = (alt || "").trim();
      const lowerAlt = cleanAlt.toLowerCase();
      const showCap =
        cleanAlt &&
        lowerAlt !== "ảnh" &&
        lowerAlt !== "image" &&
        lowerAlt !== "sketch" &&
        lowerAlt !== "phác thảo";
      const editableSketch = isSketchImageSrc(rawSrc);
      const editPill = editableSketch
        ? `<button type="button" class="sketch-edit-btn" data-sketch-src="${escapeHtml(rawSrc)}" title="${escapeHtml(t("editSketch"))}">${escapeHtml(t("editBtn"))}</button>`
        : "";
      const figClass = editableSketch ? "md-figure md-figure--sketch" : "md-figure";
      if (resolved.startsWith("__TAURI_IMG__:")) {
        const rel = resolved.slice("__TAURI_IMG__:".length);
        return stash(
          `<figure class="${figClass}"><img class="md-image" src="" data-tauri-img="${escapeHtml(rel)}" data-raw-src="${escapeHtml(rawSrc)}" alt="${escapeHtml(cleanAlt || "Image")}" loading="lazy" referrerpolicy="no-referrer" data-lightbox-caption="${escapeHtml(showCap ? cleanAlt : "")}" />${editPill}${showCap ? `<figcaption class="md-figcaption">${escapeHtml(cleanAlt)}</figcaption>` : ""}</figure>`
        );
      }
      return stash(
        `<figure class="${figClass}"><img class="md-image" src="${escapeHtml(resolved)}" data-raw-src="${escapeHtml(rawSrc)}" alt="${escapeHtml(cleanAlt || "Image")}" loading="lazy" referrerpolicy="no-referrer" data-lightbox-caption="${escapeHtml(showCap ? cleanAlt : "")}" />${editPill}${showCap ? `<figcaption class="md-figcaption">${escapeHtml(cleanAlt)}</figcaption>` : ""}</figure>`
      );
    });

    // 4. Stash safe Markdown links [label](https://...)
    text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, href) => {
      const safeHref = normalizeLessonUrl(href);
      if (!safeHref) return escapeHtml(label);
      return stash(
        `<a class="md-link" href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`
      );
    });

    // 4b. Stash plain Wiki-links [[Subject/]], [[Subject/Note]], [[Subject/Note#Key Term]], [[#Key Term]], [[...|Alias]] (kept pure for renderCache; .is-missing & compact label are updated post-render)
    text = text.replace(/\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]/g, (full, rawTarget, rawAlias) => {
      const target = String(rawTarget || "").trim();
      if (!target) return escapeHtml(full);
      const alias = String(rawAlias || "").trim();
      const v2 = getV2();
      const parsed = v2 && typeof v2.parseWikiLinkTarget === "function"
        ? v2.parseWikiLinkTarget(target)
        : (() => {
            const idx = target.indexOf("#");
            if (idx === -1) return { subjectName: "", noteTitle: target, keyTerm: "", isSubjectOnly: target.endsWith("/") };
            if (idx === 0) return { subjectName: "", noteTitle: "", keyTerm: target.slice(1).trim(), isSubjectOnly: false };
            return { subjectName: "", noteTitle: target.slice(0, idx).trim(), keyTerm: target.slice(idx + 1).trim(), isSubjectOnly: false };
          })();
      const isSameAnchor = target.startsWith("#");
      const hasAnchor = target.includes("#");
      let chipLabel = alias || target;
      if (!alias) {
        if (parsed.isSubjectOnly) chipLabel = parsed.subjectName || target;
        else if (isSameAnchor) chipLabel = parsed.keyTerm || target;
        else if (parsed.noteTitle && parsed.keyTerm) chipLabel = `${parsed.noteTitle} \u203A ${parsed.keyTerm}`;
        else if (parsed.noteTitle) chipLabel = parsed.noteTitle;
      }
      const icon = parsed.isSubjectOnly ? "\u25EB" : (isSameAnchor ? "\u21B3" : "\u2197");
      const extraCls = `${hasAnchor ? " wikilink-chip--anchor" : ""}${parsed.isSubjectOnly ? " wikilink-chip--subject" : ""}`;
      const aliasAttr = alias ? ' data-wikilink-alias="1"' : "";
      return stash(
        `<button type="button" class="wikilink-chip${extraCls}" data-wikilink-target="${escapeHtml(target)}"${aliasAttr} title="${escapeHtml(t("wikiLinkOpenHint"))}">${icon} ${escapeHtml(chipLabel)}</button>`
      );
    });

    // 5. Turn YouTube timestamps (e.g. 12:34, [12:34], 1:02:15) into jump chips when linked to YouTube
    const ytId = getYouTubeVideoId(lessonUrl);
    if (ytId) {
      text = text.replace(
        /\[(\d{1,2}:\d{2}(?::\d{2})?)\]|(?<![\w:])(\d{1,2}:\d{2}(?::\d{2})?)(?![\w:])/g,
        (full, bracketed, bare) => {
          const ts = bracketed || bare;
          const seconds = timestampToSeconds(ts);
          if (seconds === null) return full;
          const href = `https://www.youtube.com/watch?v=${ytId}&t=${seconds}s`;
          return stash(
            `<a class="timestamp-chip" href="${href}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(t("openVideoAt"))} ${escapeHtml(ts)}">▶ ${escapeHtml(ts)}</a>`
          );
        }
      );
    }

    // 6. Escape remaining text
    text = escapeHtml(text);

    // 7. Simple inline Markdown formatting (supports colored highlights ==[green]text==)
    text = text
      .replace(/\\\$/g, "$")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(new RegExp(HIGHLIGHT_RE_SRC, "g"), (_, col, body) => {
        const c = col || "yellow";
        return `<mark class="md-mark" data-mark-color="${c}">${body}</mark>`;
      })
      .replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, "$1<em>$2</em>");

    // 8. Highlight shorthand markers ★ / !!, leading ? / ??, and inline equation numbers (#1, #2.1, #(1))
    text = text
      .replace(/(^|[\s>])!!(?=\s|$|<)/g, "$1★")
      .replace(/(^|[\s>])\?\?(?=\s|$|<)/g, "$1?")
      .replace(/★/g, '<span class="tag-pill tag-pill--star" aria-label="Key">★</span>')
      .replace(/(^|<strong>|<em>|<mark[^>]*>)\?(?=\s|$|<)/g, '$1<span class="tag-pill tag-pill--question" aria-label="Review">?</span>')
      .replace(/(^|[\s>(])#\(([A-Za-z0-9.\-_]{1,12})\)(?=\s|$|[.,;:)<])/g, '$1<span class="tag-pill tag-pill--num">($2)</span>')
      .replace(/(^|[\s>(])#(\d+(?:\.\d+)*[a-zA-Z]?)(?=\s|$|[.,;:)<])/g, '$1<span class="tag-pill tag-pill--num">($2)</span>');

    // 9. Restore stashed tokens
    return text.replace(/\u0000T(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
  }

  function renderRichText(source, lessonUrl = "") {
    const raw = String(source || "").replace(/[\u0000-\u0002]/g, "").replace(/\r\n/g, "\n").trim();
    if (!raw) return "";

    const cacheKey = `${getLang()}\0${lessonUrl}\0${raw}`;
    const cached = renderCache.get(cacheKey);
    if (cached !== undefined) return cached;

    const blocks = [];
    const stashBlock = (html) => {
      const id = `\u0001B${blocks.length}\u0001`;
      blocks.push(html);
      return id;
    };

    // Stash fenced code blocks & offline formula plot blocks
    let text = raw.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const l = String(lang || "").trim().toLowerCase();
      if (l === "plot" || l === "graph") {
        return stashBlock(renderPlotBlock(code));
      }
      const cleanCode = code.replace(/\n$/, "");
      const langLabel = l ? escapeHtml(l) : "code";
      return stashBlock(
        `<div class="code-block-wrap"><div class="code-block-header"><span class="code-block-lang">${langLabel}</span><button type="button" class="code-copy-btn" aria-label="${escapeHtml(t("copyBtn"))}">${escapeHtml(t("copyBtn"))}</button></div><pre><code>${escapeHtml(cleanCode)}</code></pre></div>`
      );
    });

    // Stash multi-line display math blocks $$...$$ with optional equation number BEFORE or AFTER
    // Supports: "#1\n$$...$$", "#(1)\n$$...$$", "$$...$$ #1", "$$...$$ #(1)", "$$...$$ (2.1)", or "\tag{1}"
    text = text.replace(
      /(?:^[ \t]*#(?:\(([A-Za-z0-9.\-_]{1,12})\)|(\d+(?:\.\d+)*[a-zA-Z]?))[ \t]*\n)?\$\$\s*\n?([\s\S]*?)\n?\s*\$\$(?:[ \t]*(?:#\(([A-Za-z0-9.\-_]{1,12})\)|#([A-Za-z0-9.\-_]{1,12})|\(([A-Za-z0-9.\-_]{1,12})\)))?/gm,
      (_, preParen, preNum, tex, postHashParen, postHash, postParen) => {
        const tagNum = postHashParen || postHash || postParen || preParen || preNum;
        const tagged =
          tagNum && !/\\tag\s*\{/.test(tex)
            ? `${tex.trim()} \\tag{${tagNum}}`
            : tex;
        return stashBlock(`<div class="katex-block">${renderMath(tagged, true)}</div>`);
      }
    );

    const lines = text.split("\n");
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Stashed block
      if (/^\u0001B\d+\u0001$/.test(trimmed)) {
        out.push(trimmed);
        i++;
        continue;
      }

      // Heading ###
      const hMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
      if (hMatch) {
        out.push(`<h3>${renderInline(hMatch[1], lessonUrl)}</h3>`);
        i++;
        continue;
      }

      // Blockquote >
      if (trimmed.startsWith(">")) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
          i++;
        }
        out.push(`<blockquote>${quoteLines.map((l) => renderInline(l, lessonUrl)).join("<br>")}</blockquote>`);
        continue;
      }

      // Unordered list (supports 2-level nesting via indentation)
      if (/^\s*[-*•]\s+/.test(line)) {
        const listLines = [];
        while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
          listLines.push(lines[i]);
          i++;
        }
        out.push(buildNestedList(listLines, "ul", lessonUrl));
        continue;
      }

      // Ordered list
      if (/^\s*\d+[.)]\s+/.test(line)) {
        const listLines = [];
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
          listLines.push(lines[i]);
          i++;
        }
        out.push(buildNestedList(listLines, "ol", lessonUrl));
        continue;
      }

      // Markdown Table (header row + separator row with at least 2 columns)
      if (
        line.includes("|") &&
        i + 1 < lines.length &&
        isTableSeparator(lines[i + 1])
      ) {
        const tableLines = [line, lines[i + 1]];
        i += 2;
        while (i < lines.length && lines[i].trim() !== "" && lines[i].includes("|")) {
          tableLines.push(lines[i]);
          i++;
        }
        out.push(buildMarkdownTable(tableLines, lessonUrl));
        continue;
      }

      // Paragraph
      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !/^\u0001B\d+\u0001$/.test(lines[i].trim()) &&
        !/^#{1,4}\s+/.test(lines[i].trim()) &&
        !lines[i].trim().startsWith(">") &&
        !/^\s*[-*•]\s+/.test(lines[i]) &&
        !/^\s*\d+[.)]\s+/.test(lines[i]) &&
        !(lines[i].includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
      ) {
        pLines.push(lines[i].trim());
        i++;
      }
      out.push(`<p>${pLines.map((l) => renderInline(l, lessonUrl)).join("<br>")}</p>`);
    }

    const rendered = out
      .map((entry) => {
        const m = entry.match(/^\u0001B(\d+)\u0001$/);
        return m ? blocks[Number(m[1])] : entry;
      })
      .join("\n");

    if (renderCache.size >= MAX_RENDER_CACHE) {
      renderCache.delete(renderCache.keys().next().value);
    }
    renderCache.set(cacheKey, rendered);
    return rendered;
  }

  function buildNestedList(listLines, tag, lessonUrl = "") {
    if (!listLines.length) return "";
    const parsed = listLines.map((line) => {
      const lead = line.match(/^\s*/)[0].replace(/\t/g, "  ").length;
      const content = line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").trim();
      return { lead, content };
    });

    const baseLead = Math.min(...parsed.map((p) => p.lead));
    const levels = parsed.map((p) => Math.max(0, Math.floor((p.lead - baseLead) / 2)));

    let html = `<${tag}>`;
    let depth = 0;

    for (let idx = 0; idx < parsed.length; idx++) {
      const lvl = levels[idx];
      if (idx === 0) {
        html += `<li>${renderInline(parsed[idx].content, lessonUrl)}`;
      } else if (lvl > depth) {
        while (depth < lvl) {
          html += `<${tag}>`;
          depth++;
        }
        html += `<li>${renderInline(parsed[idx].content, lessonUrl)}`;
      } else if (lvl < depth) {
        while (depth > lvl) {
          html += `</li></${tag}>`;
          depth--;
        }
        html += `</li><li>${renderInline(parsed[idx].content, lessonUrl)}`;
      } else {
        html += `</li><li>${renderInline(parsed[idx].content, lessonUrl)}`;
      }
    }

    while (depth > 0) {
      html += `</li></${tag}>`;
      depth--;
    }
    html += `</li></${tag}>`;
    return html;
  }

  function isTableSeparator(line) {
    const trimmed = String(line || "").trim();
    if (!trimmed.includes("|")) return false;
    return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(trimmed);
  }

  function splitTableRow(line) {
    let s = String(line || "").trim();
    if (s.startsWith("|")) s = s.slice(1);
    if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1);

    const cells = [];
    let current = "";
    let inCode = false;
    let inMath = false;
    let inWikiLink = false;

    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === "\\" && i + 1 < s.length) {
        if (s[i + 1] === "|" && !inMath && !inCode && !inWikiLink) {
          current += "|";
          i++;
          continue;
        }
        current += ch + s[i + 1];
        i++;
        continue;
      }
      if (!inMath && !inCode && ch === "[" && s[i + 1] === "[") {
        inWikiLink = true;
        current += "[[";
        i++;
        continue;
      }
      if (inWikiLink && ch === "]" && s[i + 1] === "]") {
        inWikiLink = false;
        current += "]]";
        i++;
        continue;
      }
      if (!inMath && !inWikiLink && ch === "`") {
        inCode = !inCode;
        current += ch;
        continue;
      }
      if (!inCode && !inWikiLink && ch === "$") {
        inMath = !inMath;
        current += ch;
        continue;
      }
      if (!inCode && !inMath && !inWikiLink && ch === "|") {
        cells.push(current.trim());
        current = "";
        continue;
      }
      current += ch;
    }
    cells.push(current.trim());
    return cells;
  }

  function buildMarkdownTable(tableLines, lessonUrl = "") {
    const headers = splitTableRow(tableLines[0]);
    const sepCells = splitTableRow(tableLines[1]);
    const aligns = headers.map((_, idx) => {
      const spec = (sepCells[idx] || "").trim();
      const left = spec.startsWith(":");
      const right = spec.endsWith(":");
      if (left && right) return "center";
      if (right) return "right";
      return "left";
    });

    const thead =
      "<thead><tr>" +
      headers
        .map((h, idx) => `<th style="text-align:${aligns[idx]}">${renderInline(h, lessonUrl)}</th>`)
        .join("") +
      "</tr></thead>";

    const bodyRows = tableLines.slice(2).map((rowLine) => {
      const cells = splitTableRow(rowLine);
      return (
        "<tr>" +
        headers
          .map((_, idx) => {
            const val = cells[idx] !== undefined ? cells[idx] : "";
            return `<td style="text-align:${aligns[idx]}">${renderInline(val, lessonUrl)}</td>`;
          })
          .join("") +
        "</tr>"
      );
    });

    return `<div class="md-table-wrap"><table class="md-table">${thead}<tbody>${bodyRows.join("")}</tbody></table></div>`;
  }

  // ---------- Smart Shorthand Replacement ----------
  function isInsideMathOrCode(textBeforeCursor) {
    let inBacktick = false;
    let inFence = false;
    let inDollar = false;
    let inDoubleDollar = false;

    for (let i = 0; i < textBeforeCursor.length; i++) {
      if (textBeforeCursor[i] === "\\" && i + 1 < textBeforeCursor.length) {
        i++;
        continue;
      }
      if (!inDollar && !inDoubleDollar && textBeforeCursor.slice(i, i + 3) === "```") {
        inFence = !inFence;
        i += 2;
        continue;
      }
      if (inFence) continue;
      if (!inDollar && !inDoubleDollar && textBeforeCursor[i] === "`") {
        inBacktick = !inBacktick;
        continue;
      }
      if (inBacktick) continue;
      if (textBeforeCursor.slice(i, i + 2) === "$$") {
        inDoubleDollar = !inDoubleDollar;
        i++;
        continue;
      }
      if (!inDoubleDollar && textBeforeCursor[i] === "$") {
        inDollar = !inDollar;
      }
    }
    return inBacktick || inFence || inDollar || inDoubleDollar;
  }

  const SHORTHAND_RULES = [
    { match: "<->", replace: "↔" },
    { match: "->", replace: "→" },
    { match: "=>", replace: "⇒" },
    { match: "!=", replace: "≠" },
    { match: "<=", replace: "≤" },
    { match: ">=", replace: "≥" },
    { match: "~=", replace: "≈" },
    { match: "+-", replace: "±" },
  ];

  function applyShorthandOnInput(textarea, rowObj) {
    const pos = textarea.selectionStart;
    if (pos !== textarea.selectionEnd) return;
    const before = textarea.value.slice(0, pos);
    const after = textarea.value.slice(pos);

    if (isInsideMathOrCode(before)) return;

    // Auto tag shortcuts when followed by space: "!! " -> "★ ", "?? " -> "? "
    // Matches start of line, whitespace, list markers, bold/italic/highlight markers (**!! , ==!! , etc.)
    if (/(^|[\s\-•*=>(\[])!!\s$/.test(before)) {
      const updated = before.replace(/!!\s$/, "★ ");
      textarea.value = updated + after;
      textarea.selectionStart = textarea.selectionEnd = updated.length;
      if (rowObj && !rowObj.starred) {
        rowObj.starred = true;
        updateRowBadgesInDom(rowObj);
      }
      return;
    }
    if (/(^|[\s\-•*=>(\[])\?\?\s$/.test(before)) {
      const updated = before.replace(/\?\?\s$/, "? ");
      textarea.value = updated + after;
      textarea.selectionStart = textarea.selectionEnd = updated.length;
      if (rowObj && !rowObj.question) {
        rowObj.question = true;
        updateRowBadgesInDom(rowObj);
      }
      return;
    }

    for (const rule of SHORTHAND_RULES) {
      if (before.endsWith(rule.match)) {
        const updated = before.slice(0, -rule.match.length) + rule.replace;
        textarea.value = updated + after;
        textarea.selectionStart = textarea.selectionEnd = updated.length;
        return;
      }
    }
  }

  function autoResize(el) {
    el.style.height = "auto";
    el.style.height = `${Math.max(44, el.scrollHeight)}px`;
  }

  function escapeYamlStr(val) {
    return String(val || "")
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"')
      .replace(/\r/g, "\\r")
      .replace(/\n/g, "\\n");
  }

  function unescapeYamlStr(val) {
    return String(val || "").replace(/\\([\\"rn])/g, (_, ch) => {
      if (ch === "n") return "\n";
      if (ch === "r") return "\r";
      return ch;
    });
  }

  function encodeAttrVal(val) {
    return String(val || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/-->/g, "--&gt;");
  }

  function decodeAttrVal(val) {
    return String(val || "")
      .replace(/\\"/g, '"')
      .replace(/--&gt;/g, "-->")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, "&");
  }

  // ---------- Markdown Export / Import ----------
  function noteToMarkdown(note) {
    const subject = getSubject(note.subjectId)?.name || t("noSubject");
    const lines = [
      "---",
      `id: "${escapeYamlStr(note.id || createId("note"))}"`,
      `title: "${escapeYamlStr(note.title || t("untitled"))}"`,
      `subject: "${escapeYamlStr(subject)}"`,
      `date: "${escapeYamlStr(note.date || todayISO())}"`,
      `slides: "${escapeYamlStr(note.slides || "")}"`,
      `url: "${escapeYamlStr(note.url || "")}"`,
      ...(note.pinned ? ["pinned: true"] : []),
      `updatedAt: ${Number(note.updatedAt || Date.now())}`,
      "---",
      "",
      `# ${note.title || t("untitled")}`,
      "",
    ];

    note.rows.forEach((row) => {
      const numAttr = row.eqNumber ? ` num="${encodeAttrVal(row.eqNumber)}"` : "";
      const srsAttr = serializeSrsAttr(row.srs);
      lines.push(
        `<!-- cornell:row star=${Boolean(row.starred)} question=${Boolean(row.question)}${numAttr}${srsAttr} -->`
      );
      lines.push("### Từ khóa");
      lines.push(row.cue || "");
      lines.push("");
      lines.push("### Nội dung");
      lines.push(row.notes || "");
      lines.push("<!-- /cornell:row -->");
      lines.push("");
    });

    lines.push("<!-- cornell:summary -->");
    lines.push("## Tóm tắt");
    lines.push(note.summary || "");
    lines.push("<!-- /cornell:summary -->");
    lines.push("");

    return lines.join("\n");
  }

  function parseMarkdownToNote(text, fallbackTitle = t("importedFallbackTitle")) {
    const content = text.replace(/\r\n/g, "\n");
    let id = "";
    let title = fallbackTitle;
    let subjectName = "";
    let date = todayISO();
    let slides = "";
    let url = "";
    let pinned = false;
    let updatedAt = Date.now();
    let body = content;

    const fmMatch = content.match(/^---\n([\s\S]*?)\n---\n?/);
    if (fmMatch) {
      body = content.slice(fmMatch[0].length);
      const fm = fmMatch[1];
      const pick = (key) => {
        const quoted = fm.match(new RegExp(`^${key}:\\s*"((?:\\\\.|[^"\\\\])*)"\\s*$`, "m"));
        if (quoted) return unescapeYamlStr(quoted[1]);
        const plain = fm.match(new RegExp(`^${key}:\\s*(.*?)\\s*$`, "m"));
        return plain ? plain[1] : "";
      };
      id = pick("id") || "";
      title = pick("title") || title;
      subjectName = pick("subject") || "";
      date = pick("date") || date;
      slides = pick("slides") || "";
      url = normalizeLessonUrl(pick("url"));
      pinned = pick("pinned").toLowerCase() === "true";
      const rawTs = Number(pick("updatedAt"));
      if (Number.isFinite(rawTs) && rawTs > 0) updatedAt = rawTs;
    }

    const h1 = body.match(/^#\s+(.+)$/m);
    if (h1 && !fmMatch) title = h1[1].trim();

    const rows = [];
    const rowRegex =
      /<!--\s*cornell:row\s+star=(true|false)\s+question=(true|false)(?:\s+num="([^"]*)")?(?:\s+srs="([^"]*)")?\s*-->\s*([\s\S]*?)\s*<!--\s*\/cornell:row\s*-->/g;
    let match;
    while ((match = rowRegex.exec(body)) !== null) {
      const starred = match[1] === "true";
      const question = match[2] === "true";
      const eqNumber = decodeAttrVal(match[3] || "").trim();
      const srs = parseSrsAttr(match[4] || "");
      const inner = match[5];
      const splitMatch =
        /\n\n###\s+(?:Nội dung|Notes)[ \t]*(?:\n|$)/.exec(inner) ||
        /^###\s+(?:Nội dung|Notes)[ \t]*(?:\n|$)/m.exec(inner);
      const cueRaw = splitMatch ? inner.slice(0, splitMatch.index) : inner;
      const cuePart = cueRaw.replace(/^###\s+(?:Từ khóa|Key Terms)\s*$/m, "").trim();
      const notesPart = splitMatch
        ? inner.slice(splitMatch.index + splitMatch[0].length).trim()
        : "";
      const rowObj = { id: createId("r"), cue: cuePart, notes: notesPart, starred, question, eqNumber };
      if (srs) rowObj.srs = srs;
      rows.push(rowObj);
    }

    let summary = "";
    const sumMatch = body.match(
      /<!--\s*cornell:summary\s*-->\s*([\s\S]*?)\s*<!--\s*\/cornell:summary\s*-->/
    );
    if (sumMatch) {
      summary = sumMatch[1].replace(/^##\s+(?:Tóm tắt|Summary)\s*$/m, "").trim();
    }

    // Fallback for plain Markdown files without Cornell markers
    if (rows.length === 0) {
      const stripped = body.replace(/^#\s+.+\n?/m, "").trim();
      const sections = stripped.split(/\n(?=##\s+)/);
      sections.forEach((sec) => {
        const s = sec.trim();
        if (!s) return;
        const m = s.match(/^##\s+(.+)\n?([\s\S]*)$/);
        if (m) {
          rows.push({
            id: createId("r"),
            cue: m[1].trim(),
            notes: (m[2] || "").trim(),
            starred: m[2].includes("★"),
            question: m[2].trim().startsWith("?"),
          });
        } else {
          rows.push({
            id: createId("r"),
            cue: t("mainPointFallback"),
            notes: s,
            starred: s.includes("★"),
            question: false,
          });
        }
      });
    }

    if (rows.length === 0) {
      rows.push({ id: createId("r"), cue: "", notes: "", starred: false, question: false });
    }

    return { id, title, subjectName, date, slides, url, pinned, updatedAt, rows, summary };
  }

  function safeFilename(name) {
    let s = String(name || "ghi-chu")
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1f]/g, "")
      .replace(/\s+/g, "-")
      .replace(/^[.\s-]+|[.\s]+$/g, "")
      .slice(0, 72);
    if (!s || s === "." || s === "..") return "ghi-chu";
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(s)) {
      s = `_${s}`;
    }
    return s;
  }

  async function writeNoteToFolder(dirHandle, note) {
    const subjectName = getSubject(note.subjectId)?.name || "Chua-phan-mon";
    const subDir = await dirHandle.getDirectoryHandle(safeFilename(subjectName), {
      create: true,
    });
    const fileName = `${note.date || todayISO()}-${safeFilename(note.title)}.md`;
    const fileHandle = await subDir.getFileHandle(fileName, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(noteToMarkdown(note));
    await writable.close();
  }

  // ---------- Toast ----------
  function showToast(text, undoFn = null) {
    const toast = document.getElementById("toast");
    const toastText = document.getElementById("toast-text");
    const undoBtn = document.getElementById("toast-undo");

    toastText.textContent = text;
    undoAction = undoFn;
    undoBtn.textContent = t("undoBtn");
    undoBtn.hidden = !undoFn;
    toast.hidden = false;

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
      undoAction = null;
    }, undoFn ? 5500 : 2800);
  }

  // ---------- Modal Sheet (with Focus Trap & Focus Restore) ----------
  let lastFocusedBeforeSheet = null;
  let activeSheetOnClose = null;

  function openSheet(title, buildBodyFn, onClose = null) {
    const backdrop = document.getElementById("sheet-backdrop");
    const titleEl = document.getElementById("sheet-title");
    const bodyEl = document.getElementById("sheet-body");

    lastFocusedBeforeSheet = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    activeSheetOnClose = typeof onClose === "function" ? onClose : null;
    titleEl.textContent = title;
    bodyEl.innerHTML = "";
    buildBodyFn(bodyEl, closeSheet);
    backdrop.hidden = false;

    const focusTarget = bodyEl.querySelector("input, select, textarea, button:not([disabled])");
    if (focusTarget) focusTarget.focus();
  }

  function closeSheet() {
    if (typeof activeShortcutRecordCleanup === "function") {
      activeShortcutRecordCleanup();
      activeShortcutRecordCleanup = null;
    }
    if (typeof activeSheetOnClose === "function") {
      const fn = activeSheetOnClose;
      activeSheetOnClose = null;
      try { fn(); } catch (_) {}
    }
    isRecordingShortcut = false;
    const backdrop = document.getElementById("sheet-backdrop");
    if (backdrop) backdrop.hidden = true;
    if (lastFocusedBeforeSheet && document.body.contains(lastFocusedBeforeSheet)) {
      try { lastFocusedBeforeSheet.focus(); } catch (_) {}
    }
    lastFocusedBeforeSheet = null;
  }

  // ---------- Sidebar Note Ordering & Drag-and-Drop ----------
  let suppressNextNoteClick = false;

  function sortSubjectNotes(notesArr, subjectId, noteOrderMap = null) {
    const orderArr = Array.isArray(noteOrderMap?.[subjectId]) ? noteOrderMap[subjectId] : [];
    const idxMap = new Map();
    orderArr.forEach((id, i) => {
      if (!idxMap.has(id)) idxMap.set(id, i);
    });
    return notesArr
      .filter((n) => n.subjectId === subjectId)
      .sort((a, b) => {
        const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
        if (pinDiff !== 0) return pinDiff;
        const aHas = idxMap.has(a.id);
        const bHas = idxMap.has(b.id);
        if (aHas && bHas) return idxMap.get(a.id) - idxMap.get(b.id);
        if (aHas !== bHas) return aHas ? 1 : -1;
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      });
  }

  function prependNoteToOrder(subjectId, noteId) {
    if (!data.noteOrder || typeof data.noteOrder !== "object") return;
    if (!Array.isArray(data.noteOrder[subjectId])) return;
    data.noteOrder[subjectId] = [noteId, ...data.noteOrder[subjectId].filter((id) => id !== noteId)];
  }

  let flushPendingSidebarDrop = null;

  function reorderNoteInData(draggedId, targetSubjectId, targetNoteId = null, position = "after", preservePin = false) {
    const draggedNote = data.notes.find((n) => n.id === draggedId);
    const targetSub = getSubject(targetSubjectId);
    if (!draggedNote || !targetSub) return false;
    if (draggedId === targetNoteId) return false;

    const oldSubjectId = draggedNote.subjectId;
    const movedSubject = oldSubjectId !== targetSubjectId;
    const prevPin = Boolean(draggedNote.pinned);

    const oldIdsBefore = sortSubjectNotes(data.notes, oldSubjectId, data.noteOrder).map((n) => n.id);
    const targetIdsBefore = sortSubjectNotes(data.notes, targetSubjectId, data.noteOrder).map((n) => n.id);

    let nextPin = prevPin;
    if (!preservePin && targetNoteId) {
      const targetNote = data.notes.find((n) => n.id === targetNoteId);
      if (targetNote && targetNote.subjectId === targetSubjectId) {
        nextPin = Boolean(targetNote.pinned);
      }
    }

    const nextTargetIds = targetIdsBefore.filter((id) => id !== draggedId);
    if (targetNoteId) {
      const tIdx = nextTargetIds.indexOf(targetNoteId);
      if (tIdx >= 0) {
        const insertIdx = position === "before" ? tIdx : tIdx + 1;
        nextTargetIds.splice(insertIdx, 0, draggedId);
      } else {
        nextTargetIds.push(draggedId);
      }
    } else {
      nextTargetIds.push(draggedId);
    }

    const orderUnchanged =
      !movedSubject &&
      nextPin === prevPin &&
      nextTargetIds.length === targetIdsBefore.length &&
      nextTargetIds.every((id, i) => id === targetIdsBefore[i]);
    if (orderUnchanged) return false;

    recordUndo(t("undoMoveNote"));
    if (!data.noteOrder || typeof data.noteOrder !== "object") data.noteOrder = {};
    if (movedSubject) {
      commitNoteMoveToSubject(draggedNote, targetSubjectId, { skipUndo: true });
      data.noteOrder[oldSubjectId] = oldIdsBefore.filter((id) => id !== draggedId);
      draggedNote.subjectId = targetSubjectId;
      targetSub.collapsed = false;
    }
    draggedNote.pinned = nextPin;
    data.noteOrder[targetSubjectId] = nextTargetIds;

    persistData(movedSubject ? draggedNote : null);
    renderChrome();
    renderSidebar();
    syncSplitPane();
    if (movedSubject) renderPaper();
    showToast(
      movedSubject
        ? `${t("movedNotePrefix")} “${targetSub.name}”.`
        : t("movedNoteOrder")
    );
    return true;
  }

  function initSidebarNoteDrag() {
    const nav = document.getElementById("sidebar-nav");
    if (!nav) return;

    let drag = null;
    let pendingDropFinalize = null;

    const getRowEl = (el) => (el && el.closest ? el.closest(".note-nav-row") || el : el);

    const clearSubjectHighlights = () => {
      nav.querySelectorAll(".subject-header.is-drop-target").forEach((el) => {
        el.classList.remove("is-drop-target");
      });
    };

    const clearFlipStyles = (el) => {
      if (el._flipAnim) {
        try { el._flipAnim.cancel(); } catch (_) {}
        el._flipAnim = null;
      }
      el.style.transition = "";
      el.style.transform = "";
      delete el._flipTargetY;
      delete el._flipTargetH;
    };

    const flipAnimateMove = (mutateDomFn) => {
      const reduced = prefersReducedMotion();
      const navTop = nav.getBoundingClientRect().top;
      const scrollTop = nav.scrollTop;
      const tracked = Array.from(
        nav.querySelectorAll(".note-nav-row, .subject-header")
      ).filter((el) => el.style.display !== "none" && el.offsetParent !== null);

      const firstTops = new Map();
      tracked.forEach((el) => {
        firstTops.set(el, el.getBoundingClientRect().top);
      });

      tracked.forEach((el) => {
        if (el._flipAnim) {
          try { el._flipAnim.cancel(); } catch (_) {}
          el._flipAnim = null;
        }
      });

      mutateDomFn();

      const nextNavTop = nav.getBoundingClientRect().top;
      const nextScrollTop = nav.scrollTop;
      tracked.forEach((el) => {
        const rect = el.getBoundingClientRect();
        el._flipTargetY = rect.top - nextNavTop + nextScrollTop;
        el._flipTargetH = rect.height;
        const dy = firstTops.get(el) - rect.top + (nextScrollTop - scrollTop) - (nextNavTop - navTop);
        if (!reduced && Math.abs(dy) >= 0.5 && typeof el.animate === "function") {
          const anim = el.animate(
            [
              { transform: `translate3d(0, ${dy.toFixed(2)}px, 0)` },
              { transform: "translate3d(0, 0, 0)" },
            ],
            {
              duration: 340,
              easing: "cubic-bezier(0.2, 0.9, 0.25, 1)",
            }
          );
          el._flipAnim = anim;
          anim.onfinish = () => {
            if (el._flipAnim === anim) {
              el._flipAnim = null;
              delete el._flipTargetY;
              delete el._flipTargetH;
            }
          };
          anim.oncancel = () => {
            if (el._flipAnim === anim) el._flipAnim = null;
          };
        } else {
          delete el._flipTargetY;
          delete el._flipTargetH;
        }
      });
    };

    const restoreAutoExpanded = (cur, keepSubjectId = null) => {
      if (!cur || !cur.autoExpandedSubjects) return;
      cur.autoExpandedSubjects.forEach((sid) => {
        if (sid === keepSubjectId) return;
        const subObj = getSubject(sid);
        if (subObj) subObj.collapsed = true;
        const grp = nav.querySelector(`.subject-group[data-subject-id="${CSS.escape(sid)}"]`);
        if (grp) {
          const list = grp.querySelector(".subject-notes");
          const tog = grp.querySelector(".subject-toggle");
          if (list) list.classList.add("is-collapsed");
          if (tog) tog.setAttribute("aria-expanded", "false");
        }
      });
    };

    const computeDropFromPlaceholder = (cur) => {
      if (cur.collapsedDropSubjectId) {
        const subObj = getSubject(cur.collapsedDropSubjectId);
        const hdr = nav.querySelector(
          `.subject-group[data-subject-id="${CSS.escape(cur.collapsedDropSubjectId)}"] .subject-header`
        );
        return {
          targetSubjectId: cur.collapsedDropSubjectId,
          targetNoteId: null,
          pos: "after",
          preservePin: false,
          snapRect: hdr ? hdr.getBoundingClientRect() : null,
          isCollapsedDrop: Boolean(subObj && subObj.collapsed),
        };
      }
      const ph = cur.placeholder;
      if (!ph || !ph.parentElement) return null;
      const grp = ph.parentElement.closest(".subject-group[data-subject-id]");
      const targetSubjectId = grp ? grp.dataset.subjectId : null;
      if (!targetSubjectId) return null;

      let prevId = null;
      let prev = ph.previousElementSibling;
      while (prev) {
        if (prev.classList?.contains("note-nav-row") && prev !== cur.sourceEl) {
          prevId = prev.dataset.noteId;
          break;
        }
        prev = prev.previousElementSibling;
      }
      let nextId = null;
      let next = ph.nextElementSibling;
      while (next) {
        if (next.classList?.contains("note-nav-row") && next !== cur.sourceEl) {
          nextId = next.dataset.noteId;
          break;
        }
        next = next.nextElementSibling;
      }

      const prevNote = prevId ? data.notes.find((n) => n.id === prevId) : null;
      const nextNote = nextId ? data.notes.find((n) => n.id === nextId) : null;
      const draggedNote = data.notes.find((n) => n.id === cur.noteId);
      let targetNoteId = nextId || prevId || null;
      let pos = nextId ? "before" : "after";
      let preservePin = false;

      if (prevNote && nextNote && Boolean(prevNote.pinned) && !Boolean(nextNote.pinned)) {
        preservePin = true;
        if (draggedNote && draggedNote.pinned) {
          targetNoteId = prevId;
          pos = "after";
        } else {
          targetNoteId = nextId;
          pos = "before";
        }
      }

      return {
        targetSubjectId,
        targetNoteId,
        pos,
        preservePin,
        snapRect: ph.getBoundingClientRect(),
        isCollapsedDrop: false,
      };
    };

    flushPendingSidebarDrop = () => {
      if (pendingDropFinalize) {
        const fn = pendingDropFinalize;
        pendingDropFinalize = null;
        fn();
      }
    };

    const stopDrag = (commit) => {
      if (!drag) return;
      const cur = drag;
      drag = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("blur", onCancel);
      window.removeEventListener("keydown", onKeyDown, true);
      if (cur.expandTimer) clearTimeout(cur.expandTimer);
      if (cur.rafId) {
        cancelAnimationFrame(cur.rafId);
        cur.rafId = 0;
      }
      clearSubjectHighlights();

      if (!cur.active) {
        document.body.classList.remove("is-dragging-note");
        return;
      }

      suppressNextNoteClick = true;
      setTimeout(() => { suppressNextNoteClick = false; }, 0);

      if (!commit) {
        if (cur.floating) cur.floating.remove();
        if (cur.placeholder) cur.placeholder.remove();
        if (cur.sourceEl) cur.sourceEl.style.display = "";
        restoreAutoExpanded(cur, null);
        nav.querySelectorAll(".note-nav-row, .subject-header").forEach(clearFlipStyles);
        document.body.classList.remove("is-dragging-note");
        return;
      }

      const dropInfo = computeDropFromPlaceholder(cur);
      const finalize = () => {
        if (cur.floating) cur.floating.remove();
        if (cur.placeholder) cur.placeholder.remove();
        nav.querySelectorAll(".note-nav-row, .subject-header").forEach(clearFlipStyles);
        document.body.classList.remove("is-dragging-note");
        pendingDropFinalize = null;
        if (dropInfo) {
          restoreAutoExpanded(cur, dropInfo.targetSubjectId);
          const changed = reorderNoteInData(
            cur.noteId,
            dropInfo.targetSubjectId,
            dropInfo.targetNoteId,
            dropInfo.pos,
            dropInfo.preservePin
          );
          if (!changed && cur.sourceEl) {
            cur.sourceEl.style.display = "";
          }
        } else if (cur.sourceEl) {
          restoreAutoExpanded(cur, null);
          cur.sourceEl.style.display = "";
        }
      };

      if (!prefersReducedMotion() && cur.floating && dropInfo && dropInfo.snapRect && typeof cur.floating.animate === "function") {
        cur.floating.classList.remove("is-lifted");
        cur.floating.classList.add("is-dropping");
        let done = false;
        let snapAnim = null;
        const runFinalize = () => {
          if (done) return;
          done = true;
          if (snapAnim) {
            snapAnim.onfinish = null;
            snapAnim.oncancel = null;
            try { snapAnim.cancel(); } catch (_) {}
            snapAnim = null;
          }
          finalize();
        };
        pendingDropFinalize = runFinalize;
        const fromTransform = `translate3d(${cur.curX.toFixed(2)}px, ${cur.curY.toFixed(2)}px, 0) scale(${cur.curScale.toFixed(4)}) rotate(${cur.curRot.toFixed(2)}deg)`;
        const toTransform = `translate3d(${dropInfo.snapRect.left.toFixed(2)}px, ${dropInfo.snapRect.top.toFixed(2)}px, 0) scale(1) rotate(0deg)`;
        snapAnim = cur.floating.animate(
          [{ transform: fromTransform }, { transform: toTransform }],
          {
            duration: 260,
            easing: "cubic-bezier(0.18, 0.96, 0.32, 1)",
            fill: "forwards",
          }
        );
        snapAnim.onfinish = runFinalize;
        snapAnim.oncancel = runFinalize;
        setTimeout(runFinalize, 300);
      } else {
        finalize();
      }
    };

    const tickDrag = (now) => {
      if (!drag || !drag.active) return;
      const cur = drag;
      const reduced = prefersReducedMotion();
      const dt = Math.min(32, Math.max(4, now - cur.lastFrameTs)) / 16.667;
      cur.lastFrameTs = now;

      if (reduced) {
        cur.curX = cur.targetX;
        cur.curY = cur.targetY;
        cur.curScale = 1;
        cur.curRot = 0;
      } else {
        const posAlpha = 1 - Math.pow(1 - 0.30, dt);
        const liftAlpha = 1 - Math.pow(1 - 0.18, dt);
        const rotAlpha = 1 - Math.pow(1 - 0.18, dt);
        cur.curX += (cur.targetX - cur.curX) * posAlpha;
        cur.curY += (cur.targetY - cur.curY) * posAlpha;
        cur.curScale += (1.035 - cur.curScale) * liftAlpha;
        const rawTilt = (cur.targetX - cur.curX) * 0.10;
        const clampedTilt = Math.max(-1.8, Math.min(1.8, rawTilt));
        cur.curRot += (clampedTilt - cur.curRot) * rotAlpha;
      }

      if (cur.floating) {
        cur.floating.style.transform = `translate3d(${cur.curX.toFixed(2)}px, ${cur.curY.toFixed(2)}px, 0) scale(${cur.curScale.toFixed(4)}) rotate(${cur.curRot.toFixed(2)}deg)`;
      }

      const navRect = nav.getBoundingClientRect();
      let scrollDelta = 0;
      if (cur.lastClientY < navRect.top + 40) scrollDelta = -9;
      else if (cur.lastClientY > navRect.bottom - 40) scrollDelta = 9;
      if (scrollDelta !== 0) {
        const beforeTop = nav.scrollTop;
        nav.scrollTop += scrollDelta * dt;
        if (nav.scrollTop !== beforeTop) cur.slotDirty = true;
      }

      if (cur.slotDirty) {
        cur.slotDirty = false;
        updateLiveSlot(cur.lastClientY);
      }

      cur.rafId = requestAnimationFrame(tickDrag);
    };

    const updateLiveSlot = (clientY) => {
      if (!drag || !drag.active || !drag.placeholder) return;
      clearSubjectHighlights();
      drag.collapsedDropSubjectId = null;

      const groups = Array.from(nav.querySelectorAll(".subject-group[data-subject-id]"));
      if (!groups.length) return;

      let targetGroup = null;
      for (let i = 0; i < groups.length; i++) {
        const g = groups[i];
        const r = g.getBoundingClientRect();
        if (clientY >= r.top && clientY <= r.bottom) {
          targetGroup = g;
          break;
        }
        if (i === 0 && clientY < r.top) {
          targetGroup = g;
          break;
        }
        if (i === groups.length - 1 && clientY > r.bottom) {
          targetGroup = g;
          break;
        }
      }
      if (!targetGroup) {
        let bestDist = Infinity;
        groups.forEach((g) => {
          const r = g.getBoundingClientRect();
          const d = Math.abs(clientY - (r.top + r.height / 2));
          if (d < bestDist) { bestDist = d; targetGroup = g; }
        });
      }
      if (!targetGroup) return;

      const sid = targetGroup.dataset.subjectId;
      const subObj = getSubject(sid);
      const targetHdr = targetGroup.querySelector(".subject-header");
      const targetList = targetGroup.querySelector(".subject-notes");
      if (!targetList) return;

      const isCollapsed = Boolean(subObj && subObj.collapsed) || targetList.classList.contains("is-collapsed");
      if (isCollapsed) {
        if (targetHdr) targetHdr.classList.add("is-drop-target");
        drag.collapsedDropSubjectId = sid;
        if (drag.expandSubId !== sid) {
          if (drag.expandTimer) clearTimeout(drag.expandTimer);
          drag.expandSubId = sid;
          drag.expandTimer = setTimeout(() => {
            if (!drag || !drag.active || drag.expandSubId !== sid) return;
            if (subObj) subObj.collapsed = false;
            drag.autoExpandedSubjects.add(sid);
            drag.collapsedDropSubjectId = null;
            if (targetHdr) {
              targetHdr.classList.remove("is-drop-target");
              const tog = targetHdr.querySelector(".subject-toggle");
              if (tog) tog.setAttribute("aria-expanded", "true");
            }
            flipAnimateMove(() => {
              targetList.classList.remove("is-collapsed");
              targetList.appendChild(drag.placeholder);
            });
          }, 450);
        }
        return;
      }

      if (drag.expandTimer) {
        clearTimeout(drag.expandTimer);
        drag.expandTimer = null;
        drag.expandSubId = null;
      }

      if (sid !== drag.originSubjectId && targetHdr) {
        targetHdr.classList.add("is-drop-target");
      }

      const navRect = nav.getBoundingClientRect();
      const scrollTop = nav.scrollTop;
      const siblings = Array.from(targetList.querySelectorAll(".note-nav-row")).filter(
        (el) => el !== drag.sourceEl && el.style.display !== "none"
      );

      let beforeEl = null;
      for (const sib of siblings) {
        const rect = sib.getBoundingClientRect();
        const top = typeof sib._flipTargetY === "number" ? sib._flipTargetY + navRect.top - scrollTop : rect.top;
        const height = typeof sib._flipTargetH === "number" ? sib._flipTargetH : rect.height;
        if (clientY < top + height / 2) {
          beforeEl = sib;
          break;
        }
      }

      const ph = drag.placeholder;
      const alreadyAtSpot =
        ph.parentElement === targetList &&
        (beforeEl ? ph.nextElementSibling === beforeEl : !ph.nextElementSibling || (ph.nextElementSibling === drag.sourceEl && !drag.sourceEl.nextElementSibling));

      if (!alreadyAtSpot) {
        flipAnimateMove(() => {
          if (beforeEl) targetList.insertBefore(ph, beforeEl);
          else targetList.appendChild(ph);
        });
      }
    };

    const onMove = (e) => {
      if (!drag) return;
      if (!drag.active) {
        if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 6) return;
        const rect = drag.sourceEl.getBoundingClientRect();
        drag.grabOffsetX = drag.startX - rect.left;
        drag.grabOffsetY = drag.startY - rect.top;
        drag.curX = rect.left;
        drag.curY = rect.top;
        drag.targetX = e.clientX - drag.grabOffsetX;
        drag.targetY = e.clientY - drag.grabOffsetY;
        drag.curScale = 1;
        drag.curRot = 0;
        drag.lastClientX = e.clientX;
        drag.lastClientY = e.clientY;
        drag.lastFrameTs = performance.now();
        drag.slotDirty = true;
        drag.active = true;
        document.body.classList.add("is-dragging-note");

        const floating = drag.sourceEl.cloneNode(true);
        floating.removeAttribute("id");
        floating.classList.add("note-drag-floating");
        floating.style.width = `${rect.width.toFixed(2)}px`;
        floating.style.height = `${rect.height.toFixed(2)}px`;
        floating.style.transform = `translate3d(${rect.left.toFixed(2)}px, ${rect.top.toFixed(2)}px, 0) scale(1) rotate(0deg)`;
        document.body.appendChild(floating);
        requestAnimationFrame(() => {
          if (drag && drag.floating === floating) floating.classList.add("is-lifted");
        });
        drag.floating = floating;

        const placeholder = document.createElement("div");
        placeholder.className = "note-drop-placeholder";
        placeholder.style.height = `${rect.height.toFixed(2)}px`;
        drag.sourceEl.parentElement.insertBefore(placeholder, drag.sourceEl);
        drag.sourceEl.style.display = "none";
        drag.placeholder = placeholder;

        drag.rafId = requestAnimationFrame(tickDrag);
        return;
      }

      drag.lastClientX = e.clientX;
      drag.lastClientY = e.clientY;
      drag.targetX = e.clientX - drag.grabOffsetX;
      drag.targetY = e.clientY - drag.grabOffsetY;
      drag.slotDirty = true;
    };

    const onUp = () => stopDrag(true);
    const onCancel = () => stopDrag(false);
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        stopDrag(false);
      }
    };

    nav.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      if (e.ctrlKey || e.metaKey) return;
      if (searchQuery.trim() !== "") return;
      if (e.target.closest(".note-pin-btn")) return;
      if (drag) stopDrag(false);
      flushPendingSidebarDrop();
      const rowEl = getRowEl(e.target.closest(".note-nav-item[data-note-id]"));
      if (!rowEl || !rowEl.dataset.noteId) return;
      const noteObj = data.notes.find((n) => n.id === rowEl.dataset.noteId);
      if (!noteObj) return;

      drag = {
        noteId: noteObj.id,
        originSubjectId: noteObj.subjectId,
        sourceEl: rowEl,
        startX: e.clientX,
        startY: e.clientY,
        grabOffsetX: 0,
        grabOffsetY: 0,
        active: false,
        floating: null,
        placeholder: null,
        collapsedDropSubjectId: null,
        autoExpandedSubjects: new Set(),
        expandTimer: null,
        expandSubId: null,
        rafId: 0,
        curX: 0,
        curY: 0,
        targetX: 0,
        targetY: 0,
        curScale: 1,
        curRot: 0,
        lastClientX: e.clientX,
        lastClientY: e.clientY,
        lastFrameTs: 0,
        slotDirty: false,
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
      window.addEventListener("blur", onCancel);
      window.addEventListener("keydown", onKeyDown, true);
    });
  }

  // ---------- Rendering: Sidebar ----------
  function renderSidebar() {
    if (typeof flushPendingSidebarDrop === "function") flushPendingSidebarDrop();
    const nav = document.getElementById("sidebar-nav");
    const q = searchQuery.trim().toLowerCase();
    nav.innerHTML = "";

    let totalMatches = 0;

    data.subjects.forEach((subject) => {
      const notes = sortSubjectNotes(data.notes, subject.id, data.noteOrder)
        .filter((n) => {
          if (!q) return true;
          const haystack = [
            n.title,
            n.slides,
            n.summary,
            ...n.rows.flatMap((r) => [r.cue, r.notes]),
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(q);
        });

      if (q && notes.length === 0) return;
      totalMatches += notes.length;

      const group = document.createElement("div");
      group.className = "subject-group";
      group.dataset.subjectId = subject.id;

      const isExpanded = q ? true : !subject.collapsed;
      const header = document.createElement("div");
      header.className = "subject-header";
      header.dataset.subjectId = subject.id;

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "subject-toggle";
      toggleBtn.setAttribute("aria-expanded", String(isExpanded));
      toggleBtn.innerHTML = `${ICONS.chevron}<span class="subject-name">${escapeHtml(
        subject.name
      )}</span><span class="subject-count">${notes.length}</span>`;
      toggleBtn.addEventListener("click", () => {
        subject.collapsed = !subject.collapsed;
        persistData();
        renderSidebar();
      });

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "subject-add-btn";
      addBtn.title = `${t("addNoteInSubject")} "${subject.name}"`;
      addBtn.setAttribute("aria-label", `${t("addNoteInSubject")} ${subject.name}`);
      addBtn.innerHTML = ICONS.plus;
      addBtn.addEventListener("click", () => createNewNote(subject.id));

      header.append(toggleBtn, addBtn);
      group.appendChild(header);

      const list = document.createElement("div");
      list.className = `subject-notes${isExpanded ? "" : " is-collapsed"}`;

      notes.forEach((note) => {
        const starCount = note.rows.filter((r) => r.starred).length;
        const qCount = note.rows.filter((r) => r.question).length;
        const rowWrap = document.createElement("div");
        rowWrap.className = "note-nav-row";
        rowWrap.dataset.noteId = note.id;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "note-nav-item";
        btn.dataset.noteId = note.id;
        if (note.id === data.activeNoteId) {
          btn.setAttribute("aria-current", "page");
        }
        const metaParts = [formatShortDate(note.date)];
        if (starCount > 0) metaParts.push(`★ ${starCount}`);
        if (qCount > 0) metaParts.push(`? ${qCount}`);

        btn.innerHTML = `
          <span class="note-nav-title">${escapeHtml(note.title || t("untitled"))}</span>
          <span class="note-nav-meta">${escapeHtml(metaParts.join(" · "))}</span>
        `;

        const pinBtn = document.createElement("button");
        pinBtn.type = "button";
        pinBtn.className = `note-pin-btn${note.pinned ? " is-pinned" : ""}`;
        const pinLabel = note.pinned
          ? (getLang() === "vi" ? "Bỏ ghim bài" : "Unpin note")
          : (getLang() === "vi" ? "Ghim bài lên đầu" : "Pin note to top");
        pinBtn.title = pinLabel;
        pinBtn.setAttribute("aria-label", pinLabel);
        pinBtn.setAttribute("aria-pressed", String(Boolean(note.pinned)));
        pinBtn.innerHTML = `<svg class="icon icon--xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a1 1 0 0 1 1-1h.5a1.5 1.5 0 0 0 0-3h-9a1.5 1.5 0 0 0 0 3H8a1 1 0 0 1 1 1z"></path></svg>`;
        pinBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          note.pinned = !note.pinned;
          persistData(note);
          renderSidebar();
        });

        btn.addEventListener("click", (e) => {
          if (suppressNextNoteClick) return;
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            openSplitView(note.id);
            closeMobileSidebar();
            return;
          }
          selectNote(note.id);
          closeMobileSidebar();
        });
        rowWrap.append(btn, pinBtn);
        list.appendChild(rowWrap);
      });

      group.appendChild(list);
      nav.appendChild(group);
    });

    if (data.subjects.length === 0) {
      nav.innerHTML = `<div class="sidebar-empty">${escapeHtml(t("emptySubjects"))}</div>`;
    } else if (q && totalMatches === 0) {
      nav.innerHTML = `<div class="sidebar-empty">${escapeHtml(t("emptySearch"))} “${escapeHtml(searchQuery)}”.</div>`;
    }
  }

  function formatShortDate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
    const [, m, d] = iso.split("-");
    return `${d}/${m}`;
  }

  // ---------- Rendering: Toolbar Breadcrumb & Mode Controls ----------
  function renderChrome() {
    const note = getActiveNote();
    const subject = note ? getSubject(note.subjectId) : null;
    document.getElementById("crumb-subject").textContent = subject ? subject.name : "";
    document.getElementById("crumb-sep").style.display = subject ? "inline" : "none";
    document.getElementById("crumb-title").textContent = note
      ? note.title || t("untitled")
      : t("brandName");

    document.body.dataset.mode = mode;

    document.querySelectorAll("[data-mode-btn]").forEach((btn) => {
      const isActive = btn.dataset.modeBtn === mode;
      if (btn.classList.contains("tab")) {
        if (isActive) btn.setAttribute("aria-current", "page");
        else btn.removeAttribute("aria-current");
      } else {
        btn.setAttribute("aria-pressed", String(isActive));
      }
    });

    const shell = document.getElementById("app-shell");
    const sbEl = document.getElementById("sidebar");
    shell.classList.toggle("sidebar-collapsed", Boolean(ui.sidebarCollapsed));
    const sbExpanded = isWideViewport()
      ? !ui.sidebarCollapsed
      : Boolean(sbEl && sbEl.classList.contains("is-open"));
    document
      .getElementById("btn-toggle-sidebar")
      .setAttribute("aria-expanded", String(sbExpanded));

    const syncLabel = document.getElementById("sync-folder-label");
    syncLabel.textContent = folderHandle
      ? `${t("syncingFolder")}: ${folderHandle.name}`
      : t("syncFolder");

    updateRecallDueBadge();
  }

  // ---------- Spaced Repetition (SM-2 Engine) ----------
  const MS_MIN = 60 * 1000;
  const MS_HOUR = 60 * MS_MIN;
  const MS_DAY = 24 * MS_HOUR;

  function serializeSrsAttr(srs) {
    if (!srs || !Number.isFinite(srs.due)) return "";
    const due = Math.round(srs.due);
    const ivl = Number((srs.ivl || 0).toFixed(2));
    const ef = Number((srs.ef || 2.5).toFixed(2));
    const rep = Math.max(0, Math.round(srs.rep || 0));
    return ` srs="due:${due},ivl:${ivl},ef:${ef},rep:${rep}"`;
  }

  function parseSrsAttr(raw) {
    if (!raw) return null;
    const out = {};
    String(raw).split(",").forEach((pair) => {
      const [k, v] = pair.split(":");
      if (k && v !== undefined) {
        const num = Number(v);
        if (Number.isFinite(num)) out[k.trim()] = num;
      }
    });
    if (!Number.isFinite(out.due)) return null;
    return {
      due: out.due,
      ivl: Number.isFinite(out.ivl) ? Math.max(0, out.ivl) : 0,
      ef: Number.isFinite(out.ef) ? Math.min(3.0, Math.max(1.3, out.ef)) : 2.5,
      rep: Number.isFinite(out.rep) ? Math.max(0, Math.round(out.rep)) : 0,
    };
  }

  function computeNextSrs(prev, rating, now = Date.now()) {
    const base = prev && Number.isFinite(prev.due)
      ? prev
      : { due: now, ivl: 0, ef: 2.5, rep: 0 };
    let ef = base.ef || 2.5;
    let rep = base.rep || 0;
    let ivl = base.ivl || 0;
    let delayMs = 0;

    if (rating === 1) {
      // Again: reset reps, retry in 10 minutes
      rep = 0;
      ivl = 0;
      ef = Math.max(1.3, ef - 0.2);
      delayMs = 10 * MS_MIN;
    } else if (rating === 2) {
      // Hard: 12h if new, else gentle 1.2x growth
      ef = Math.max(1.3, ef - 0.15);
      if (rep === 0) {
        ivl = 0.5;
        delayMs = 12 * MS_HOUR;
      } else {
        ivl = Math.max(1, Math.round(ivl * 1.2));
        delayMs = ivl * MS_DAY;
      }
      rep += 1;
    } else if (rating === 3) {
      // Good: 1d -> 3d -> ivl * ef
      if (rep === 0) ivl = 1;
      else if (rep === 1) ivl = 3;
      else ivl = Math.max(ivl + 1, Math.round(ivl * ef));
      delayMs = ivl * MS_DAY;
      rep += 1;
    } else {
      // Easy: 4d if new, else ivl * ef * 1.3
      ef = Math.min(3.0, ef + 0.15);
      if (rep === 0) ivl = 4;
      else ivl = Math.max(ivl + 2, Math.round(ivl * ef * 1.3));
      delayMs = ivl * MS_DAY;
      rep += 1;
    }

    return {
      due: now + delayMs,
      ivl,
      ef: Number(ef.toFixed(2)),
      rep,
      delayMs,
    };
  }

  function formatDurationShort(ms) {
    const vi = getLang() === "vi";
    const abs = Math.max(MS_MIN, Math.round(ms));
    if (abs < MS_HOUR) {
      const mins = Math.max(1, Math.round(abs / MS_MIN));
      return vi ? `${mins} phút` : `${mins}m`;
    }
    if (abs < MS_DAY) {
      const hrs = Math.max(1, Math.round(abs / MS_HOUR));
      return vi ? `${hrs} giờ` : `${hrs}h`;
    }
    const days = Math.max(1, Math.round(abs / MS_DAY));
    return vi ? `${days} ngày` : `${days}d`;
  }

  function buildSrsDueQueue(now = Date.now()) {
    const items = [];
    data.notes.forEach((note) => {
      const subject = getSubject(note.subjectId);
      const subjectName = subject ? subject.name : t("noSubject");
      (note.rows || []).forEach((row) => {
        if (!row.cue || !row.cue.trim() || !row.notes || !row.notes.trim()) return;
        const srs = row.srs;
        if (srs && Number.isFinite(srs.due)) {
          if (srs.due <= now) {
            items.push({
              note,
              row,
              subjectName,
              tier: 0,
              due: srs.due,
              overdueMs: now - srs.due,
            });
          }
        } else if (row.question || row.starred) {
          items.push({
            note,
            row,
            subjectName,
            tier: 1,
            due: now,
            overdueMs: 0,
          });
        } else {
          items.push({
            note,
            row,
            subjectName,
            tier: 2,
            due: now,
            overdueMs: 0,
          });
        }
      });
    });

    items.sort((a, b) => {
      if (a.tier !== b.tier) return a.tier - b.tier;
      if (a.tier === 0 && a.due !== b.due) return a.due - b.due;
      const aPri = (a.row.question ? 2 : 0) + (a.row.starred ? 1 : 0);
      const bPri = (b.row.question ? 2 : 0) + (b.row.starred ? 1 : 0);
      if (aPri !== bPri) return bPri - aPri;
      return (b.note.updatedAt || 0) - (a.note.updatedAt || 0);
    });
    return items;
  }

  function getNextUpcomingDue(now = Date.now()) {
    let soonest = Infinity;
    data.notes.forEach((note) => {
      (note.rows || []).forEach((row) => {
        if (row.srs && Number.isFinite(row.srs.due) && row.srs.due > now && row.srs.due < soonest) {
          soonest = row.srs.due;
        }
      });
    });
    return Number.isFinite(soonest) ? soonest : null;
  }

  function updateRecallDueBadge() {
    const badge = document.getElementById("recall-due-badge");
    if (!badge) return;
    const queue = buildSrsDueQueue();
    if (queue.length > 0) {
      badge.textContent = queue.length > 99 ? "99+" : String(queue.length);
      badge.hidden = false;
    } else {
      badge.textContent = "";
      badge.hidden = true;
    }
  }

  function rateSrsRow(note, row, rating) {
    const next = computeNextSrs(row.srs, rating, Date.now());
    row.srs = { due: next.due, ivl: next.ivl, ef: next.ef, rep: next.rep };
    if (rating === 1) {
      rememberedIds.delete(row.id);
    } else if (rating >= 3) {
      rememberedIds.add(row.id);
    }
    note.updatedAt = Date.now();
    srsSessionDone += 1;
    srsRevealed = false;
    logStudyActivity("reviews", 1, false);
    persistData(note);
    updateRecallDueBadge();
    renderPaper();
  }

  function renderSrsDueView(paper) {
    const now = Date.now();
    const queue = buildSrsDueQueue(now);
    const stage = document.createElement("div");
    stage.className = "srs-stage";

    if (queue.length === 0) {
      const nextDue = getNextUpcomingDue(now);
      const empty = document.createElement("div");
      empty.className = "srs-empty-card";
      empty.innerHTML = `
        <h3>${escapeHtml(t("srsAllDoneTitle"))}</h3>
        <p>${escapeHtml(t("srsAllDoneDesc"))}${nextDue ? ` · ${escapeHtml(t("srsNextIn"))} <strong>${escapeHtml(formatDurationShort(nextDue - now))}</strong>.` : ""}</p>
        <button type="button" class="btn btn--prominent btn--compact" id="srs-go-note">${escapeHtml(t("srsReviewThisNote"))}</button>
      `;
      empty.querySelector("#srs-go-note").addEventListener("click", () => {
        recallView = "note";
        renderPaper();
      });
      stage.appendChild(empty);
      paper.appendChild(stage);
      return;
    }

    const current = queue[0];
    const { note, row, subjectName, tier, overdueMs } = current;

    const prog = document.createElement("div");
    prog.className = "srs-progress-bar";
    prog.innerHTML = `
      <span>${escapeHtml(t("srsDueTab"))}: <strong>${queue.length}</strong> ${escapeHtml(t("itemsLabel"))}</span>
      <span>${escapeHtml(t("srsReviewedLabel"))}: <strong>${srsSessionDone}</strong></span>
    `;
    stage.appendChild(prog);

    const card = document.createElement("article");
    card.className = "srs-card";
    card.dataset.subjectId = note.subjectId || "";
    card.dataset.noteId = note.id;

    const statusBadge =
      tier === 0
        ? overdueMs > MS_HOUR
          ? `<span class="srs-due-chip is-overdue">${escapeHtml(t("srsOverdue"))} ${escapeHtml(formatDurationShort(overdueMs))}</span>`
          : `<span class="srs-due-chip">${escapeHtml(t("srsDueNow"))}</span>`
        : `<span class="srs-due-chip">${escapeHtml(t("srsNew"))}</span>`;

    const top = document.createElement("div");
    top.className = "srs-card-top";
    top.innerHTML = `
      <button type="button" class="srs-source-btn" title="${escapeHtml(note.title || t("untitled"))}">
        <span>${escapeHtml(subjectName)}</span>
        <span aria-hidden="true">/</span>
        <strong>${escapeHtml(note.title || t("untitled"))}</strong>
      </button>
      <div class="srs-card-badges">
        ${row.starred ? `<span class="tag-pill tag-pill--star">${escapeHtml(t("badgeStar"))}</span>` : ""}
        ${row.question ? `<span class="tag-pill tag-pill--question">${escapeHtml(t("badgeQuestion"))}</span>` : ""}
        ${statusBadge}
      </div>
    `;
    top.querySelector(".srs-source-btn").addEventListener("click", () => {
      selectNote(note.id);
      setMode("write");
    });

    const front = document.createElement("div");
    front.className = "srs-card-front md-body";
    front.innerHTML = renderRichText(row.cue, note.url);

    card.append(top, front);

    if (!srsRevealed) {
      const revealBtn = document.createElement("button");
      revealBtn.type = "button";
      revealBtn.className = "srs-reveal-btn";
      revealBtn.textContent = t("srsReveal");
      revealBtn.addEventListener("click", () => {
        srsRevealed = true;
        renderPaper();
      });
      card.appendChild(revealBtn);
    } else {
      const div = document.createElement("div");
      div.className = "srs-card-divider";

      const back = document.createElement("div");
      back.className = "srs-card-back md-body";
      back.innerHTML = renderRichText(row.notes, note.url);

      const ratings = document.createElement("div");
      ratings.className = "srs-ratings";
      const opts = [
        { r: 1, cls: "again", label: t("srsAgain") },
        { r: 2, cls: "hard", label: t("srsHard") },
        { r: 3, cls: "good", label: t("srsGood") },
        { r: 4, cls: "easy", label: t("srsEasy") },
      ];
      opts.forEach((opt) => {
        const preview = computeNextSrs(row.srs, opt.r, now);
        const b = document.createElement("button");
        b.type = "button";
        b.className = `srs-rate-btn srs-rate-btn--${opt.cls}`;
        b.innerHTML = `
          <span class="srs-rate-label">${escapeHtml(opt.label)} (${opt.r})</span>
          <span class="srs-rate-next">${escapeHtml(formatDurationShort(preview.delayMs))}</span>
        `;
        b.addEventListener("click", () => rateSrsRow(note, row, opt.r));
        ratings.appendChild(b);
      });

      card.append(div, back, ratings);
    }

    const hint = document.createElement("div");
    hint.className = "srs-kbd-hint";
    hint.textContent = t("srsKbdHint");

    stage.append(card, hint);
    paper.appendChild(stage);
    updateWikiLinkChipStates(stage, note.subjectId, note);
  }

  // ---------- Auto Mindmap Engine (Note -> Key Terms -> Bullets - -> Sub-bullets +) ----------
  const MINDMAP_BRANCH_COLORS = ["#007aff", "#34c759", "#af52de", "#ff3b30", "#f5b800", "#f48fb1"];

  function parseNotesToMindmapChildren(rawNotes, lessonUrl, rowId, branchColor, maxDepth) {
    if (maxDepth < 2) return [];
    const lines = String(rawNotes || "").replace(/\r\n/g, "\n").split("\n");
    const roots = [];
    const stack = []; // { indent, node }
    let nodeCounter = 0;

    const pushNode = (indent, html, extra = {}) => {
      while (stack.length && stack[stack.length - 1].indent >= indent) {
        stack.pop();
      }
      const depth = stack.length === 0 ? 2 : Math.min(stack[stack.length - 1].node.depth + 1, 5);
      if (depth > maxDepth) return;
      const node = {
        id: `${rowId}-m${++nodeCounter}`,
        depth,
        rowId,
        branchColor,
        html,
        children: [],
        ...extra,
      };
      if (stack.length === 0) {
        roots.push(node);
      } else {
        stack[stack.length - 1].node.children.push(node);
      }
      stack.push({ indent, node });
    };

    let i = 0;
    while (i < lines.length) {
      const rawLine = lines[i];
      const trimmed = rawLine.trim();
      if (!trimmed) {
        i++;
        continue;
      }

      // Fenced code / plot block
      const fenceMatch = trimmed.match(/^```([a-zA-Z0-9_-]*)/);
      if (fenceMatch) {
        const lang = (fenceMatch[1] || "").toLowerCase();
        const blockLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          blockLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        if (lang === "plot" || lang === "graph") {
          const titleLine = blockLines.find((l) => /^title\s*:/i.test(l.trim()));
          const exprLine = blockLines.find((l) => l.trim() && !/^(title|x|y|mark|points|#)/i.test(l.trim()));
          const label = titleLine
            ? titleLine.replace(/^title\s*:/i, "").trim()
            : (exprLine || "Plot").trim();
          pushNode(0, `<strong>📊</strong> ${escapeHtml(label)}`);
        } else {
          pushNode(0, `<code>&lt;/&gt; ${escapeHtml(lang || "code")}</code>`);
        }
        continue;
      }

      // Multi-line display math $$...$$
      if (trimmed.startsWith("$$")) {
        let mathBuf = trimmed;
        if (trimmed === "$$" || !trimmed.slice(2).includes("$$")) {
          i++;
          while (i < lines.length) {
            mathBuf += "\n" + lines[i];
            if (lines[i].trim().includes("$$")) {
              i++;
              break;
            }
            i++;
          }
        } else {
          i++;
        }
        const tex = mathBuf.replace(/^\$\$\s*/, "").replace(/\s*\$\$(?:\s*(?:#\(?[A-Za-z0-9._-]+\)?|\([A-Za-z0-9._-]+\)))?\s*$/, "").trim();
        if (tex) pushNode(0, renderMath(tex, false));
        continue;
      }

      // Skip standalone equation number line right before $$...$$
      if (/^#(?:\([A-Za-z0-9.\-_]{1,12}\)|\d+(?:\.\d+)*[a-zA-Z]?)$/.test(trimmed) && (lines[i + 1] || "").trim().startsWith("$$")) {
        i++;
        continue;
      }

      // Markdown table block -> compact node
      if (trimmed.startsWith("|")) {
        let count = 0;
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          count++;
          i++;
        }
        pushNode(0, `<strong>▦</strong> ${getLang() === "vi" ? "Bảng" : "Table"} (${Math.max(1, count - 2)})`);
        continue;
      }

      // Bullet or numbered list item (preserves indentation hierarchy: - -> + -> •)
      const listMatch = rawLine.match(/^(\s*(?:[-*+•]|\d+[.)])\s+)(.+)$/);
      if (listMatch) {
        const prefix = listMatch[1];
        const indentMatch = rawLine.match(/^(\s*)/);
        const indent = (indentMatch ? indentMatch[1] : "").replace(/\t/g, "  ").length;
        const content = listMatch[2].trim();
        const imgOnly = content.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
        if (imgOnly) {
          const isSk = isSketchImageSrc(imgOnly[2]);
          pushNode(indent, `<span>${isSk ? "✏️" : "🖼"} ${escapeHtml(imgOnly[1] || (isSk ? "Sketch" : "Image"))}</span>`);
        } else {
          pushNode(indent, renderInline(content, lessonUrl), {
            editableKind: "note-line",
            lineIdx: i,
            rawPrefix: prefix,
            rawText: content,
          });
        }
        i++;
        continue;
      }

      // Standalone image/sketch line
      const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (imgMatch) {
        const isSk = isSketchImageSrc(imgMatch[2]);
        pushNode(0, `<span>${isSk ? "✏️" : "🖼"} ${escapeHtml(imgMatch[1] || (isSk ? "Sketch" : "Image"))}</span>`);
        i++;
        continue;
      }

      // Regular prose line
      pushNode(0, renderInline(trimmed, lessonUrl), {
        editableKind: "note-line",
        lineIdx: i,
        rawPrefix: "",
        rawText: trimmed,
      });
      i++;
    }

    return roots;
  }

  function buildMindmapTree(note, maxDepth = 3) {
    const subject = getSubject(note.subjectId);
    const root = {
      id: `root-${note.id}`,
      depth: 0,
      branchColor: "var(--accent)",
      title: note.title || t("untitled"),
      sub: [subject ? subject.name : "", formatShortDate(note.date)].filter(Boolean).join(" · "),
      children: [],
    };

    (note.rows || []).forEach((row, idx) => {
      if (!row.cue?.trim() && !row.notes?.trim()) return;
      const color = MINDMAP_BRANCH_COLORS[idx % MINDMAP_BRANCH_COLORS.length];
      const cueText = (row.cue || "").trim() || `${getLang() === "vi" ? "Ý" : "Item"} ${idx + 1}`;
      const cueNode = {
        id: `cue-${row.id}`,
        depth: 1,
        rowId: row.id,
        branchColor: color,
        starred: Boolean(row.starred),
        question: Boolean(row.question),
        eqNumber: row.eqNumber || "",
        editableKind: "cue",
        rawText: row.cue || "",
        html: renderInline(cueText, note.url),
        children: parseNotesToMindmapChildren(row.notes, note.url, row.id, color, maxDepth),
      };
      root.children.push(cueNode);
    });

    return root;
  }

  function renderMindmapView(paper, note) {
    if (mindmapSubView === "graph") {
      renderVaultGraphView(paper, note);
      return;
    }
    let tree = buildMindmapTree(note, mindmapDepth);
    const shell = document.createElement("div");
    shell.className = "mindmap-shell";

    // Toolbar
    const bar = document.createElement("div");
    bar.className = "mindmap-toolbar";
    bar.innerHTML = `
      <div class="mindmap-toolbar-group">
        <div class="segmented" role="group" aria-label="Mindmap view">
          <button type="button" data-mm-subview="mindmap" aria-pressed="true">${escapeHtml(t("mindmapTabNote"))}</button>
          <button type="button" data-mm-subview="graph" aria-pressed="false">${escapeHtml(t("mindmapTabGraph"))}</button>
        </div>
        <div class="segmented" role="group" aria-label="Mindmap depth">
          <button type="button" data-mm-depth="1" aria-pressed="${mindmapDepth === 1}">${escapeHtml(t("mmDepthCue"))}</button>
          <button type="button" data-mm-depth="2" aria-pressed="${mindmapDepth === 2}">${escapeHtml(t("mmDepthMain"))}</button>
          <button type="button" data-mm-depth="5" aria-pressed="${mindmapDepth >= 3}">${escapeHtml(t("mmDepthAll"))}</button>
        </div>
      </div>
      <div class="mindmap-toolbar-group">
        <button type="button" class="btn btn--neutral btn--compact" id="mm-expand">${escapeHtml(t("mmExpandAll"))}</button>
        <button type="button" class="btn btn--neutral btn--compact" id="mm-collapse">${escapeHtml(t("mmCollapseAll"))}</button>
        <button type="button" class="btn btn--neutral btn--compact" id="mm-zoom-out" aria-label="Zoom out">−</button>
        <span class="mindmap-zoom-label" id="mm-zoom-label">100%</span>
        <button type="button" class="btn btn--neutral btn--compact" id="mm-zoom-in" aria-label="Zoom in">+</button>
        <button type="button" class="btn btn--tinted btn--compact" id="mm-fit">${escapeHtml(t("mmFit"))}</button>
      </div>
    `;

    const viewport = document.createElement("div");
    viewport.className = "mindmap-viewport";
    viewport.tabIndex = 0;
    const world = document.createElement("div");
    world.className = "mindmap-world";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "mindmap-svg");
    world.appendChild(svg);
    viewport.appendChild(world);

    const hint = document.createElement("p");
    hint.className = "mm-hint";
    hint.textContent = t("mmHint");

    shell.append(bar, viewport, hint);
    paper.appendChild(shell);

    // State for pan/zoom & selection
    const tf = { x: 40, y: 40, scale: 1 };
    let animTimer = null;
    let focusedNodeEl = null;
    let selectedNode = null;
    let pendingEditMatcher = null;
    let isEditingInline = false;
    let currentNodesList = [];
    const nodeOffsets = new Map(); // session-only manual drag offsets { dx, dy }
    let suppressNextClick = false;
    let lastMaxX = 600;
    let lastMaxY = 400;
    const zoomLabel = bar.querySelector("#mm-zoom-label");
    const applyTransform = (animate = false) => {
      clearTimeout(animTimer);
      if (animate) {
        world.classList.add("is-animating");
        animTimer = setTimeout(() => world.classList.remove("is-animating"), 260);
      } else {
        world.classList.remove("is-animating");
      }
      world.style.transform = `translate(${tf.x}px, ${tf.y}px) scale(${tf.scale})`;
      if (zoomLabel) zoomLabel.textContent = `${Math.round(tf.scale * 100)}%`;
    };

    const fitToView = (animate = false) => {
      if (focusedNodeEl) {
        focusedNodeEl.classList.remove("is-focused");
        focusedNodeEl = null;
      }
      selectedNode = null;
      const vw = viewport.clientWidth || 720;
      const vh = viewport.clientHeight || 500;
      const fitScale = Math.min(1.05, Math.max(0.35, Math.min((vw - 32) / lastMaxX, (vh - 32) / lastMaxY)));
      tf.scale = Number(fitScale.toFixed(2));
      tf.x = Math.round(Math.max(16, (vw - lastMaxX * tf.scale) / 2));
      tf.y = Math.round(Math.max(16, (vh - lastMaxY * tf.scale) / 2));
      applyTransform(animate);
    };

    const focusNode = (node, animate = true, forceCenter = false) => {
      if (!node || !node._el) return;
      const alreadyFocused = focusedNodeEl === node._el;
      if (focusedNodeEl && focusedNodeEl !== node._el) {
        focusedNodeEl.classList.remove("is-focused");
      }
      focusedNodeEl = node._el;
      selectedNode = node;
      focusedNodeEl.classList.add("is-focused");
      if (alreadyFocused && !forceCenter) return;

      const vw = viewport.clientWidth || 720;
      const vh = viewport.clientHeight || 500;

      // Invisible comfort safe-zone (inner 72% x 72%): if already zoomed in & node fits inside, keep camera steady
      if (!forceCenter && tf.scale >= 1.0) {
        const marginX = vw * 0.14;
        const marginY = vh * 0.14;
        const sx1 = node._x * tf.scale + tf.x;
        const sy1 = node._y * tf.scale + tf.y;
        const sx2 = sx1 + node._w * tf.scale;
        const sy2 = sy1 + node._h * tf.scale;
        if (sx1 >= marginX && sx2 <= vw - marginX && sy1 >= marginY && sy2 <= vh - marginY) {
          return;
        }
      }

      const targetScale = Math.min(1.25, Math.max(tf.scale, 1.15));
      const cx = node._x + node._w / 2;
      const cy = node._y + node._h / 2;
      tf.scale = Number(targetScale.toFixed(2));
      tf.x = Math.round(vw / 2 - cx * tf.scale);
      tf.y = Math.round(vh / 2 - cy * tf.scale);
      applyTransform(animate);
    };

    const startInlineEdit = (node) => {
      if (!node || !node._el || !node._el.isConnected) return;
      const canInlineEdit = node.depth === 0 || node.editableKind === "cue" || node.editableKind === "note-line";
      if (!canInlineEdit) {
        if (node.rowId) {
          editingTarget = { rowId: node.rowId, field: "notes" };
          setMode("write");
        }
        return;
      }
      isEditingInline = true;
      node._el.classList.add("is-editing");
      const bodyEl = node._el.querySelector(".mm-node-body");
      if (!bodyEl) {
        isEditingInline = false;
        return;
      }
      const initialText = node.depth === 0 ? (note.title || "") : (node.rawText || "");
      const ta = document.createElement("textarea");
      ta.className = "mm-inline-input";
      ta.rows = 4;
      ta.value = initialText;
      bodyEl.innerHTML = "";
      bodyEl.appendChild(ta);

      let prevW = 0;
      let prevH = 0;
      const syncHeight = () => {
        ta.style.height = "auto";
        ta.style.height = `${Math.max(160, ta.scrollHeight)}px`;
        const w = Math.ceil(node._el.offsetWidth);
        const h = Math.ceil(node._el.offsetHeight);
        if (w !== prevW || h !== prevH) {
          prevW = w;
          prevH = h;
          repositionCurrentTree();
        }
      };
      syncHeight();
      focusNode(node, true, true);
      ta.focus();
      ta.select();

      let done = false;
      const finish = (commit) => {
        if (done) return;
        done = true;
        isEditingInline = false;
        node._el.classList.remove("is-editing");
        const nextVal = ta.value.replace(/\r?\n/g, " ").trim();
        if (commit && nextVal !== initialText.trim()) {
          recordUndo(t("undoEditMindmap"));
          if (node.depth === 0) {
            const oldTitle = note.title || "";
            const oldUpdatedAt = note.updatedAt;
            const targetTitle = nextVal || t("untitled");
            note.title = targetTitle;
            note.updatedAt = Date.now();
            renderCache.clear();
            persistData(note);
            renderChrome();
            renderSidebar();
            commitNoteTitleRename(note, oldTitle, targetTitle, {
              skipUndo: true,
              updatedAtBeforeEdit: oldUpdatedAt,
            });
            tree = buildMindmapTree(note, mindmapDepth);
            layoutAndDraw(false);
            viewport.focus({ preventScroll: true });
            return;
          } else if (node.editableKind === "cue") {
            const r = note.rows.find((item) => item.id === node.rowId);
            if (r) {
              const oldCue = r.cue || "";
              r.cue = nextVal;
              note.updatedAt = Date.now();
              renderCache.clear();
              persistData(note);
              commitKeyTermRename(note, r, oldCue, nextVal, { skipUndo: true });
              renderChrome();
              renderSidebar();
              syncSplitPane();
              tree = buildMindmapTree(note, mindmapDepth);
              layoutAndDraw(false);
              viewport.focus({ preventScroll: true });
              return;
            }
          } else if (node.editableKind === "note-line") {
            const r = note.rows.find((item) => item.id === node.rowId);
            if (r) {
              const arr = String(r.notes || "").replace(/\r\n/g, "\n").split("\n");
              if (node.lineIdx >= 0 && node.lineIdx < arr.length) {
                if (nextVal) arr[node.lineIdx] = `${node.rawPrefix || ""}${nextVal}`;
                else arr.splice(node.lineIdx, 1);
                r.notes = arr.join("\n");
              }
            }
          }
          note.updatedAt = Date.now();
          renderCache.clear();
          persistData(note);
          renderChrome();
          renderSidebar();
        }
        tree = buildMindmapTree(note, mindmapDepth);
        layoutAndDraw(false);
        viewport.focus({ preventScroll: true });
      };

      ta.addEventListener("input", syncHeight);
      ta.addEventListener("keydown", (ev) => {
        if (ev.isComposing || ev.keyCode === 229) return;
        ev.stopPropagation();
        if (ev.key === "Enter" && !ev.shiftKey) {
          ev.preventDefault();
          finish(true);
        } else if (ev.key === "Escape") {
          ev.preventDefault();
          finish(false);
        }
      });
      ta.addEventListener("blur", () => finish(true));
    };

    const addChildNode = (node) => {
      if (!node) return;
      const vi = getLang() === "vi";
      recordUndo(vi ? "Thêm nhánh con" : "Add child node");
      mindmapCollapsed.delete(node.id);

      if (node.depth === 0) {
        const newRow = {
          id: createId("r"),
          cue: vi ? "Từ khóa mới" : "New key term",
          notes: "",
          starred: false,
          question: false,
        };
        note.rows.push(newRow);
        pendingEditMatcher = (n) => n.editableKind === "cue" && n.rowId === newRow.id;
      } else if (node.editableKind === "cue") {
        const r = note.rows.find((item) => item.id === node.rowId);
        if (!r) return;
        if (mindmapDepth < 2) {
          mindmapDepth = 2;
          bar.querySelectorAll("[data-mm-depth]").forEach((b) => {
            b.setAttribute("aria-pressed", String(Number(b.dataset.mmDepth) === mindmapDepth));
          });
        }
        const arr = String(r.notes || "").trim()
          ? String(r.notes).replace(/\r\n/g, "\n").split("\n")
          : [];
        const newIdx = arr.length;
        arr.push(`- ${vi ? "Ý mới" : "New bullet"}`);
        r.notes = arr.join("\n");
        pendingEditMatcher = (n) => n.editableKind === "note-line" && n.rowId === r.id && n.lineIdx === newIdx;
      } else if (node.editableKind === "note-line") {
        const r = note.rows.find((item) => item.id === node.rowId);
        if (!r) return;
        mindmapDepth = 5;
        bar.querySelectorAll("[data-mm-depth]").forEach((b) => {
          b.setAttribute("aria-pressed", String(Number(b.dataset.mmDepth) >= 3));
        });
        const arr = String(r.notes || "").replace(/\r\n/g, "\n").split("\n");
        const curLine = arr[node.lineIdx] || "";
        const curIndent = (curLine.match(/^(\s*)/)?.[1] || "").replace(/\t/g, "  ").length;
        const childPrefix = `${" ".repeat(curIndent + 2)}- `;
        const insertAt = node.lineIdx + 1;
        arr.splice(insertAt, 0, `${childPrefix}${vi ? "Ý con mới" : "New sub-bullet"}`);
        r.notes = arr.join("\n");
        pendingEditMatcher = (n) => n.editableKind === "note-line" && n.rowId === r.id && n.lineIdx === insertAt;
      } else {
        return;
      }

      note.updatedAt = Date.now();
      renderCache.clear();
      persistData(note);
      renderSidebar();
      tree = buildMindmapTree(note, mindmapDepth);
      layoutAndDraw(false);
    };

    const addSiblingNode = (node) => {
      if (!node || node.depth === 0) return;
      const vi = getLang() === "vi";
      recordUndo(vi ? "Thêm ý ngang hàng" : "Add sibling node");

      if (node.editableKind === "cue") {
        const rIdx = note.rows.findIndex((item) => item.id === node.rowId);
        if (rIdx < 0) return;
        const newRow = {
          id: createId("r"),
          cue: vi ? "Từ khóa mới" : "New key term",
          notes: "",
          starred: false,
          question: false,
        };
        note.rows.splice(rIdx + 1, 0, newRow);
        pendingEditMatcher = (n) => n.editableKind === "cue" && n.rowId === newRow.id;
      } else if (node.editableKind === "note-line") {
        const r = note.rows.find((item) => item.id === node.rowId);
        if (!r) return;
        const arr = String(r.notes || "").replace(/\r\n/g, "\n").split("\n");
        const curLine = arr[node.lineIdx] || "";
        const curIndent = (curLine.match(/^(\s*)/)?.[1] || "").replace(/\t/g, "  ").length;
        let insertAt = node.lineIdx + 1;
        while (insertAt < arr.length) {
          const l = arr[insertAt];
          if (!l.trim()) break;
          const ind = (l.match(/^(\s*)/)?.[1] || "").replace(/\t/g, "  ").length;
          if (ind <= curIndent) break;
          insertAt++;
        }
        const sibPrefix = node.rawPrefix || `${" ".repeat(curIndent)}- `;
        arr.splice(insertAt, 0, `${sibPrefix}${vi ? "Ý mới" : "New bullet"}`);
        r.notes = arr.join("\n");
        pendingEditMatcher = (n) => n.editableKind === "note-line" && n.rowId === r.id && n.lineIdx === insertAt;
      } else {
        return;
      }

      note.updatedAt = Date.now();
      renderCache.clear();
      persistData(note);
      renderSidebar();
      tree = buildMindmapTree(note, mindmapDepth);
      layoutAndDraw(false);
    };

    const deleteMindmapNode = (node) => {
      if (!node || node.depth === 0) return;
      const vi = getLang() === "vi";
      if (node.editableKind === "cue") {
        const rIdx = note.rows.findIndex((item) => item.id === node.rowId);
        if (rIdx >= 0) {
          recordUndo(vi ? "Xóa ý trên sơ đồ" : "Delete branch");
          note.rows.splice(rIdx, 1);
          if (note.rows.length === 0) {
            note.rows.push({ id: createId("r"), cue: "", notes: "", starred: false, question: false });
          }
        }
      } else if (node.editableKind === "note-line") {
        const r = note.rows.find((item) => item.id === node.rowId);
        if (!r) return;
        recordUndo(vi ? "Xóa nhánh trên sơ đồ" : "Delete bullet");
        const arr = String(r.notes || "").replace(/\r\n/g, "\n").split("\n");
        const curIndent = ((arr[node.lineIdx] || "").match(/^(\s*)/)?.[1] || "").replace(/\t/g, "  ").length;
        let endIdx = node.lineIdx + 1;
        while (endIdx < arr.length) {
          const l = arr[endIdx];
          if (!l.trim()) break;
          const ind = (l.match(/^(\s*)/)?.[1] || "").replace(/\t/g, "  ").length;
          if (ind <= curIndent) break;
          endIdx++;
        }
        arr.splice(node.lineIdx, endIdx - node.lineIdx);
        r.notes = arr.join("\n");
      } else {
        return;
      }
      selectedNode = null;
      focusedNodeEl = null;
      note.updatedAt = Date.now();
      renderCache.clear();
      persistData(note);
      renderSidebar();
      tree = buildMindmapTree(note, mindmapDepth);
      layoutAndDraw(false);
    };

    const getVisibleChildren = (node) => {
      if (!node.children || !node.children.length) return [];
      if (mindmapCollapsed.has(node.id)) return [];
      return node.children;
    };

    const repositionCurrentTree = () => {
      if (!currentNodesList.length) return;
      svg.innerHTML = "";
      currentNodesList.forEach((n) => {
        if (n._el) {
          n._w = Math.ceil(n._el.offsetWidth);
          n._h = Math.ceil(n._el.offsetHeight);
        }
      });

      const H_GAP = 64;
      const V_GAP = 16;
      const BRANCH_GAP = 26;

      const calcSubHeight = (node) => {
        const kids = getVisibleChildren(node);
        if (!kids.length) {
          node._subH = node._h;
          return node._subH;
        }
        const gap = node.depth === 0 ? BRANCH_GAP : V_GAP;
        let total = 0;
        kids.forEach((k, i) => {
          total += calcSubHeight(k);
          if (i > 0) total += gap;
        });
        node._subH = Math.max(node._h, total);
        return node._subH;
      };

      calcSubHeight(tree);

      let maxX = 0;
      let maxY = 0;
      const place = (node, x, yTop) => {
        const yCenter = yTop + node._subH / 2;
        const off = nodeOffsets.get(node.id) || { dx: 0, dy: 0 };
        node._x = x + off.dx;
        node._y = yCenter - node._h / 2 + off.dy;
        node._el.style.left = `${Math.round(node._x)}px`;
        node._el.style.top = `${Math.round(node._y)}px`;
        maxX = Math.max(maxX, node._x + node._w);
        maxY = Math.max(maxY, node._y + node._h);

        const kids = getVisibleChildren(node);
        if (!kids.length) return;
        const gap = node.depth === 0 ? BRANCH_GAP : V_GAP;
        let kidsTotal = 0;
        kids.forEach((k, i) => {
          kidsTotal += k._subH;
          if (i > 0) kidsTotal += gap;
        });
        let cursorY = yCenter - kidsTotal / 2;
        const childX = x + node._w + H_GAP;
        kids.forEach((k) => {
          place(k, childX, cursorY);
          cursorY += k._subH + gap;
        });
      };

      place(tree, 32, 32);
      maxX += 56;
      maxY += 56;
      lastMaxX = maxX;
      lastMaxY = maxY;
      world.style.width = `${Math.ceil(maxX)}px`;
      world.style.height = `${Math.ceil(maxY)}px`;
      svg.setAttribute("width", String(Math.ceil(maxX)));
      svg.setAttribute("height", String(Math.ceil(maxY)));

      redrawEdges();
    };

    const redrawEdges = () => {
      svg.innerHTML = "";
      const drawEdges = (node) => {
        const kids = getVisibleChildren(node);
        const x1 = node._x + node._w;
        const y1 = node._y + node._h / 2;
        kids.forEach((k) => {
          const x2 = k._x;
          const y2 = k._y + k._h / 2;
          const cx = x1 + (x2 - x1) * 0.52;
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("class", "mm-edge");
          path.setAttribute("d", `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`);
          path.setAttribute("stroke", k.branchColor || "var(--accent)");
          path.setAttribute("stroke-width", node.depth === 0 ? "2.4" : node.depth === 1 ? "1.8" : "1.4");
          svg.appendChild(path);
          drawEdges(k);
        });
      };
      drawEdges(tree);
    };

    const layoutAndDraw = (autoFit = false) => {
      world.style.width = "6000px";
      world.style.height = "6000px";
      world.querySelectorAll(".mm-node").forEach((el) => el.remove());
      svg.innerHTML = "";

      const nodesList = [];
      const createDom = (node) => {
        const el = document.createElement("div");
        const cls =
          node.depth === 0
            ? "mm-node mm-node--root"
            : node.depth === 1
            ? "mm-node mm-node--cue"
            : node.depth === 2
            ? "mm-node mm-node--leaf"
            : "mm-node mm-node--sub";
        el.className = cls;
        el._mmNode = node;
        el.style.setProperty("--mm-branch", node.branchColor || "var(--accent)");

        if (node.depth === 0) {
          el.innerHTML = `<div class="mm-node-body">${escapeHtml(node.title)}${node.sub ? `<span class="mm-node-sub">${escapeHtml(node.sub)}</span>` : ""}</div>`;
        } else {
          const badges = [];
          if (node.eqNumber) badges.push(`<span class="tag-pill tag-pill--num">(${escapeHtml(node.eqNumber)})</span>`);
          if (node.starred) badges.push(`<span class="tag-pill tag-pill--star">★</span>`);
          if (node.question) badges.push(`<span class="tag-pill tag-pill--question">?</span>`);
          const badgeHtml = badges.length ? `<span class="mm-node-badges">${badges.join("")}</span>` : "";
          el.innerHTML = `<div class="mm-node-body md-body">${badgeHtml}${node.html}</div>`;
        }

        // Session-only freehand drag for any node (moves node + its visible subtree; Fit resets layout)
        el.addEventListener("pointerdown", (e) => {
          if (e.button !== 0 || e.target.closest(".mm-toggle-btn") || e.target.closest(".mm-inline-input") || e.target.closest(".wikilink-chip")) return;
          e.stopPropagation();
          const startX = e.clientX;
          const startY = e.clientY;
          let moved = false;
          const subtree = [];
          const collectSub = (n) => {
            const off = nodeOffsets.get(n.id) || { dx: 0, dy: 0 };
            subtree.push({ n, origX: n._x, origY: n._y, origDx: off.dx, origDy: off.dy });
            getVisibleChildren(n).forEach(collectSub);
          };
          collectSub(node);

          el.setPointerCapture(e.pointerId);
          const onMove = (ev) => {
            const dx = (ev.clientX - startX) / tf.scale;
            const dy = (ev.clientY - startY) / tf.scale;
            if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 4) {
              moved = true;
              subtree.forEach(({ n }) => n._el && n._el.classList.add("is-dragging"));
            }
            if (!moved) return;
            subtree.forEach(({ n, origX, origY, origDx, origDy }) => {
              n._x = origX + dx;
              n._y = origY + dy;
              nodeOffsets.set(n.id, { dx: origDx + dx, dy: origDy + dy });
              if (n._el) {
                n._el.style.left = `${Math.round(n._x)}px`;
                n._el.style.top = `${Math.round(n._y)}px`;
              }
            });
            redrawEdges();
          };
          const onUp = () => {
            el.removeEventListener("pointermove", onMove);
            el.removeEventListener("pointerup", onUp);
            el.removeEventListener("pointercancel", onUp);
            if (moved) {
              subtree.forEach(({ n }) => n._el && n._el.classList.remove("is-dragging"));
              suppressNextClick = true;
              setTimeout(() => { suppressNextClick = false; }, 0);
            }
          };
          el.addEventListener("pointermove", onMove);
          el.addEventListener("pointerup", onUp);
          el.addEventListener("pointercancel", onUp);
        });

        el.addEventListener("click", (e) => {
          if (suppressNextClick) return;
          if (e.target.closest(".mm-toggle-btn") || e.target.closest(".mm-inline-input")) return;
          e.stopPropagation();
          viewport.focus({ preventScroll: true });
          focusNode(node, true);
        });

        el.addEventListener("dblclick", (e) => {
          if (e.target.closest(".mm-toggle-btn") || e.target.closest(".mm-inline-input")) return;
          e.stopPropagation();
          startInlineEdit(node);
        });

        el.addEventListener("contextmenu", (e) => {
          if (e.target.closest(".mm-inline-input")) return;
          e.preventDefault();
          e.stopPropagation();
          focusNode(node, true);
          const vi = getLang() === "vi";
          const entries = [
            { label: vi ? "Sửa nội dung tại chỗ" : "Edit Inline", kbd: "F2", action: () => startInlineEdit(node) },
            { label: vi ? "+ Thêm nhánh con đằng sau" : "+ Add Child Behind", kbd: "Tab", action: () => addChildNode(node) },
          ];
          if (node.depth >= 1) {
            entries.push({
              label: vi ? "+ Thêm ý ngang hàng" : "+ Add Sibling",
              kbd: "Enter",
              action: () => addSiblingNode(node),
            });
          }
          if (node.editableKind === "cue") {
            const rowObj = note.rows.find((item) => item.id === node.rowId);
            if (rowObj) {
              entries.push({ sep: true });
              entries.push({
                label: rowObj.starred
                  ? (vi ? "Bỏ ★ Trọng tâm" : "Unmark ★ Key")
                  : (vi ? "Đánh dấu ★ Trọng tâm" : "Mark as ★ Key"),
                action: () => {
                  recordUndo(t("undoMarkKey"));
                  rowObj.starred = !rowObj.starred;
                  note.updatedAt = Date.now();
                  persistData(note);
                  renderSidebar();
                  tree = buildMindmapTree(note, mindmapDepth);
                  layoutAndDraw(false);
                },
              });
              entries.push({
                label: rowObj.question
                  ? (vi ? "Bỏ ? Xem lại" : "Unmark ? Review")
                  : (vi ? "Đánh dấu ? Xem lại" : "Mark for ? Review"),
                action: () => {
                  recordUndo(t("undoMarkReview"));
                  rowObj.question = !rowObj.question;
                  note.updatedAt = Date.now();
                  persistData(note);
                  renderSidebar();
                  tree = buildMindmapTree(note, mindmapDepth);
                  layoutAndDraw(false);
                },
              });
            }
          }
          if (node.rowId) {
            entries.push({ sep: true });
            entries.push({
              label: vi ? "Mở ở chế độ Write" : "Open in Write Mode",
              action: () => {
                editingTarget = { rowId: node.rowId, field: node.depth === 1 ? "cue" : "notes" };
                setMode("write");
              },
            });
          }
          if (node.depth >= 1) {
            entries.push({ sep: true });
            entries.push({
              label: vi ? "Xóa nhánh này" : "Delete Branch",
              kbd: "Del",
              danger: true,
              action: () => deleteMindmapNode(node),
            });
          }
          showContextMenu(e.clientX, e.clientY, entries);
        });

        if (node.children && node.children.length > 0 && node.depth >= 1) {
          const collapsed = mindmapCollapsed.has(node.id);
          const tBtn = document.createElement("button");
          tBtn.type = "button";
          tBtn.className = "mm-toggle-btn";
          tBtn.textContent = collapsed ? `+${node.children.length}` : "−";
          tBtn.title = collapsed ? t("mmExpandAll") : t("mmCollapseAll");
          tBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (mindmapCollapsed.has(node.id)) mindmapCollapsed.delete(node.id);
            else mindmapCollapsed.add(node.id);
            layoutAndDraw(false);
          });
          el.appendChild(tBtn);
        }

        world.appendChild(el);
        node._el = el;
        nodesList.push(node);
        getVisibleChildren(node).forEach(createDom);
      };

      createDom(tree);
      currentNodesList = nodesList;
      if (selectedNode && selectedNode.id) {
        const rebind = nodesList.find((n) => n.id === selectedNode.id) || null;
        selectedNode = rebind;
        focusedNodeEl = rebind ? rebind._el : null;
        if (focusedNodeEl) focusedNodeEl.classList.add("is-focused");
      } else {
        focusedNodeEl = null;
      }
      // Resolve wiki-link chip text BEFORE measuring node geometry so edges align cleanly
      updateWikiLinkChipStates(world, note.subjectId, note);
      repositionCurrentTree();

      if (autoFit) {
        fitToView(false);
      } else {
        applyTransform(false);
      }

      if (pendingEditMatcher) {
        const matchNode = nodesList.find(pendingEditMatcher);
        pendingEditMatcher = null;
        if (matchNode) {
          requestAnimationFrame(() => startInlineEdit(matchNode));
        }
      }
    };

    // Keyboard MindNode-style shortcuts when a node is selected on viewport
    viewport.addEventListener("keydown", (e) => {
      if (e.target.closest(".mm-inline-input")) return;
      if (!selectedNode) return;
      if (e.key === "F2") {
        e.preventDefault();
        startInlineEdit(selectedNode);
      } else if (e.key === "Tab" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        addChildNode(selectedNode);
      } else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && selectedNode.depth >= 1) {
        e.preventDefault();
        addSiblingNode(selectedNode);
      } else if ((e.key === "Delete" || e.key === "Backspace") && selectedNode.depth >= 1) {
        e.preventDefault();
        deleteMindmapNode(selectedNode);
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        fitToView(true);
      }
    });

    // Controls
    bar.querySelectorAll("[data-mm-subview]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mindmapSubView = btn.dataset.mmSubview === "graph" ? "graph" : "mindmap";
        renderPaper();
      });
    });
    bar.querySelectorAll("[data-mm-depth]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mindmapDepth = Number(btn.dataset.mmDepth) || 3;
        renderPaper();
      });
    });
    bar.querySelector("#mm-expand").addEventListener("click", () => {
      mindmapCollapsed.clear();
      layoutAndDraw(true);
    });
    bar.querySelector("#mm-collapse").addEventListener("click", () => {
      mindmapCollapsed.clear();
      tree.children.forEach((c) => {
        if (c.children && c.children.length) mindmapCollapsed.add(c.id);
      });
      layoutAndDraw(true);
    });
    const zoomBy = (factor) => {
      const vw = viewport.clientWidth || 720;
      const vh = viewport.clientHeight || 500;
      const next = Math.min(2.0, Math.max(0.3, tf.scale * factor));
      const ratio = next / tf.scale;
      tf.x = vw / 2 - (vw / 2 - tf.x) * ratio;
      tf.y = vh / 2 - (vh / 2 - tf.y) * ratio;
      tf.scale = next;
      applyTransform(true);
    };
    bar.querySelector("#mm-zoom-in").addEventListener("click", () => zoomBy(1.18));
    bar.querySelector("#mm-zoom-out").addEventListener("click", () => zoomBy(1 / 1.18));
    bar.querySelector("#mm-fit").addEventListener("click", () => {
      if (nodeOffsets.size > 0) {
        nodeOffsets.clear();
        repositionCurrentTree();
      }
      fitToView(true);
    });

    // Pan by dragging viewport background (plain click on empty background resets fit, except while closing F2 edit)
    let panDrag = null;
    viewport.addEventListener("pointerdown", (e) => {
      if (isEditingInline) return;
      if (e.button !== 0 || e.target.closest(".mm-toggle-btn") || e.target.closest(".mm-node")) return;
      panDrag = { startX: e.clientX, startY: e.clientY, origX: tf.x, origY: tf.y, moved: false };
      viewport.classList.add("is-panning");
      viewport.setPointerCapture(e.pointerId);
    });
    viewport.addEventListener("pointermove", (e) => {
      if (!panDrag) return;
      const dx = e.clientX - panDrag.startX;
      const dy = e.clientY - panDrag.startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) panDrag.moved = true;
      tf.x = panDrag.origX + dx;
      tf.y = panDrag.origY + dy;
      applyTransform(false);
    });
    const endPan = () => {
      if (panDrag && !panDrag.moved && focusedNodeEl) {
        fitToView(true);
      }
      panDrag = null;
      viewport.classList.remove("is-panning");
    };
    viewport.addEventListener("pointerup", endPan);
    viewport.addEventListener("pointercancel", endPan);

    // Wheel zoom around pointer
    viewport.addEventListener("wheel", (e) => {
      e.preventDefault();
      const rect = viewport.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
      const next = Math.min(2.0, Math.max(0.3, tf.scale * factor));
      const ratio = next / tf.scale;
      tf.x = mx - (mx - tf.x) * ratio;
      tf.y = my - (my - tf.y) * ratio;
      tf.scale = next;
      applyTransform();
    }, { passive: false });

    paper._mindmapFocusNode = (node) => focusNode(node, true, true);
    paper._mindmapExpandAll = () => {
      if (mindmapCollapsed.size === 0) return false;
      mindmapCollapsed.clear();
      layoutAndDraw(false);
      return true;
    };

    requestAnimationFrame(() => layoutAndDraw(true));
  }

  // ---------- Rendering: Cornell Paper ----------
  function updateRowBadgesInDom(rowObj) {
    const paper = document.getElementById("paper");
    const rowEl = paper ? paper.querySelector(`.cornell-row[data-row-id="${rowObj.id}"]`) : null;
    if (!rowEl) return;
    const starBtn = rowEl.querySelector(".row-action-btn.is-star");
    const qBtn = rowEl.querySelector(".row-action-btn.is-question");
    if (starBtn) starBtn.setAttribute("aria-pressed", String(Boolean(rowObj.starred)));
    if (qBtn) qBtn.setAttribute("aria-pressed", String(Boolean(rowObj.question)));
    const badgesWrap = rowEl.querySelector(".row-badges");
    if (badgesWrap) badgesWrap.innerHTML = buildBadgesHtml(rowObj);
  }

  function buildBadgesHtml(row) {
    const parts = [];
    if (row.eqNumber) {
      parts.push(`<span class="tag-pill tag-pill--num">(${escapeHtml(row.eqNumber)})</span>`);
    }
    if (row.starred) {
      parts.push(`<span class="tag-pill tag-pill--star">${escapeHtml(t("badgeStar"))}</span>`);
    }
    if (row.question) {
      parts.push(`<span class="tag-pill tag-pill--question">${escapeHtml(t("badgeQuestion"))}</span>`);
    }
    if (mode === "recall" && rememberedIds.has(row.id)) {
      parts.push(`<span class="tag-pill tag-pill--done">${escapeHtml(t("badgeDone"))}</span>`);
    }
    return parts.join("");
  }

  function rowMatchesFilter(row) {
    if (mode !== "filter") return true;
    if (filterKind === "star") return Boolean(row.starred);
    if (filterKind === "question") return Boolean(row.question);
    return Boolean(row.starred || row.question);
  }

  // ---------- v2.0.0 Features: Wiki-links, Vault Graph, Split View, Study Stats, Book/Anki Export, Zen & Pomodoro ----------
  function closeWikiSuggest() {
    if (typeof activeWikiSuggestCleanup === "function") {
      activeWikiSuggestCleanup();
      activeWikiSuggestCleanup = null;
    }
  }

  function flashAndScrollRow(container, rowId) {
    if (!container || !rowId) return false;
    const rowEl = container.querySelector(`[data-row-id="${CSS.escape(rowId)}"]`);
    if (!rowEl) return false;
    rowEl.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
      inline: "nearest",
    });
    rowEl.classList.remove("is-search-flash");
    void rowEl.offsetWidth;
    rowEl.classList.add("is-search-flash");
    setTimeout(() => rowEl.classList.remove("is-search-flash"), 1900);
    return true;
  }

  function updateWikiLinkChipStates(container, preferredSubjectId = null, currentNote = null) {
    const v2 = getV2();
    if (!v2 || !container) return;
    const ctxNote = currentNote || getActiveNote();
    const ctxSubId = ctxNote ? ctxNote.subjectId : preferredSubjectId;
    let changedText = false;

    container.querySelectorAll(".wikilink-chip[data-wikilink-target]").forEach((btn) => {
      const target = btn.dataset.wikilinkTarget || "";
      const hasAlias = btn.dataset.wikilinkAlias === "1";
      const res = v2.resolveWikiLink(data.notes, data.subjects, target, {
        currentNote: ctxNote,
        preferredSubjectId,
      });
      const isSubject = res.kind === "subject";
      const isMissing = isSubject
        ? !res.subject
        : (!res.note || (Boolean(res.keyTerm) && !res.row));

      btn.classList.toggle("wikilink-chip--subject", isSubject);
      btn.classList.toggle("is-missing", isMissing);

      const subLabel = res.subject ? res.subject.name : (res.subjectName || "");
      const noteLabel = res.note ? (res.note.title || t("untitled")) : (res.noteTitle || target);

      if (isSubject) {
        btn.title = `${subLabel || target} \u00B7 ${t("wikiLinkSubjectHint")}`;
      } else if (res.isSameNote) {
        const curTitle = ctxNote ? (ctxNote.title || t("untitled")) : "";
        btn.title = `${curTitle ? `${curTitle} # ` : "#"}${res.keyTerm} \u00B7 ${t("wikiLinkOpenHint")}`;
      } else {
        const fullPath = `${subLabel ? `${subLabel} / ` : ""}${noteLabel}${res.keyTerm ? ` # ${res.keyTerm}` : ""}`;
        btn.title = `${fullPath} \u00B7 ${t("wikiLinkOpenHint")}`;
      }

      if (!hasAlias) {
        let nextLabel;
        if (isSubject) {
          nextLabel = `\u25EB ${subLabel || target}`;
        } else if (res.isSameNote) {
          nextLabel = `\u21B3 ${res.keyTerm}`;
        } else {
          const targetSubId = res.subject ? res.subject.id : (res.note ? res.note.subjectId : null);
          const isSameSub = Boolean(ctxSubId && targetSubId && ctxSubId === targetSubId);
          const base = (!isSameSub && subLabel) ? `${subLabel} \u203A ${noteLabel}` : noteLabel;
          nextLabel = res.keyTerm ? `\u2197 ${base} \u203A ${res.keyTerm}` : `\u2197 ${base}`;
        }
        if (btn.textContent !== nextLabel) {
          btn.textContent = nextLabel;
          changedText = true;
        }
      } else if (isSubject && !btn.textContent.startsWith("\u25EB ")) {
        const rawAliasText = btn.textContent.replace(/^[\u2197\u21B3\u25EB]\s*/, "");
        const nextLabel = `\u25EB ${rawAliasText}`;
        if (btn.textContent !== nextLabel) {
          btn.textContent = nextLabel;
          changedText = true;
        }
      }
    });

    if (changedText && container.id === "paper" && findState.open && findState.query) {
      runInNoteFind(false);
    }
  }

  function handleWikiLinkClick(e, preferredSubjectId = null, currentNote = null) {
    const btn = e.target.closest(".wikilink-chip[data-wikilink-target]");
    if (!btn) return false;
    const v2 = getV2();
    if (!v2) return false;
    e.preventDefault();
    e.stopPropagation();
    const targetRaw = btn.dataset.wikilinkTarget || "";
    const ctxNote = currentNote || getActiveNote();
    const res = v2.resolveWikiLink(data.notes, data.subjects, targetRaw, {
      currentNote: ctxNote,
      preferredSubjectId,
    });

    // Level 1: Subject-only link [[Subject/]]
    if (res.kind === "subject") {
      if (res.subject) {
        res.subject.collapsed = false;
        const firstNote = sortSubjectNotes(data.notes, res.subject.id, data.noteOrder)[0] || null;
        if (e.ctrlKey || e.metaKey) {
          if (!data.activeNoteId && firstNote) data.activeNoteId = firstNote.id;
          editingTarget = null;
          mode = "mindmap";
          mindmapSubView = "graph";
          vaultGraphScope = "subject";
          vaultGraphSubjectId = res.subject.id;
          persistData();
          renderChrome();
          renderSidebar();
          renderPaper();
          return true;
        }
        if (firstNote) {
          if (mode === "mindmap" || (mode === "recall" && recallView !== "note")) {
            mode = "write";
          }
          selectNote(firstNote.id);
        } else {
          recordUndo(t("newNote"));
          createNewNote(res.subject.id);
        }
        return true;
      }
      if (e.ctrlKey || e.metaKey) {
        showToast(t("wikiLinkEmptySubject"));
        return true;
      }
      const subName = res.subjectName || targetRaw.replace(/\/+$/, "").trim();
      if (!isValidSubjectName(subName)) {
        showToast(t("subjectNameInvalid"));
        return true;
      }
      recordUndo(t("wikiLinkSubjectCreated"));
      const newSub = { id: createId("sub"), name: subName, collapsed: false };
      data.subjects.push(newSub);
      createNewNote(newSub.id);
      showToast(t("wikiLinkSubjectCreated"));
      return true;
    }

    if (res.note) {
      const rowId = res.row ? res.row.id : null;
      if (e.ctrlKey || e.metaKey) {
        if (res.note.id === data.activeNoteId) {
          if (rowId) {
            const needsModeSwitch =
              mode === "mindmap" ||
              (mode === "recall" && recallView !== "note") ||
              (mode === "filter" && !rowMatchesFilter(res.row));
            if (needsModeSwitch) {
              mode = "write";
              renderChrome();
              renderPaper();
            }
            requestAnimationFrame(() => flashAndScrollRow(document.getElementById("paper"), rowId));
          } else {
            showToast(res.keyTerm ? t("wikiLinkTermNotFound") : t("splitSelfWarn"));
          }
        } else {
          openSplitView(res.note.id, rowId);
          if (res.keyTerm && !rowId) showToast(t("wikiLinkTermNotFound"));
        }
        return true;
      }

      let changedMode = false;
      if (mode === "recall" && recallView !== "note") {
        mode = "write";
        changedMode = true;
      }
      if (rowId && (mode === "mindmap" || (mode === "filter" && !rowMatchesFilter(res.row)))) {
        mode = "write";
        changedMode = true;
      }
      if (res.note.id === data.activeNoteId) {
        if (changedMode) {
          renderChrome();
          renderPaper();
        }
        if (rowId) {
          requestAnimationFrame(() => flashAndScrollRow(document.getElementById("paper"), rowId));
        } else if (res.keyTerm) {
          showToast(t("wikiLinkTermNotFound"));
        }
      } else {
        selectNote(res.note.id, rowId);
        if (res.keyTerm && !rowId) showToast(t("wikiLinkTermNotFound"));
      }
      return true;
    }

    if (res.isSameNote) {
      showToast(t("wikiLinkTermNotFound"));
      return true;
    }

    recordUndo(t("wikiLinkMissingCreated"));
    let targetSubId = res.subject ? res.subject.id : null;
    if (!targetSubId && res.subjectName) {
      if (!isValidSubjectName(res.subjectName)) {
        showToast(t("subjectNameInvalid"));
        return true;
      }
      const newSub = { id: createId("sub"), name: res.subjectName, collapsed: false };
      data.subjects.push(newSub);
      targetSubId = newSub.id;
    }
    if (!targetSubId) {
      targetSubId = preferredSubjectId || getActiveNote()?.subjectId || data.subjects[0]?.id;
    }
    createNewNote(targetSubId, res.noteTitle || targetRaw, res.keyTerm || "");
    showToast(t("wikiLinkMissingCreated"));
    return true;
  }

  let pendingTitleRenameFlush = null;
  let pendingCueRenameFlush = null;

  function clearPendingRenameFlushes() {
    pendingTitleRenameFlush = null;
    pendingCueRenameFlush = null;
  }

  function isValidSubjectName(name) {
    const clean = String(name || "").trim();
    if (!clean) return false;
    if (/[\[\]|\r\n]/.test(clean)) return false;
    if (clean.startsWith("/") || clean.endsWith("/")) return false;
    return true;
  }

  function commitNoteMoveToSubject(note, targetSubjectId, options = {}) {
    const v2 = getV2();
    if (!v2 || !note || !targetSubjectId || note.subjectId === targetSubjectId) return 0;
    if (!options.skipUndo) recordUndo(t("undoMoveNote"));
    const res = v2.rewriteWikiLinksForNoteMove(data.notes, data.subjects, note.id, targetSubjectId, {
      nowMs: null,
    });
    if (res.replacements > 0) {
      markNotesDirty(res.changedNoteIds);
      renderCache.clear();
      showToast(`${t("wikiLinksUpdated")}: ${res.replacements}`);
    }
    return res.replacements;
  }

  function commitNoteTitleRename(note, oldTitle, newTitle, options = {}) {
    const v2 = getV2();
    if (!v2 || !note) return 0;
    const oldClean = String(oldTitle || "").trim();
    const newClean = String(newTitle || "").trim();
    const oldKey = v2.normalizeTitleKey(oldClean);
    const newKey = v2.normalizeTitleKey(newClean);
    if (!oldKey || !newKey || oldKey === newKey) return 0;
    if (/[\]|\r\n]/.test(newClean)) return 0;

    if (!options.skipUndo) recordUndo(t("wikiLinksUpdated"));
    const res = v2.rewriteWikiLinksForRename(data.notes, oldClean, newClean, Date.now(), {
      subjects: data.subjects,
      noteId: note.id,
      updatedAtBeforeEdit: options.updatedAtBeforeEdit,
      bumpUpdatedAt: false,
    });
    if (res.replacements > 0) {
      markNotesDirty(res.changedNoteIds);
      renderCache.clear();
      persistData(note);
      if (typeof options.onSelfChanged === "function" && res.changedNoteIds.includes(note.id)) {
        options.onSelfChanged();
      }
      // Defer sidebar rebuild so an in-progress sidebar click/drag isn't torn down mid-event
      setTimeout(() => {
        renderSidebar();
        syncSplitPane();
      }, 0);
      showToast(`${t("wikiLinksUpdated")}: ${res.replacements}`);
    }
    return res.replacements;
  }

  function commitKeyTermRename(note, row, oldCue, newCue, options = {}) {
    const v2 = getV2();
    if (!v2 || !note || !row) return 0;
    const oldClean = v2.formatKeyTermText(oldCue);
    const newClean = v2.formatKeyTermText(newCue);
    if (!oldClean || !newClean || v2.normalizeTitleKey(oldClean) === v2.normalizeTitleKey(newClean)) {
      return 0;
    }
    if (!options.skipUndo) recordUndo(t("wikiLinksUpdated"));
    const res = v2.rewriteWikiLinksForKeyTermRename(
      data.notes,
      data.subjects,
      note.id,
      row.id,
      oldCue,
      newCue,
      { nowMs: null }
    );
    if (res.replacements > 0) {
      markNotesDirty(res.changedNoteIds);
      renderCache.clear();
      persistData(note);
      setTimeout(() => {
        syncSplitPane();
      }, 0);
      showToast(`${t("wikiLinksUpdated")}: ${res.replacements}`);
    }
    return res.replacements;
  }

  function buildBacklinksSection(note) {
    const v2 = getV2();
    if (!v2 || !note) return null;
    const items = v2.computeBacklinks(data.notes, note, data.subjects);
    if (!items.length) return null;

    const section = document.createElement("section");
    section.className = "backlinks-section";
    const header = document.createElement("div");
    header.className = "backlinks-header";
    header.textContent = `${t("backlinksTitle")} (${items.length})`;
    section.appendChild(header);

    const list = document.createElement("div");
    list.className = "backlinks-list";
    items.forEach((item) => {
      const sub = getSubject(item.note.subjectId);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "backlink-item";
      btn.title = t("wikiLinkOpenHint");
      btn.innerHTML = `
        <span class="backlink-item-top">
          <span class="backlink-item-title">${escapeHtml(item.note.title || t("untitled"))}</span>
          ${sub ? `<span class="backlink-item-sub">${escapeHtml(sub.name)}</span>` : ""}
        </span>
        ${item.snippet ? `<span class="backlink-item-snippet">${escapeHtml(item.snippet)}</span>` : ""}
      `;
      btn.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          openSplitView(item.note.id);
          return;
        }
        if (mode === "recall" && recallView !== "note") mode = "write";
        selectNote(item.note.id);
        if (item.rowId) {
          requestAnimationFrame(() => {
            const paper = document.getElementById("paper");
            const rowEl = paper ? paper.querySelector(`.cornell-row[data-row-id="${CSS.escape(item.rowId)}"]`) : null;
            if (!rowEl) return;
            rowEl.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center", inline: "nearest" });
            rowEl.classList.remove("is-search-flash");
            void rowEl.offsetWidth;
            rowEl.classList.add("is-search-flash");
            setTimeout(() => rowEl.classList.remove("is-search-flash"), 1900);
          });
        }
      });
      list.appendChild(btn);
    });
    section.appendChild(list);
    return section;
  }

  function attachWikiLinkAutocomplete(ta, note, row, field) {
    let popEl = null;
    let matches = [];
    let itemButtons = [];
    let activeIdx = 0;
    let matchStart = -1;
    let blurTimer = null;
    let cachedIndex = null;

    const cancelBlurTimer = () => {
      if (blurTimer) {
        clearTimeout(blurTimer);
        blurTimer = null;
      }
    };

    const ensureIndex = () => {
      if (cachedIndex) return cachedIndex;
      const v2 = getV2();
      const subById = new Map();
      const subjects = data.subjects
        .filter((s) => s && String(s.name || "").trim())
        .map((s) => {
          subById.set(s.id, s);
          return { id: s.id, name: s.name, lower: s.name.toLowerCase() };
        });

      const notes = data.notes
        .filter(Boolean)
        .map((n) => {
          const sub = subById.get(n.subjectId);
          const subName = sub ? sub.name : "";
          const title = n.title || t("untitled");
          const fullPath = subName ? `${subName}/${n.title || ""}` : (n.title || "");
          return {
            id: n.id,
            subjectId: n.subjectId,
            subName,
            subLower: subName.toLowerCase(),
            title: n.title || "",
            displayTitle: title,
            titleLower: String(n.title || "").toLowerCase(),
            fullLower: fullPath.toLowerCase(),
            updatedAt: Number(n.updatedAt) || 0,
          };
        });

      const terms = [];
      for (const n of data.notes) {
        if (!n || !Array.isArray(n.rows)) continue;
        const sub = subById.get(n.subjectId);
        const subName = sub ? sub.name : "";
        const subLower = subName.toLowerCase();
        const noteTitle = n.title || "";
        const noteLower = noteTitle.toLowerCase();
        const isSameNote = n.id === note.id;
        const seen = new Set();
        for (const r of n.rows) {
          if (!r) continue;
          if (isSameNote && row && r.id === row.id && field === "cue") continue;
          const cleanCue = v2 && typeof v2.formatKeyTermText === "function"
            ? v2.formatKeyTermText(r.cue)
            : String(r.cue || "").trim();
          if (!cleanCue) continue;
          const termLower = cleanCue.toLowerCase();
          if (seen.has(termLower)) continue;
          seen.add(termLower);
          const insertValue = isSameNote
            ? `#${cleanCue}`
            : (subName ? `${subName}/${noteTitle}#${cleanCue}` : `${noteTitle}#${cleanCue}`);
          const subLabel = isSameNote
            ? t("wikiSuggestThisNote")
            : (subName ? `${subName} \u203A ${noteTitle || t("untitled")}` : (noteTitle || t("untitled")));
          terms.push({
            noteId: n.id,
            subjectId: n.subjectId,
            isSameNote,
            cleanCue,
            termLower,
            noteLower,
            subLower,
            subName,
            noteTitle,
            updatedAt: Number(n.updatedAt) || 0,
            insertValue,
            subLabel,
          });
        }
      }

      cachedIndex = { subjects, notes, terms };
      return cachedIndex;
    };

    const hide = () => {
      cancelBlurTimer();
      if (popEl) {
        popEl.remove();
        popEl = null;
      }
      matches = [];
      itemButtons = [];
      activeIdx = 0;
      matchStart = -1;
      cachedIndex = null;
      if (activeWikiSuggestCleanup === hide) activeWikiSuggestCleanup = null;
    };

    const updateActiveItem = () => {
      itemButtons.forEach((btn, i) => {
        const isSel = i === activeIdx;
        btn.classList.toggle("is-active", isSel);
        btn.setAttribute("aria-selected", String(isSel));
      });
      const activeBtn = itemButtons[activeIdx];
      if (activeBtn) {
        activeBtn.scrollIntoView({ block: "nearest" });
      }
      if (activeIdx === 0 && popEl) {
        popEl.scrollTop = 0;
      }
    };

    const insertSelection = (entry) => {
      if (!entry || matchStart < 0) return;
      const caret = ta.selectionStart;
      const before = ta.value.slice(0, matchStart);
      const after = ta.value.slice(caret);
      const hasClose = after.startsWith("]]") || after.startsWith("|");
      const closeSuffix = hasClose ? "" : "]]";
      const insertText = `[[${entry.insertValue || ""}${closeSuffix}`;
      const editKey = `edit:${note.id}:${row ? row.id : "summary"}:${field}`;
      recordUndo(t("undoInsertSnippet"), editKey);
      ta.value = before + insertText + after;
      const nextPos = before.length + insertText.length + (after.startsWith("]]") ? 2 : 0);
      ta.selectionStart = ta.selectionEnd = nextPos;
      const savedVal = typeof ta._restoreEmbeds === "function" ? ta._restoreEmbeds(ta.value) : ta.value;
      if (field === "summary") note.summary = savedVal;
      else row[field] = savedVal;
      note.updatedAt = Date.now();
      autoResize(ta);
      if (typeof ta._refreshImageStrip === "function") ta._refreshImageStrip();
      persistData(note);
      hide();
      ta.focus();
    };

    const renderPopover = () => {
      if (!matches.length) {
        hide();
        return;
      }
      if (activeWikiSuggestCleanup && activeWikiSuggestCleanup !== hide) {
        closeWikiSuggest();
      }
      if (!popEl) {
        popEl = document.createElement("div");
        popEl.className = "wikilink-suggest";
        popEl.setAttribute("role", "listbox");
        popEl.addEventListener("mousedown", (e) => e.preventDefault());
        document.body.appendChild(popEl);
      }
      activeWikiSuggestCleanup = hide;
      popEl.innerHTML = "";
      itemButtons = [];
      let lastSection = "";

      matches.forEach((entry, idx) => {
        if (entry.section && entry.section !== lastSection) {
          lastSection = entry.section;
          const secEl = document.createElement("div");
          secEl.className = "wikilink-suggest-section";
          secEl.setAttribute("role", "presentation");
          secEl.setAttribute("aria-hidden", "true");
          secEl.textContent =
            lastSection === "subjects"
              ? t("wikiSuggestSectionSubjects")
              : lastSection === "notes"
              ? t("wikiSuggestSectionNotes")
              : t("wikiSuggestSectionTerms");
          popEl.appendChild(secEl);
        }

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `wikilink-suggest-item${idx === activeIdx ? " is-active" : ""}`;
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", String(idx === activeIdx));
        if (entry.kind === "term") {
          btn.innerHTML = `<span class="wikilink-suggest-label"><span class="wikilink-suggest-hash" aria-hidden="true">#</span>${escapeHtml(entry.label)}</span><span class="wikilink-suggest-sub">${escapeHtml(entry.sub)}</span>`;
        } else if (entry.kind === "subject") {
          btn.innerHTML = `<span class="wikilink-suggest-label">\u25EB ${escapeHtml(entry.label)}</span>${entry.sub ? `<span class="wikilink-suggest-sub">${escapeHtml(entry.sub)}</span>` : ""}`;
        } else {
          btn.innerHTML = `<span class="wikilink-suggest-label">${escapeHtml(entry.label)}</span>${entry.sub ? `<span class="wikilink-suggest-sub">${escapeHtml(entry.sub)}</span>` : ""}`;
        }
        btn.addEventListener("click", () => insertSelection(entry));
        popEl.appendChild(btn);
        itemButtons.push(btn);
      });

      const rect = ta.getBoundingClientRect();
      const popW = Math.min(380, Math.max(240, rect.width));
      const left = Math.max(12, Math.min(window.innerWidth - popW - 12, rect.left));
      const spaceBelow = window.innerHeight - rect.bottom;
      popEl.style.width = `${Math.round(popW)}px`;
      popEl.style.left = `${Math.round(left)}px`;
      if (spaceBelow < 220 && rect.top > 240) {
        const bottomPx = Math.max(12, Math.round(window.innerHeight - rect.top + 6));
        popEl.style.top = "auto";
        popEl.style.bottom = `${bottomPx}px`;
        popEl.style.maxHeight = `${Math.max(120, Math.min(260, rect.top - 18))}px`;
      } else {
        const topPx = Math.max(12, Math.min(window.innerHeight - 140, Math.round(rect.bottom + 6)));
        popEl.style.bottom = "auto";
        popEl.style.top = `${topPx}px`;
        popEl.style.maxHeight = `${Math.max(120, Math.min(260, window.innerHeight - topPx - 12))}px`;
      }
      updateActiveItem();
    };

    const refresh = () => {
      cancelBlurTimer();
      const caret = ta.selectionStart;
      const before = ta.value.slice(0, caret);
      const m = before.match(/\[\[([^\]|\n]*)$/);
      if (!m) {
        hide();
        return;
      }
      const rawQuery = m[1];
      const query = rawQuery.trim().toLowerCase();
      matchStart = m.index;
      const activeSubId = note.subjectId;
      const v2 = getV2();
      const idx = ensureIndex();

      const mapSubject = (s) => ({
        section: "subjects",
        kind: "subject",
        insertValue: `${s.name}/`,
        label: s.name,
        sub: t("wikiSuggestSectionSubjects"),
      });
      const mapNote = (n) => ({
        section: "notes",
        kind: "note",
        insertValue: n.subName ? `${n.subName}/${n.title}` : n.title,
        label: n.displayTitle,
        sub: n.subName,
      });
      const mapTerm = (tm) => ({
        section: "terms",
        kind: "term",
        insertValue: tm.insertValue,
        label: tm.cleanCue,
        sub: tm.subLabel,
      });

      if (rawQuery.startsWith("#")) {
        const termQ = rawQuery.slice(1).trim().toLowerCase();
        matches = idx.terms
          .filter((tm) => tm.isSameNote && (!termQ || tm.termLower.includes(termQ)))
          .sort((a, b) => {
            const ap = termQ && a.termLower.startsWith(termQ) ? 1 : 0;
            const bp = termQ && b.termLower.startsWith(termQ) ? 1 : 0;
            return bp - ap;
          })
          .slice(0, 10)
          .map(mapTerm);
      } else if (rawQuery.includes("#")) {
        // Resolve path before '#' (supports Subject/Note#, Note#, and C# Basics#)
        let noteCandidates = [];
        let termQ = "";
        const hashPositions = [];
        for (let i = 0; i < rawQuery.length; i++) {
          if (rawQuery[i] === "#") hashPositions.push(i);
        }
        let resolvedDirect = null;
        for (let k = hashPositions.length - 1; k >= 0; k--) {
          const pathPart = rawQuery.slice(0, hashPositions[k]).trim();
          const tq = rawQuery.slice(hashPositions[k] + 1).trim().toLowerCase();
          if (!pathPart) continue;
          const r = v2 ? v2.resolveWikiLink(data.notes, data.subjects, pathPart, { currentNote: note, preferredSubjectId: activeSubId }) : null;
          if (r && r.kind !== "subject" && r.note) {
            resolvedDirect = { noteId: r.note.id, termQ: tq };
            break;
          }
        }
        if (resolvedDirect) {
          noteCandidates = [resolvedDirect.noteId];
          termQ = resolvedDirect.termQ;
        } else {
          const firstHash = hashPositions[0];
          const pathLower = rawQuery.slice(0, firstHash).trim().toLowerCase();
          termQ = rawQuery.slice(firstHash + 1).trim().toLowerCase();
          noteCandidates = idx.notes
            .filter((n) => !pathLower || n.fullLower.includes(pathLower) || n.titleLower.includes(pathLower))
            .sort((a, b) => {
              const ap = pathLower && a.titleLower.startsWith(pathLower) ? 1 : 0;
              const bp = pathLower && b.titleLower.startsWith(pathLower) ? 1 : 0;
              if (ap !== bp) return bp - ap;
              const as = a.subjectId === activeSubId ? 1 : 0;
              const bs = b.subjectId === activeSubId ? 1 : 0;
              if (as !== bs) return bs - as;
              return b.updatedAt - a.updatedAt;
            })
            .slice(0, 3)
            .map((n) => n.id);
        }
        const candSet = new Set(noteCandidates);
        matches = idx.terms
          .filter((tm) => candSet.has(tm.noteId) && (!termQ || tm.termLower.includes(termQ)))
          .sort((a, b) => {
            const ap = termQ && a.termLower.startsWith(termQ) ? 1 : 0;
            const bp = termQ && b.termLower.startsWith(termQ) ? 1 : 0;
            if (ap !== bp) return bp - ap;
            return b.updatedAt - a.updatedAt;
          })
          .slice(0, 10)
          .map(mapTerm);
      } else if (rawQuery.includes("/")) {
        // Match known subject prefix first, else prefix match on subject names
        let matchedSub = null;
        let rest = "";
        const sortedSubs = [...idx.subjects].sort((a, b) => b.lower.length - a.lower.length);
        for (const s of sortedSubs) {
          if (query.startsWith(`${s.lower}/`)) {
            matchedSub = s;
            rest = rawQuery.trim().slice(s.name.length + 1).trim().toLowerCase();
            break;
          }
        }
        if (!matchedSub) {
          const slashIdx = rawQuery.indexOf("/");
          const subPrefix = rawQuery.slice(0, slashIdx).trim().toLowerCase();
          rest = rawQuery.slice(slashIdx + 1).trim().toLowerCase();
          matchedSub = sortedSubs.find((s) => s.lower === subPrefix) || sortedSubs.find((s) => s.lower.startsWith(subPrefix)) || null;
        }
        if (matchedSub) {
          const subNotes = idx.notes
            .filter((n) => n.subjectId === matchedSub.id && (!rest || n.titleLower.includes(rest)))
            .sort((a, b) => {
              const ap = rest && a.titleLower.startsWith(rest) ? 1 : 0;
              const bp = rest && b.titleLower.startsWith(rest) ? 1 : 0;
              if (ap !== bp) return bp - ap;
              return b.updatedAt - a.updatedAt;
            })
            .slice(0, 6)
            .map(mapNote);
          const subTerms = idx.terms
            .filter((tm) => tm.subjectId === matchedSub.id && (!rest || tm.termLower.includes(rest) || tm.noteLower.includes(rest)))
            .sort((a, b) => {
              const ap = rest && a.termLower.startsWith(rest) ? 1 : 0;
              const bp = rest && b.termLower.startsWith(rest) ? 1 : 0;
              if (ap !== bp) return bp - ap;
              return b.updatedAt - a.updatedAt;
            })
            .slice(0, 6)
            .map(mapTerm);
          matches = subNotes.length || subTerms.length
            ? [...subNotes, ...subTerms]
            : [mapSubject(matchedSub)];
        } else {
          matches = [];
        }
      } else {
        // Plain grouped query across Subjects, Notes, and Key Terms (full-path substring matching)
        const subjectMatches = idx.subjects
          .filter((s) => !query || s.lower.includes(query))
          .sort((a, b) => {
            const ap = query && a.lower.startsWith(query) ? 1 : 0;
            const bp = query && b.lower.startsWith(query) ? 1 : 0;
            if (ap !== bp) return bp - ap;
            return a.name.localeCompare(b.name);
          })
          .slice(0, 3)
          .map(mapSubject);

        const noteMatches = idx.notes
          .filter((n) => n.id !== note.id && (!query || n.titleLower.includes(query) || n.subLower.includes(query)))
          .sort((a, b) => {
            const ap = query && a.titleLower.startsWith(query) ? 1 : 0;
            const bp = query && b.titleLower.startsWith(query) ? 1 : 0;
            if (ap !== bp) return bp - ap;
            const as = a.subjectId === activeSubId ? 1 : 0;
            const bs = b.subjectId === activeSubId ? 1 : 0;
            if (as !== bs) return bs - as;
            return b.updatedAt - a.updatedAt;
          })
          .slice(0, 6)
          .map(mapNote);

        let termMatches = [];
        if (!query) {
          const localTerms = idx.terms.filter((tm) => tm.isSameNote).slice(0, 4);
          const otherTerms = idx.terms
            .filter((tm) => !tm.isSameNote)
            .sort((a, b) => b.updatedAt - a.updatedAt)
            .slice(0, 4);
          termMatches = [...localTerms, ...otherTerms].map(mapTerm);
        } else {
          termMatches = idx.terms
            .filter((tm) => tm.termLower.includes(query) || tm.noteLower.includes(query) || tm.subLower.includes(query))
            .map((tm) => {
              let rank = 0;
              if (tm.termLower.startsWith(query)) rank = 5;
              else if (tm.termLower.includes(query)) rank = 4;
              else if (tm.noteLower.startsWith(query)) rank = 3;
              else if (tm.noteLower.includes(query)) rank = 2;
              else rank = 1;
              return { tm, rank };
            })
            .sort((a, b) => {
              if (a.rank !== b.rank) return b.rank - a.rank;
              if (a.tm.isSameNote !== b.tm.isSameNote) return a.tm.isSameNote ? -1 : 1;
              return b.tm.updatedAt - a.tm.updatedAt;
            })
            .slice(0, 6)
            .map((x) => mapTerm(x.tm));
        }

        matches = [...subjectMatches, ...noteMatches, ...termMatches];
      }

      activeIdx = 0;
      renderPopover();
    };

    ta._acHandleKey = (e) => {
      if (!popEl || !matches.length) return false;
      if (e.isComposing || e.keyCode === 229) return false;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % matches.length;
        updateActiveItem();
        return true;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + matches.length) % matches.length;
        updateActiveItem();
        return true;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        insertSelection(matches[activeIdx]);
        return true;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        hide();
        return true;
      }
      return false;
    };

    ta.addEventListener("input", refresh);
    ta.addEventListener("keyup", (e) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      refresh();
    });
    ta.addEventListener("click", refresh);
    ta.addEventListener("blur", (e) => {
      if (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".wikilink-suggest")) return;
      cancelBlurTimer();
      blurTimer = setTimeout(hide, 120);
    });
  }

  function renderVaultGraphView(paper, note) {
    const v2 = getV2();
    const shell = document.createElement("div");
    shell.className = "mindmap-shell";

    const scopeSubId = vaultGraphScope === "subject" ? (vaultGraphSubjectId || note.subjectId) : null;
    const scopedSub = scopeSubId ? getSubject(scopeSubId) : null;
    const graph = v2 ? v2.buildVaultGraph(data.notes, data.subjects, scopeSubId) : { nodes: [], edges: [] };

    const bar = document.createElement("div");
    bar.className = "mindmap-toolbar";
    bar.innerHTML = `
      <div class="mindmap-toolbar-group">
        <div class="segmented" role="group" aria-label="Mindmap view">
          <button type="button" data-mm-subview="mindmap" aria-pressed="false">${escapeHtml(t("mindmapTabNote"))}</button>
          <button type="button" data-mm-subview="graph" aria-pressed="true">${escapeHtml(t("mindmapTabGraph"))}</button>
        </div>
        <div class="segmented" role="group" aria-label="Graph scope">
          <button type="button" data-vg-scope="subject" aria-pressed="${vaultGraphScope === "subject"}">${escapeHtml(t("vaultScopeSubject"))}</button>
          <button type="button" data-vg-scope="all" aria-pressed="${vaultGraphScope === "all"}">${escapeHtml(t("vaultScopeAll"))}</button>
        </div>
        <span class="vg-meta">${vaultGraphScope === "subject" && scopedSub ? `${escapeHtml(scopedSub.name)} \u00B7 ` : ""}${graph.nodes.length} ${escapeHtml(t("vaultGraphNodesCount"))} · ${graph.edges.length} ${escapeHtml(t("vaultGraphLinksCount"))}</span>
      </div>
      <div class="mindmap-toolbar-group">
        <button type="button" class="btn btn--neutral btn--compact" id="vg-zoom-out" aria-label="Zoom out">−</button>
        <span class="mindmap-zoom-label" id="vg-zoom-label">100%</span>
        <button type="button" class="btn btn--neutral btn--compact" id="vg-zoom-in" aria-label="Zoom in">+</button>
        <button type="button" class="btn btn--tinted btn--compact" id="vg-fit">${escapeHtml(t("mmFit"))}</button>
      </div>
    `;

    const viewport = document.createElement("div");
    viewport.className = "mindmap-viewport";
    viewport.tabIndex = 0;

    bar.querySelectorAll("[data-mm-subview]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mindmapSubView = btn.dataset.mmSubview === "graph" ? "graph" : "mindmap";
        renderPaper();
      });
    });
    bar.querySelectorAll("[data-vg-scope]").forEach((btn) => {
      btn.addEventListener("click", () => {
        vaultGraphScope = btn.dataset.vgScope === "all" ? "all" : "subject";
        vaultGraphSubjectId = null;
        renderPaper();
      });
    });

    shell.append(bar, viewport);
    paper.appendChild(shell);

    if (!graph.nodes.length) {
      viewport.innerHTML = `<div class="vg-empty">${escapeHtml(t("vaultGraphEmpty"))}</div>`;
      return;
    }

    const laidOut = v2.computeForceGraphLayout(graph.nodes, graph.edges, 960, 560);
    const canvasW = laidOut.width || 960;
    const canvasH = laidOut.height || 560;
    const posMap = new Map(laidOut.map((n) => [n.id, n]));

    const world = document.createElement("div");
    world.className = "mindmap-world";
    world.style.width = `${canvasW}px`;
    world.style.height = `${canvasH}px`;

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "vg-svg");
    svg.setAttribute("width", String(canvasW));
    svg.setAttribute("height", String(canvasH));
    svg.setAttribute("viewBox", `0 0 ${canvasW} ${canvasH}`);

    const edgeEls = [];
    const neighborsById = new Map(laidOut.map((n) => [n.id, new Set([n.id])]));
    graph.edges.forEach((edge) => {
      const a = posMap.get(edge.source);
      const b = posMap.get(edge.target);
      if (!a || !b) return;
      neighborsById.get(a.id).add(b.id);
      neighborsById.get(b.id).add(a.id);
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("class", `vg-edge${edge.bidirectional ? " is-bidirectional" : ""}`);
      line.setAttribute("x1", String(a.x));
      line.setAttribute("y1", String(a.y));
      line.setAttribute("x2", String(b.x));
      line.setAttribute("y2", String(b.y));
      line.dataset.src = a.id;
      line.dataset.dst = b.id;
      svg.appendChild(line);
      edgeEls.push(line);
    });
    world.appendChild(svg);

    const nodeEls = [];
    const applyHover = (focusId) => {
      if (!focusId) {
        nodeEls.forEach((el) => el.classList.remove("is-dimmed", "is-neighbor"));
        edgeEls.forEach((el) => el.classList.remove("is-dimmed", "is-highlight"));
        return;
      }
      const nbs = neighborsById.get(focusId) || new Set([focusId]);
      nodeEls.forEach((el) => {
        const nid = el.dataset.vgNodeId;
        el.classList.toggle("is-dimmed", !nbs.has(nid));
        el.classList.toggle("is-neighbor", nbs.has(nid) && nid !== focusId);
      });
      edgeEls.forEach((el) => {
        const hit = el.dataset.src === focusId || el.dataset.dst === focusId;
        el.classList.toggle("is-highlight", hit);
        el.classList.toggle("is-dimmed", !hit);
      });
    };

    laidOut.forEach((n) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `vg-node${n.id === note.id ? " is-current" : ""}`;
      btn.dataset.vgNodeId = n.id;
      btn._vgNode = n;
      btn.textContent = n.title || t("untitled");
      btn.title = n.title || t("untitled");
      const sizePx = Math.min(15, 12 + Math.min(3, Math.floor((n.degree || 0) / 2)));
      btn.style.fontSize = `${sizePx}px`;
      btn.style.left = `${n.x}px`;
      btn.style.top = `${n.y}px`;
      btn.style.setProperty("--vg-color", MINDMAP_BRANCH_COLORS[(n.colorIndex || 0) % MINDMAP_BRANCH_COLORS.length]);
      btn.addEventListener("pointerenter", () => applyHover(n.id));
      btn.addEventListener("pointerleave", () => applyHover(null));
      btn.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        mode = "write";
        selectNote(n.id);
      });
      btn.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        e.stopPropagation();
        showContextMenu(e.clientX, e.clientY, [
          {
            label: t("vaultGraphCtxOpen"),
            action: () => {
              mode = "write";
              selectNote(n.id);
            },
          },
          {
            label: t("vaultGraphCtxSplit"),
            action: () => openSplitView(n.id),
          },
        ]);
      });
      world.appendChild(btn);
      nodeEls.push(btn);
    });

    viewport.appendChild(world);

    const tf = { x: 0, y: 0, scale: 1 };
    let animTimer = null;
    const zoomLabel = bar.querySelector("#vg-zoom-label");
    const applyTransform = (animate = false) => {
      clearTimeout(animTimer);
      if (animate) {
        world.classList.add("is-animating");
        animTimer = setTimeout(() => world.classList.remove("is-animating"), 260);
      } else {
        world.classList.remove("is-animating");
      }
      world.style.transform = `translate(${tf.x}px, ${tf.y}px) scale(${tf.scale})`;
      if (zoomLabel) zoomLabel.textContent = `${Math.round(tf.scale * 100)}%`;
    };
    const fitToView = (animate = false) => {
      const vw = viewport.clientWidth || 720;
      const vh = viewport.clientHeight || 500;
      const scale = Math.min(1.15, Math.max(0.32, Math.min((vw - 48) / canvasW, (vh - 48) / canvasH)));
      tf.scale = scale;
      tf.x = (vw - canvasW * scale) / 2;
      tf.y = (vh - canvasH * scale) / 2;
      applyTransform(animate);
    };
    const zoomBy = (factor) => {
      const vw = viewport.clientWidth || 720;
      const vh = viewport.clientHeight || 500;
      const next = Math.min(2.0, Math.max(0.3, tf.scale * factor));
      const ratio = next / tf.scale;
      tf.x = vw / 2 - (vw / 2 - tf.x) * ratio;
      tf.y = vh / 2 - (vh / 2 - tf.y) * ratio;
      tf.scale = next;
      applyTransform(true);
    };
    bar.querySelector("#vg-zoom-in").addEventListener("click", () => zoomBy(1.18));
    bar.querySelector("#vg-zoom-out").addEventListener("click", () => zoomBy(1 / 1.18));
    bar.querySelector("#vg-fit").addEventListener("click", () => fitToView(true));

    let panDrag = null;
    viewport.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest(".vg-node")) return;
      panDrag = { startX: e.clientX, startY: e.clientY, origX: tf.x, origY: tf.y };
      viewport.classList.add("is-panning");
      viewport.setPointerCapture(e.pointerId);
    });
    viewport.addEventListener("pointermove", (e) => {
      if (!panDrag) return;
      tf.x = panDrag.origX + (e.clientX - panDrag.startX);
      tf.y = panDrag.origY + (e.clientY - panDrag.startY);
      applyTransform(false);
    });
    const endPan = () => {
      panDrag = null;
      viewport.classList.remove("is-panning");
    };
    viewport.addEventListener("pointerup", endPan);
    viewport.addEventListener("pointercancel", endPan);
    viewport.addEventListener("wheel", (e) => {
      e.preventDefault();
      const rect = viewport.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
      const next = Math.min(2.0, Math.max(0.3, tf.scale * factor));
      const ratio = next / tf.scale;
      tf.x = mx - (mx - tf.x) * ratio;
      tf.y = my - (my - tf.y) * ratio;
      tf.scale = next;
      applyTransform(false);
    }, { passive: false });

    paper._vaultGraphFocusNode = (n) => {
      if (!n) return;
      const vw = viewport.clientWidth || 720;
      const vh = viewport.clientHeight || 500;
      tf.scale = Math.max(tf.scale, 1.05);
      tf.x = Math.round(vw / 2 - n.x * tf.scale);
      tf.y = Math.round(vh / 2 - n.y * tf.scale);
      applyTransform(true);
      applyHover(n.id);
    };

    requestAnimationFrame(() => fitToView(false));
  }

  // ---------- Split View (Read-Only Reference Pane) ----------
  function applySplitRatio() {
    const layout = document.getElementById("split-layout");
    if (!layout) return;
    const raw = Number(ui.splitRatio);
    const ratio = Number.isFinite(raw) ? Math.min(0.72, Math.max(0.28, raw)) : 0.5;
    layout.style.setProperty("--split-ratio", String(ratio));
    const resizer = document.getElementById("split-resizer");
    if (resizer) resizer.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
  }

  function syncSplitPane() {
    if (!splitNoteId) return;
    if (splitNoteId === data.activeNoteId || !data.notes.some((n) => n.id === splitNoteId)) {
      closeSplitView();
    } else {
      renderSplitPane();
    }
  }

  function openSplitView(noteId, focusRowId = null) {
    if (!noteId) return;
    if (noteId === data.activeNoteId) {
      showToast(t("splitSelfWarn"));
      return;
    }
    const target = data.notes.find((n) => n.id === noteId);
    if (!target) return;
    splitNoteId = noteId;
    const ws = document.getElementById("workspace");
    const layout = document.getElementById("split-layout");
    const resizer = document.getElementById("split-resizer");
    const pane = document.getElementById("split-pane");
    if (ws) ws.classList.add("is-split");
    if (layout) layout.classList.add("is-split");
    if (resizer) resizer.hidden = false;
    if (pane) pane.hidden = false;
    applySplitRatio();
    renderSplitPane();
    if (focusRowId) {
      requestAnimationFrame(() => flashAndScrollRow(document.getElementById("split-pane"), focusRowId));
    }
  }

  function closeSplitView() {
    splitNoteId = null;
    const ws = document.getElementById("workspace");
    const layout = document.getElementById("split-layout");
    const resizer = document.getElementById("split-resizer");
    const pane = document.getElementById("split-pane");
    if (ws) ws.classList.remove("is-split");
    if (layout) layout.classList.remove("is-split");
    if (resizer) resizer.hidden = true;
    if (pane) {
      const oldBody = pane.querySelector(".split-pane-body");
      if (oldBody && oldBody._lnImgObserver) {
        try { oldBody._lnImgObserver.disconnect(); } catch (_) {}
        oldBody._lnImgObserver = null;
      }
      if (pane._lnImgObserver) {
        try { pane._lnImgObserver.disconnect(); } catch (_) {}
        pane._lnImgObserver = null;
      }
      pane.hidden = true;
      pane.innerHTML = "";
    }
  }

  function swapSplitNotes() {
    if (!splitNoteId || !data.activeNoteId) return;
    saveCurrentNoteScroll();
    if (mode === "recall" && recallView !== "note") mode = "write";
    const oldLeft = data.activeNoteId;
    data.activeNoteId = splitNoteId;
    splitNoteId = oldLeft;
    editingTarget = null;
    revealedIds.clear();
    rememberedIds.clear();
    persistData();
    renderChrome();
    renderSidebar();
    renderPaper();
    renderSplitPane();
    requestAnimationFrame(() => restoreNoteScroll(data.activeNoteId));
  }

  function renderSplitPane() {
    const pane = document.getElementById("split-pane");
    if (!pane || !splitNoteId) return;
    const refNote = data.notes.find((n) => n.id === splitNoteId);
    if (!refNote) {
      closeSplitView();
      return;
    }
    const prevBody = pane.querySelector(".split-pane-body");
    if (prevBody && prevBody._lnImgObserver) {
      try { prevBody._lnImgObserver.disconnect(); } catch (_) {}
      prevBody._lnImgObserver = null;
    }
    const sub = getSubject(refNote.subjectId);
    pane.innerHTML = "";

    const header = document.createElement("div");
    header.className = "split-pane-header";
    header.innerHTML = `
      <div class="split-pane-heading">
        <span class="split-pane-sub">${escapeHtml(sub ? sub.name : t("noSubject"))} · ${escapeHtml(t("splitPaneLabel"))}</span>
        <span class="split-pane-title">${escapeHtml(refNote.title || t("untitled"))}</span>
      </div>
      <div class="split-pane-actions">
        <button type="button" class="btn btn--neutral btn--compact" id="split-swap-btn" aria-label="${escapeHtml(t("splitSwap"))}" title="${escapeHtml(t("splitSwap"))}">⇄ <span class="split-btn-label">${escapeHtml(t("splitSwap"))}</span></button>
        <button type="button" class="btn btn--tinted btn--compact" id="split-edit-btn">${escapeHtml(t("splitEdit"))}</button>
        <button type="button" class="icon-btn" id="split-close-btn" aria-label="${escapeHtml(t("splitClose"))}" title="${escapeHtml(t("splitClose"))}">×</button>
      </div>
    `;
    header.querySelector("#split-swap-btn").addEventListener("click", swapSplitNotes);
    header.querySelector("#split-edit-btn").addEventListener("click", () => {
      const idToEdit = splitNoteId;
      closeSplitView();
      if (mode === "recall" && recallView !== "note") mode = "write";
      selectNote(idToEdit);
    });
    header.querySelector("#split-close-btn").addEventListener("click", closeSplitView);

    const body = document.createElement("div");
    body.className = "split-pane-body";

    if (refNote.summary && refNote.summary.trim()) {
      const sum = document.createElement("div");
      sum.className = "split-summary";
      sum.innerHTML = `<div class="split-summary-label">${escapeHtml(t("summaryTitle"))}</div><div class="md-body">${renderRichText(refNote.summary, refNote.url)}</div>`;
      body.appendChild(sum);
    }

    (refNote.rows || []).forEach((row) => {
      if (!row || (!String(row.cue || "").trim() && !String(row.notes || "").trim())) return;
      const rEl = document.createElement("div");
      rEl.className = "split-row";
      rEl.dataset.rowId = row.id;
      const cueHtml = row.cue && row.cue.trim() ? renderRichText(row.cue, refNote.url) : "";
      const notesHtml = row.notes && row.notes.trim() ? renderRichText(row.notes, refNote.url) : "";
      rEl.innerHTML = `<div class="split-row-cue md-body">${cueHtml}</div><div class="split-row-notes md-body">${notesHtml}</div>`;
      body.appendChild(rEl);
    });

    const bl = buildBacklinksSection(refNote);
    if (bl) body.appendChild(bl);

    pane.append(header, body);
    updateWikiLinkChipStates(pane, refNote.subjectId, refNote);
    hydrateTauriImages(body, body);
  }

  function handleNoteContainerClick(e, options = {}) {
    const readOnly = Boolean(options.readOnly);
    const noteObj = options.note || getActiveNote();
    const srsCard = e.target.closest(".srs-card[data-subject-id]");
    const prefSubId = srsCard ? (srsCard.dataset.subjectId || null) : (noteObj ? noteObj.subjectId : null);
    const ctxNote = srsCard && srsCard.dataset.noteId
      ? (data.notes.find((n) => n.id === srsCard.dataset.noteId) || noteObj)
      : noteObj;
    if (handleWikiLinkClick(e, prefSubId, ctxNote)) return;

    const copyBtn = e.target.closest(".code-copy-btn");
    if (copyBtn) {
      e.preventDefault();
      e.stopPropagation();
      const codeEl = copyBtn.closest(".code-block-wrap")?.querySelector("pre code");
      if (codeEl && navigator.clipboard) {
        navigator.clipboard.writeText(codeEl.textContent || "").then(() => {
          const prev = copyBtn.textContent;
          copyBtn.textContent = t("copiedBtn");
          copyBtn.classList.add("is-copied");
          setTimeout(() => {
            copyBtn.textContent = prev;
            copyBtn.classList.remove("is-copied");
          }, 1500);
        }).catch(() => showToast(t("copyFailed")));
      }
      return;
    }

    if (!readOnly) {
      const sketchBtn = e.target.closest(".sketch-edit-btn");
      if (sketchBtn) {
        e.preventDefault();
        e.stopPropagation();
        openSketchPad(sketchBtn.dataset.sketchSrc || "");
        return;
      }
      const markEl = e.target.closest("mark.md-mark");
      if (markEl) {
        if (mode === "recall") {
          const host = markEl.closest(".cornell-row, .summary-section");
          if (host && !host.classList.contains("is-revealed")) return;
        }
        const cell = markEl.closest(".cell-display");
        if (cell && cell.dataset.cellField) {
          e.preventDefault();
          e.stopPropagation();
          const marksInCell = Array.from(cell.querySelectorAll("mark.md-mark"));
          const markIdx = marksInCell.indexOf(markEl);
          openMarkColorPopover(markEl, cell.dataset.cellField, cell.dataset.rowId || "", markIdx);
          return;
        }
      }
    }

    const img = e.target.closest(".md-image");
    if (!img) return;
    if (!readOnly && mode === "recall") {
      const host = img.closest(".cornell-row, .summary-section");
      if (host && !host.classList.contains("is-revealed")) return;
    }
    e.preventDefault();
    e.stopPropagation();
    openLightbox(img.src, img.dataset.lightboxCaption || "", img.dataset.rawSrc || "");
  }

  function initSplitResizer() {
    const handle = document.getElementById("split-resizer");
    const layout = document.getElementById("split-layout");
    if (!handle || !layout) return;
    let dragging = false;

    handle.addEventListener("pointerdown", (e) => {
      if (!splitNoteId || !isWideViewport()) return;
      e.preventDefault();
      dragging = true;
      handle.setPointerCapture(e.pointerId);
      document.body.classList.add("is-resizing-split");
    });
    const clampRatio = (raw) => {
      const rect = layout.getBoundingClientRect();
      const w = rect.width || 900;
      const minR = Math.max(0.28, 220 / w);
      const maxR = Math.min(0.72, 1 - 228 / w);
      if (minR >= maxR) return 0.5;
      return Math.min(maxR, Math.max(minR, raw));
    };
    handle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const rect = layout.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = clampRatio((e.clientX - rect.left) / rect.width);
      ui.splitRatio = ratio;
      layout.style.setProperty("--split-ratio", String(ratio));
      handle.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      document.body.classList.remove("is-resizing-split");
      saveUiPrefs();
    };
    handle.addEventListener("pointerup", endDrag);
    handle.addEventListener("pointercancel", endDrag);
    handle.addEventListener("dblclick", () => {
      ui.splitRatio = 0.5;
      applySplitRatio();
      saveUiPrefs();
    });
    handle.addEventListener("keydown", (e) => {
      if (!splitNoteId) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        ui.splitRatio = clampRatio((Number(ui.splitRatio) || 0.5) + (e.key === "ArrowLeft" ? -0.04 : 0.04));
        applySplitRatio();
        saveUiPrefs();
      } else if (e.key === "Home") {
        e.preventDefault();
        ui.splitRatio = 0.5;
        applySplitRatio();
        saveUiPrefs();
      }
    });
  }

  // ---------- Study Dashboard (Recall -> Stats) ----------
  function renderStudyStatsView(paper) {
    const v2 = getV2();
    const wrap = document.createElement("div");
    wrap.className = "stats-view";
    if (!v2) {
      paper.appendChild(wrap);
      return;
    }
    const stats = v2.computeStudyStats(data.notes, data.subjects, activityLog, Date.now(), bestStreak);

    const kpiGrid = document.createElement("div");
    kpiGrid.className = "stats-kpi-grid";
    const kpis = [
      [t("statsCurrentStreak"), stats.currentStreak, t("statsDaysUnit")],
      [t("statsBestStreak"), stats.longestStreak, t("statsDaysUnit")],
      [t("statsReviewsToday"), stats.reviewsToday, ""],
      [t("statsMastered"), stats.totalMastered, ""],
    ];
    kpis.forEach(([label, val, unit]) => {
      const card = document.createElement("div");
      card.className = "stats-kpi-card";
      card.innerHTML = `<span class="stats-kpi-label">${escapeHtml(label)}</span><span class="stats-kpi-value">${val}${unit ? `<span class="stats-kpi-unit">${escapeHtml(unit)}</span>` : ""}</span>`;
      kpiGrid.appendChild(card);
    });
    wrap.appendChild(kpiGrid);

    // 12-week Heatmap SVG (12 columns x 7 rows)
    const heatCard = document.createElement("div");
    heatCard.className = "stats-card";
    const cellSize = 14;
    const cellGap = 4;
    const svgW = 12 * (cellSize + cellGap) + 4;
    const svgH = 7 * (cellSize + cellGap) + 4;
    const rects = stats.heatmapDays.map((day, idx) => {
      const col = Math.floor(idx / 7);
      const row = idx % 7;
      const x = col * (cellSize + cellGap) + 2;
      const y = row * (cellSize + cellGap) + 2;
      const tip = `${day.date}: ${day.reviews} / ${day.edits} / ${day.pomodoros} (${t("statsActivityTooltip")})`;
      return `<rect class="stats-heat-cell" x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" data-level="${day.level}"><title>${escapeHtml(tip)}</title></rect>`;
    }).join("");
    heatCard.innerHTML = `
      <div class="stats-card-head">
        <h3 class="stats-card-title">${escapeHtml(t("statsHeatmapTitle"))}</h3>
        <div class="stats-legend">
          <span>${escapeHtml(t("statsLess"))}</span>
          ${[0, 1, 2, 3, 4].map((lv) => `<span class="stats-legend-swatch" data-level="${lv}"></span>`).join("")}
          <span>${escapeHtml(t("statsMore"))}</span>
        </div>
      </div>
      <div class="stats-heatmap-wrap">
        <svg class="stats-heatmap-svg" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="${escapeHtml(t("statsHeatmapTitle"))}">${rects}</svg>
      </div>
    `;
    wrap.appendChild(heatCard);

    // 7-day Upcoming Forecast SVG Bar Chart
    const fCard = document.createElement("div");
    fCard.className = "stats-card";
    const maxF = Math.max(1, ...stats.forecast7Days.map((b) => b.count));
    const fw = 420;
    const fh = 130;
    const barGap = 16;
    const barW = 40;
    const startX = 22;
    const chartBottom = 98;
    const chartMaxH = 72;
    const bars = stats.forecast7Days.map((b, i) => {
      const h = b.count > 0 ? Math.max(8, Math.round((b.count / maxF) * chartMaxH)) : 4;
      const x = startX + i * (barW + barGap);
      const y = chartBottom - h;
      const lbl = i === 0 ? t("statsForecastToday") : formatShortDate(b.date);
      return `
        <rect class="stats-forecast-bar${b.count === 0 ? " is-zero" : ""}" x="${x}" y="${y}" width="${barW}" height="${h}" rx="5"></rect>
        <text class="stats-forecast-count" x="${x + barW / 2}" y="${y - 6}" text-anchor="middle">${b.count}</text>
        <text class="stats-forecast-label" x="${x + barW / 2}" y="${chartBottom + 18}" text-anchor="middle">${escapeHtml(lbl)}</text>
      `;
    }).join("");
    fCard.innerHTML = `
      <div class="stats-card-head">
        <h3 class="stats-card-title">${escapeHtml(t("statsForecastTitle"))}</h3>
      </div>
      <svg class="stats-forecast-svg" viewBox="0 0 ${fw} ${fh}" role="img" aria-label="${escapeHtml(t("statsForecastTitle"))}">${bars}</svg>
    `;
    wrap.appendChild(fCard);

    // Subject Mastery Progress Bars
    const mCard = document.createElement("div");
    mCard.className = "stats-card";
    mCard.innerHTML = `<div class="stats-card-head"><h3 class="stats-card-title">${escapeHtml(t("statsMasteryTitle"))}</h3></div>`;
    const mList = document.createElement("div");
    mList.className = "stats-mastery-list";
    if (!stats.subjectMastery.length) {
      const empty = document.createElement("p");
      empty.style.margin = "0";
      empty.style.color = "var(--label-2)";
      empty.textContent = t("statsNoNotes");
      mList.appendChild(empty);
    } else {
      stats.subjectMastery.forEach((s) => {
        const rowBtn = document.createElement("button");
        rowBtn.type = "button";
        rowBtn.className = "stats-mastery-row";
        rowBtn.innerHTML = `
          <span class="stats-mastery-top">
            <span class="stats-mastery-name">${escapeHtml(s.name)}</span>
            <span class="stats-mastery-meta">${s.mastered}/${s.total} (${s.pct}%)</span>
          </span>
          <span class="stats-mastery-bar"><span class="stats-mastery-fill" style="width:${s.pct}%"></span></span>
        `;
        rowBtn.addEventListener("click", () => {
          const subObj = getSubject(s.id);
          if (subObj) subObj.collapsed = false;
          const ordered = sortSubjectNotes(data.notes, s.id, data.noteOrder);
          mode = "write";
          if (ordered.length > 0) selectNote(ordered[0].id);
          else {
            renderChrome();
            renderSidebar();
            renderPaper();
          }
        });
        mList.appendChild(rowBtn);
      });
    }
    mCard.appendChild(mList);
    wrap.appendChild(mCard);

    paper.appendChild(wrap);
  }

  // ---------- Subject Study Book PDF Export ----------
  async function exportSubjectStudyBook(subjectId = null) {
    const active = getActiveNote();
    const targetSubId = subjectId || (active ? active.subjectId : data.subjects[0]?.id);
    const sub = getSubject(targetSubId);
    if (!sub) return;
    const notes = sortSubjectNotes(data.notes, sub.id, data.noteOrder);
    if (!notes.length) {
      showToast(t("bookEmptySubject"));
      return;
    }

    const root = document.getElementById("book-print-root");
    if (!root) return;
    root.innerHTML = "";

    const cover = document.createElement("section");
    cover.className = "book-cover";
    cover.innerHTML = `
      <img class="book-cover-logo" src="./assets/icon.svg" alt="" />
      <h1 class="book-cover-title">${escapeHtml(sub.name)}</h1>
      <p class="book-cover-meta">${notes.length} ${escapeHtml(t("bookCoverNotes"))}</p>
      <p class="book-cover-meta">${escapeHtml(t("bookCoverGenerated"))}: ${escapeHtml(todayISO())}</p>
    `;
    root.appendChild(cover);

    const toc = document.createElement("section");
    toc.className = "book-toc";
    toc.innerHTML = `<h2 class="book-toc-title">${escapeHtml(t("bookTocTitle"))}</h2>`;
    const ol = document.createElement("ol");
    ol.className = "book-toc-list";
    notes.forEach((n) => {
      const stars = (n.rows || []).filter((r) => r.starred).length;
      const qs = (n.rows || []).filter((r) => r.question).length;
      const li = document.createElement("li");
      li.innerHTML = `<strong>${escapeHtml(n.title || t("untitled"))}</strong><span class="book-toc-item-meta">${escapeHtml(formatShortDate(n.date))}${stars ? ` · ★ ${stars}` : ""}${qs ? ` · ? ${qs}` : ""}</span>`;
      ol.appendChild(li);
    });
    toc.appendChild(ol);
    root.appendChild(toc);

    notes.forEach((n) => {
      const sec = document.createElement("section");
      sec.className = "book-note-page";
      const headerHtml = `
        <header class="book-note-header">
          <div class="book-note-meta">${escapeHtml(sub.name)} · ${escapeHtml(n.date || "")}${n.slides ? ` · ${escapeHtml(n.slides)}` : ""}</div>
          <h2 class="book-note-title">${escapeHtml(n.title || t("untitled"))}</h2>
        </header>
      `;
      const sumHtml = n.summary && n.summary.trim()
        ? `<div class="book-summary"><div class="split-summary-label">${escapeHtml(t("summaryTitle"))}</div><div class="md-body">${renderRichText(n.summary, n.url)}</div></div>`
        : "";
      const rowsHtml = (n.rows || []).map((r) => {
        if (!r || (!String(r.cue || "").trim() && !String(r.notes || "").trim())) return "";
        return `<div class="cornell-row"><div class="cue-cell md-body">${renderRichText(r.cue || "", n.url)}</div><div class="notes-cell md-body">${renderRichText(r.notes || "", n.url)}</div></div>`;
      }).join("");
      sec.innerHTML = `${headerHtml}${sumHtml}<div class="cornell-rows">${rowsHtml}</div>`;
      root.appendChild(sec);
      updateWikiLinkChipStates(sec, n.subjectId, n);
    });

    // Force eager image loading and hydrate any Tauri images before printing
    let missingImages = 0;
    const allImgs = Array.from(root.querySelectorAll("img"));
    allImgs.forEach((img) => { img.loading = "eager"; });

    const tauriImgs = allImgs.filter((img) => img.dataset.tauriImg);
    if (tauriMode && tauriImgs.length > 0) {
      const uniquePaths = Array.from(new Set(tauriImgs.map((img) => img.dataset.tauriImg)));
      const fetched = new Map();
      const results = await Promise.allSettled(uniquePaths.map((p) => fetchTauriImage(p)));
      results.forEach((res, i) => {
        if (res.status === "fulfilled" && res.value) fetched.set(uniquePaths[i], res.value);
      });
      tauriImgs.forEach((img) => {
        const rel = img.dataset.tauriImg;
        const dataUrl = fetched.get(rel);
        if (dataUrl) {
          img.src = dataUrl;
          img.removeAttribute("data-tauri-img");
        } else {
          missingImages += 1;
        }
      });
    }

    const decodeWithTimeout = (img) => new Promise((resolve) => {
      if (!img.getAttribute("src")) {
        resolve();
        return;
      }
      const timer = setTimeout(resolve, 3000);
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(() => {
          clearTimeout(timer);
          resolve();
        });
      } else {
        clearTimeout(timer);
        resolve();
      }
    });
    await Promise.allSettled(allImgs.map(decodeWithTimeout));

    document.body.classList.add("is-printing-book");
    root.removeAttribute("aria-hidden");
    const cleanup = () => {
      document.body.classList.remove("is-printing-book");
      root.setAttribute("aria-hidden", "true");
      root.innerHTML = "";
    };
    window.addEventListener("afterprint", cleanup, { once: true });

    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.print();
    if (missingImages > 0) {
      showToast(`${missingImages} ${t("bookMissingImages")}`);
    }
  }

  // ---------- Anki .tsv Export Sheet ----------
  function openAnkiExportSheet() {
    const v2 = getV2();
    if (!v2) return;
    const active = getActiveNote();
    const activeSubId = active ? active.subjectId : data.subjects[0]?.id;
    const subHasNotes = Boolean(activeSubId && data.notes.some((n) => n.subjectId === activeSubId));

    openSheet(t("ankiSheetTitle"), (body, close) => {
      const form = document.createElement("form");
      form.className = "anki-form";
      form.innerHTML = `
        <label class="anki-field">
          <span>${escapeHtml(t("ankiScopeLabel"))}</span>
          <select class="anki-select" id="anki-scope">
            <option value="note">${escapeHtml(t("ankiScopeNote"))}</option>
            <option value="subject"${subHasNotes ? " selected" : ""}>${escapeHtml(t("ankiScopeSubject"))}</option>
            <option value="all"${!subHasNotes ? " selected" : ""}>${escapeHtml(t("ankiScopeAll"))}</option>
          </select>
        </label>
        <label class="anki-checkbox-row">
          <input type="checkbox" id="anki-flagged" />
          <span>${escapeHtml(t("ankiFlaggedOnly"))}</span>
        </label>
        <div class="anki-preview" id="anki-preview"></div>
        <div class="sheet-actions">
          <button type="button" class="btn btn--neutral" id="anki-cancel">${escapeHtml(t("cancel"))}</button>
          <button type="submit" class="btn btn--prominent" id="anki-export-submit">${escapeHtml(t("ankiExportBtn"))}</button>
        </div>
      `;

      const scopeEl = form.querySelector("#anki-scope");
      const flagEl = form.querySelector("#anki-flagged");
      const previewEl = form.querySelector("#anki-preview");
      const submitBtn = form.querySelector("#anki-export-submit");

      const compute = () => v2.buildAnkiTsv(data.notes, data.subjects, {
        scope: scopeEl.value,
        activeNoteId: active ? active.id : null,
        activeSubjectId: activeSubId || null,
        flaggedOnly: Boolean(flagEl.checked),
      });

      const refreshPreview = () => {
        const res = compute();
        if (res.count === 0) {
          previewEl.textContent = t("ankiNoCards");
          submitBtn.disabled = true;
        } else {
          previewEl.textContent = `${res.count} ${t("ankiPreviewCount")}`;
          submitBtn.disabled = false;
        }
      };

      scopeEl.addEventListener("change", refreshPreview);
      flagEl.addEventListener("change", refreshPreview);
      form.querySelector("#anki-cancel").addEventListener("click", close);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const res = compute();
        if (res.count === 0) return;
        const blob = new Blob([res.tsv], { type: "text/tab-separated-values;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `learning-notes-anki-${todayISO()}.tsv`;
        a.click();
        URL.revokeObjectURL(url);
        close();
        showToast(`${t("ankiExportedToast")} ${res.count}`);
      });

      refreshPreview();
      body.appendChild(form);
    });
  }

  // ---------- Zen Mode ----------
  function updateZenExitBtn() {
    const btn = document.getElementById("zen-exit-btn");
    if (!btn) return;
    btn.textContent = `${t("zenExit")} (${formatShortcutDisplay(getShortcut("zenMode"))})`;
    if (!btn.hidden && typeof btn.offsetWidth === "number" && btn.offsetWidth > 0) {
      document.documentElement.style.setProperty("--zen-exit-w", `${Math.ceil(btn.offsetWidth)}px`);
    }
  }

  function toggleZenMode(forceState) {
    const next = typeof forceState === "boolean" ? forceState : !document.body.classList.contains("is-zen-mode");
    document.body.classList.toggle("is-zen-mode", next);
    const btn = document.getElementById("zen-exit-btn");
    if (btn) {
      btn.hidden = !next;
      updateZenExitBtn();
    }
    if (next) {
      closeMobileSidebar();
      toggleMoreMenu(false);
      closePomodoroPopover();
      closeContextMenu();
      closeWikiSuggest();
    }
  }

  // ---------- Mini Pomodoro Timer ----------
  function formatPomoMs(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const s = String(totalSec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function renderPomodoroDisplay() {
    const wrap = document.getElementById("pomodoro-wrap");
    const timeEl = document.getElementById("pomodoro-time");
    const pill = document.getElementById("pomodoro-pill");
    if (!wrap || !timeEl) return;
    wrap.hidden = !pomoState.visible;
    document.body.classList.toggle("has-pomodoro", pomoState.visible);
    wrap.classList.toggle("is-running", pomoState.running);
    wrap.classList.toggle("is-break", pomoState.phase === "break");
    const remaining = pomoState.running ? Math.max(0, pomoState.endAt - Date.now()) : pomoState.remainingMs;
    timeEl.textContent = formatPomoMs(remaining);
    if (pill) {
      const phaseLbl = pomoState.phase === "break" ? t("pomoPhaseBreak") : t("pomoPhaseFocus");
      const timeStr = formatPomoMs(remaining);
      pill.title = `${phaseLbl} · ${t("pomoStartPause")}`;
      pill.setAttribute("aria-pressed", String(pomoState.running));
      pill.setAttribute("aria-label", `${phaseLbl} ${timeStr} — ${t("pomoStartPause")}`);
    }
  }

  function stopPomodoroTick() {
    if (pomoState.timerId) {
      clearInterval(pomoState.timerId);
      pomoState.timerId = null;
    }
  }

  function handlePomodoroComplete() {
    const overshootMs = Date.now() - pomoState.endAt;
    stopPomodoroTick();
    pomoState.running = false;
    const isSleepOvershoot = overshootMs > 60000;
    if (!isSleepOvershoot) {
      playGentleChime(Boolean(ui.pomodoro && ui.pomodoro.muted));
    }
    const focusMin = (ui.pomodoro && ui.pomodoro.focusMin) || 25;
    const breakMin = (ui.pomodoro && ui.pomodoro.breakMin) || 5;
    if (pomoState.phase === "focus") {
      if (!isSleepOvershoot) {
        logStudyActivity("pomodoros", 1, true);
        showToast(t("pomoFocusDone"));
      }
      pomoState.phase = "break";
      pomoState.remainingMs = breakMin * 60000;
    } else {
      pomoState.phase = "focus";
      pomoState.remainingMs = focusMin * 60000;
      if (!isSleepOvershoot) showToast(t("pomoBreakDone"));
    }
    pomoState.endAt = 0;
    renderPomodoroDisplay();
    if (!isSleepOvershoot && mode === "recall" && recallView === "stats") {
      renderPaper();
    }
  }

  function tickPomodoro() {
    if (!pomoState.running) return;
    const left = pomoState.endAt - Date.now();
    if (left <= 0) {
      handlePomodoroComplete();
      return;
    }
    pomoState.remainingMs = left;
    renderPomodoroDisplay();
  }

  function togglePomodoroRun() {
    if (pomoState.running) {
      pomoState.remainingMs = Math.max(0, pomoState.endAt - Date.now());
      pomoState.running = false;
      pomoState.endAt = 0;
      stopPomodoroTick();
    } else {
      // Unlock Web Audio inside user gesture so chime plays reliably when timer ends
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC && !ui.pomodoro?.muted) {
          if (!sharedAudioCtx) sharedAudioCtx = new AC();
          if (sharedAudioCtx.state === "suspended") sharedAudioCtx.resume().catch(() => {});
        }
      } catch (_) {}
      if (pomoState.remainingMs <= 0) {
        const min = pomoState.phase === "break" ? (ui.pomodoro?.breakMin || 5) : (ui.pomodoro?.focusMin || 25);
        pomoState.remainingMs = min * 60000;
      }
      pomoState.endAt = Date.now() + pomoState.remainingMs;
      pomoState.running = true;
      stopPomodoroTick();
      pomoState.timerId = setInterval(tickPomodoro, 500);
    }
    renderPomodoroDisplay();
  }

  function resetPomodoro() {
    stopPomodoroTick();
    pomoState.running = false;
    pomoState.phase = "focus";
    pomoState.endAt = 0;
    pomoState.remainingMs = ((ui.pomodoro && ui.pomodoro.focusMin) || 25) * 60000;
    renderPomodoroDisplay();
  }

  function setPomodoroPreset(focusMin, breakMin) {
    ui.pomodoro = { ...(ui.pomodoro || {}), focusMin, breakMin };
    saveUiPrefs();
    resetPomodoro();
    closePomodoroPopover();
  }

  function togglePomodoroVisible(forceState) {
    const next = typeof forceState === "boolean" ? forceState : !pomoState.visible;
    pomoState.visible = next;
    if (!next) {
      if (pomoState.running && pomoState.endAt > 0) {
        pomoState.remainingMs = Math.max(0, pomoState.endAt - Date.now());
      }
      stopPomodoroTick();
      pomoState.running = false;
      pomoState.endAt = 0;
      closePomodoroPopover();
    }
    renderPomodoroDisplay();
  }

  function closePomodoroPopover(restoreFocus = false) {
    const pop = document.getElementById("pomodoro-popover");
    const btn = document.getElementById("pomodoro-menu-btn");
    if (pop) pop.hidden = true;
    if (btn) {
      btn.setAttribute("aria-expanded", "false");
      if (restoreFocus) {
        try { btn.focus(); } catch (_) {}
      }
    }
  }

  function openPomodoroPopover() {
    const pop = document.getElementById("pomodoro-popover");
    const btn = document.getElementById("pomodoro-menu-btn");
    if (!pop || !btn) return;
    const isHidden = pop.hidden;
    closePomodoroPopover();
    if (!isHidden) return;

    const muted = Boolean(ui.pomodoro && ui.pomodoro.muted);
    pop.innerHTML = "";
    if (!pop._lnMenuKeyBound) {
      pop._lnMenuKeyBound = true;
      pop.addEventListener("keydown", (e) => {
        const items = Array.from(pop.querySelectorAll('[role="menuitem"]:not([disabled])'));
        if (!items.length) return;
        const curIdx = items.indexOf(document.activeElement);
        if (e.key === "ArrowDown") {
          e.preventDefault();
          items[(curIdx + 1) % items.length].focus();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          items[(curIdx <= 0 ? items.length : curIdx) - 1].focus();
        } else if (e.key === "Home") {
          e.preventDefault();
          items[0].focus();
        } else if (e.key === "End") {
          e.preventDefault();
          items[items.length - 1].focus();
        }
      });
    }
    const items = [
      { label: t("pomoPreset25"), action: () => setPomodoroPreset(25, 5) },
      { label: t("pomoPreset50"), action: () => setPomodoroPreset(50, 10) },
      { label: t("pomoPreset15"), action: () => setPomodoroPreset(15, 3) },
      { sep: true },
      { label: t("pomoReset"), action: () => { resetPomodoro(); closePomodoroPopover(); } },
      {
        label: muted ? t("pomoUnmute") : t("pomoMute"),
        action: () => {
          ui.pomodoro = { ...(ui.pomodoro || {}), muted: !muted };
          saveUiPrefs();
          closePomodoroPopover();
        },
      },
      { label: t("pomoHide"), action: () => togglePomodoroVisible(false) },
    ];
    items.forEach((it) => {
      if (it.sep) {
        const sep = document.createElement("div");
        sep.className = "menu-sep";
        sep.setAttribute("role", "separator");
        pop.appendChild(sep);
        return;
      }
      const b = document.createElement("button");
      b.type = "button";
      b.className = "menu-item";
      b.setAttribute("role", "menuitem");
      b.textContent = it.label;
      b.addEventListener("click", it.action);
      pop.appendChild(b);
    });
    pop.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    const firstItem = pop.querySelector('[role="menuitem"]:not([disabled])');
    if (firstItem) {
      try { firstItem.focus(); } catch (_) {}
    }
  }

  function initPomodoroAndZen() {
    const pill = document.getElementById("pomodoro-pill");
    const menuBtn = document.getElementById("pomodoro-menu-btn");
    const zenBtn = document.getElementById("zen-exit-btn");
    if (pill) pill.addEventListener("click", togglePomodoroRun);
    if (menuBtn) {
      menuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openPomodoroPopover();
      });
    }
    if (zenBtn) zenBtn.addEventListener("click", () => toggleZenMode(false));
    renderPomodoroDisplay();
    updateZenExitBtn();
  }

  function renderPaper() {
    if (typeof pendingTitleRenameFlush === "function") {
      const fn = pendingTitleRenameFlush;
      pendingTitleRenameFlush = null;
      fn();
    }
    if (typeof pendingCueRenameFlush === "function") {
      const fn = pendingCueRenameFlush;
      pendingCueRenameFlush = null;
      fn();
    }
    closeWikiSuggest();
    const paper = document.getElementById("paper");
    if (paper) {
      delete paper._mindmapFocusNode;
      delete paper._mindmapExpandAll;
      delete paper._vaultGraphFocusNode;
    }
    const note = getActiveNote();

    if (mode === "recall" && recallView === "stats") {
      findState.hits = [];
      findState.index = -1;
      updateFindCounter();
      paper.innerHTML = "";
      paper.appendChild(buildModeStrip(note || { rows: [], summary: "" }));
      renderStudyStatsView(paper);
      return;
    }

    if (!note) {
      findState.hits = [];
      findState.index = -1;
      updateFindCounter();
      paper.innerHTML = `
        <div class="empty-state">
          <h2>${escapeHtml(t("emptyTitle"))}</h2>
          <p>${escapeHtml(t("emptyDesc"))}</p>
          <button id="empty-create-btn" class="btn btn--prominent" type="button">${escapeHtml(t("newNote"))}</button>
        </div>
      `;
      paper.querySelector("#empty-create-btn").addEventListener("click", () => createNewNote());
      return;
    }

    const subject = getSubject(note.subjectId);
    paper.innerHTML = "";

    // Header
    const header = document.createElement("header");
    header.className = "note-header";

    const linkInfo = getLessonLinkInfo(note.url);
    const metaRow = document.createElement("div");
    metaRow.className = "note-meta-row";
    metaRow.innerHTML = `
      <span class="note-subject-pill">${escapeHtml(subject ? subject.name : t("noSubject"))}</span>
      <input class="meta-input meta-input--date" type="date" value="${escapeHtml(note.date || todayISO())}" aria-label="${escapeHtml(t("dateLabel"))}" />
      <input class="meta-input meta-input--slide" type="text" value="${escapeHtml(note.slides || "")}" placeholder="${escapeHtml(t("slidesPlaceholder"))}" aria-label="${escapeHtml(t("slidesPlaceholder"))}" />
      <span class="lesson-link-group">
        ${
          linkInfo
            ? `<a class="lesson-link-pill${linkInfo.isYouTube ? " is-youtube" : ""}" href="${escapeHtml(linkInfo.href)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(linkInfo.href)}">
                ${linkInfo.isYouTube ? ICONS.play : ICONS.link}
                <span>${escapeHtml(linkInfo.label)}</span>
              </a>
              <button type="button" class="lesson-link-edit" id="btn-edit-lesson-link" title="${escapeHtml(t("editLessonLink"))}" aria-label="${escapeHtml(t("editLessonLink"))}">${ICONS.edit}</button>`
            : `<button type="button" class="lesson-link-add" id="btn-edit-lesson-link" title="${escapeHtml(t("addLessonLink"))}">${ICONS.link}<span>${escapeHtml(t("addLessonLink"))}</span></button>`
        }
      </span>
    `;
    const dateInput = metaRow.querySelector(".meta-input--date");
    dateInput.addEventListener("change", () => {
      note.date = dateInput.value;
      note.updatedAt = Date.now();
      persistData(note);
      renderSidebar();
    });
    const slideInput = metaRow.querySelector(".meta-input--slide");
    slideInput.addEventListener("input", () => {
      note.slides = slideInput.value;
      note.updatedAt = Date.now();
      persistData(note);
    });
    metaRow.querySelector("#btn-edit-lesson-link").addEventListener("click", () => {
      openLessonLinkSheet(note);
    });

    const titleInput = document.createElement("input");
    titleInput.type = "text";
    titleInput.className = "note-title-input";
    titleInput.value = note.title || "";
    titleInput.placeholder = t("noteTitlePlaceholder");
    titleInput.setAttribute("aria-label", t("noteTitlePlaceholder"));
    let titleBeforeEdit = note.title || "";
    let updatedAtBeforeEdit = note.updatedAt;
    const flushTitleRename = (opts = {}) => {
      const liveNote = data.notes.find((n) => n.id === note.id);
      if (!liveNote) {
        pendingTitleRenameFlush = null;
        return 0;
      }
      const prev = titleBeforeEdit;
      const prevUpdatedAt = updatedAtBeforeEdit;
      const cur = liveNote.title || "";
      titleBeforeEdit = cur;
      updatedAtBeforeEdit = liveNote.updatedAt;
      pendingTitleRenameFlush = null;
      return commitNoteTitleRename(liveNote, prev, cur, {
        skipUndo: true,
        updatedAtBeforeEdit: prevUpdatedAt,
        onSelfChanged: opts.onSelfChanged,
      });
    };
    titleInput.addEventListener("focus", () => {
      titleBeforeEdit = note.title || "";
      updatedAtBeforeEdit = note.updatedAt;
    });
    titleInput.addEventListener("input", () => {
      recordUndo(t("undoChange"), `title:${note.id}`);
      note.title = titleInput.value;
      note.updatedAt = Date.now();
      pendingTitleRenameFlush = flushTitleRename;
      persistData(note);
      renderChrome();
      renderSidebar();
    });
    titleInput.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter") {
        e.preventDefault();
        titleInput.blur();
      }
    });
    titleInput.addEventListener("blur", () => {
      clearUndoDedupe();
      let selfChanged = false;
      const renamed = pendingTitleRenameFlush
        ? pendingTitleRenameFlush({ onSelfChanged: () => { selfChanged = true; } })
        : flushTitleRename({ onSelfChanged: () => { selfChanged = true; } });
      if (selfChanged) {
        renderPaper();
      } else if (renamed > 0) {
        updateWikiLinkChipStates(paper, note.subjectId, note);
      }
      syncSplitPane();
    });

    header.append(metaRow, titleInput);
    paper.appendChild(header);

    // Mode strip (Recall progress OR Filter controls)
    if (mode === "mindmap") {
      renderMindmapView(paper, note);
      hydrateTauriImages(paper);
      if (findState.open && findState.query) {
        requestAnimationFrame(() => runInNoteFind(false));
      }
      return;
    }

    const modeStrip = buildModeStrip(note);
    paper.appendChild(modeStrip);

    if (mode === "recall" && recallView === "due") {
      findState.hits = [];
      findState.index = -1;
      updateFindCounter();
      renderSrsDueView(paper);
      hydrateTauriImages(paper);
      return;
    }

    // Summary Section (placed right after header so key takeaway is always visible)
    paper.appendChild(buildSummarySection(note));

    // Column Headers (visible on wide layout)
    const colHeaders = document.createElement("div");
    colHeaders.className = "cornell-col-headers";
    colHeaders.setAttribute("aria-hidden", "true");
    colHeaders.innerHTML = `<span>${escapeHtml(t("colCue"))}</span><span>${escapeHtml(t("colNotes"))}</span>`;
    paper.appendChild(colHeaders);

    // Cornell Rows
    const rowsContainer = document.createElement("div");
    rowsContainer.className = "cornell-rows";

    let visibleCount = 0;
    note.rows.forEach((row, idx) => {
      const matches = rowMatchesFilter(row);
      if (matches) visibleCount++;
      const rowEl = buildCornellRow(note, row, idx, matches);
      rowsContainer.appendChild(rowEl);
    });

    paper.appendChild(rowsContainer);

    if (mode === "filter" && visibleCount === 0) {
      const emptyFilter = document.createElement("div");
      emptyFilter.className = "empty-state";
      emptyFilter.style.padding = "32px 16px";
      emptyFilter.innerHTML = `
        <p>${
          filterKind === "star"
            ? t("emptyFilterStar")
            : filterKind === "question"
            ? t("emptyFilterQuestion")
            : t("emptyFilterAll")
        }</p>
      `;
      paper.appendChild(emptyFilter);
    }

    // Add Row Button
    if (mode === "write") {
      const addWrap = document.createElement("div");
      addWrap.className = "add-row-wrap";
      addWrap.innerHTML = `
        <button id="btn-add-row" class="btn btn--tinted btn--compact" type="button">
          ${ICONS.plus}<span>${escapeHtml(t("addRow"))}</span>
        </button>
        <span class="add-row-hint">${t("editorHint")}</span>
      `;
      addWrap.querySelector("#btn-add-row").addEventListener("click", () => {
        addRow(note, note.rows.length - 1, "cue");
      });
      paper.appendChild(addWrap);
    }

    if (mode === "write" || mode === "filter") {
      const bl = buildBacklinksSection(note);
      if (bl) paper.appendChild(bl);
    }

    updateWikiLinkChipStates(paper, note.subjectId, note);
    hydrateTauriImages(paper);
    if (findState.open && findState.query) {
      runInNoteFind(false);
    }
  }

  function buildModeStrip(note) {
    const strip = document.createElement("div");
    strip.className = "mode-strip";

    if (mode === "recall") {
      const dueCount = buildSrsDueQueue().length;
      if (recallView === "due") {
        strip.innerHTML = `
          <div class="mode-strip-left">
            <div class="segmented srs-subtabs" role="group" aria-label="Recall view">
              <button type="button" data-recall-view="due" aria-pressed="true">${escapeHtml(t("srsDueTab"))} (${dueCount})</button>
              <button type="button" data-recall-view="note" aria-pressed="false">${escapeHtml(t("srsNoteTab"))}</button>
              <button type="button" data-recall-view="stats" aria-pressed="false">${escapeHtml(t("recallTabStats"))}</button>
            </div>
          </div>
          <div class="mode-strip-right">
            <span class="recall-progress-label">${escapeHtml(t("srsReviewedLabel"))}: ${srsSessionDone}</span>
          </div>
        `;
      } else if (recallView === "stats") {
        strip.innerHTML = `
          <div class="mode-strip-left">
            <div class="segmented srs-subtabs" role="group" aria-label="Recall view">
              <button type="button" data-recall-view="due" aria-pressed="false">${escapeHtml(t("srsDueTab"))} (${dueCount})</button>
              <button type="button" data-recall-view="note" aria-pressed="false">${escapeHtml(t("srsNoteTab"))}</button>
              <button type="button" data-recall-view="stats" aria-pressed="true">${escapeHtml(t("recallTabStats"))}</button>
            </div>
          </div>
          <div class="mode-strip-right">
            <span class="recall-progress-label">${escapeHtml(t("srsReviewedLabel"))}: ${srsSessionDone}</span>
          </div>
        `;
      } else {
        const total = note.rows.length + (note.summary.trim() ? 1 : 0);
        const shown =
          note.rows.filter((r) => revealedIds.has(r.id)).length +
          (note.summary.trim() && revealedIds.has("summary") ? 1 : 0);
        const remembered = note.rows.filter((r) => rememberedIds.has(r.id)).length;
        const pct = total > 0 ? Math.round((shown / total) * 100) : 0;

        strip.innerHTML = `
          <div class="mode-strip-left">
            <div class="segmented srs-subtabs" role="group" aria-label="Recall view">
              <button type="button" data-recall-view="due" aria-pressed="false">${escapeHtml(t("srsDueTab"))} (${dueCount})</button>
              <button type="button" data-recall-view="note" aria-pressed="true">${escapeHtml(t("srsNoteTab"))}</button>
              <button type="button" data-recall-view="stats" aria-pressed="false">${escapeHtml(t("recallTabStats"))}</button>
            </div>
            <span class="recall-progress-label">${escapeHtml(t("revealedLabel"))} ${shown}/${total}</span>
            <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${pct}%"></div></div>
            ${remembered > 0 ? `<span class="tag-pill tag-pill--done">✓ ${remembered}</span>` : ""}
          </div>
          <div class="mode-strip-right">
            <button type="button" class="btn btn--neutral btn--compact" id="recall-reveal-all">${escapeHtml(t("revealAll"))}</button>
            <button type="button" class="btn btn--neutral btn--compact" id="recall-hide-all">${escapeHtml(t("hideAll"))}</button>
          </div>
        `;
        strip.querySelector("#recall-reveal-all").addEventListener("click", () => {
          note.rows.forEach((r) => revealedIds.add(r.id));
          revealedIds.add("summary");
          renderPaper();
        });
        strip.querySelector("#recall-hide-all").addEventListener("click", () => {
          revealedIds.clear();
          renderPaper();
        });
      }

      strip.querySelectorAll("[data-recall-view]").forEach((btn) => {
        btn.addEventListener("click", () => {
          recallView = btn.dataset.recallView;
          srsRevealed = false;
          renderPaper();
        });
      });
      return strip;
    }

    if (mode === "filter") {
      const starCount = note.rows.filter((r) => r.starred).length;
      const qCount = note.rows.filter((r) => r.question).length;
      const bothCount = note.rows.filter((r) => r.starred || r.question).length;

      strip.innerHTML = `
        <div class="mode-strip-left">
          <button type="button" class="filter-chip" data-filter="all" aria-pressed="${filterKind === "all"}">${escapeHtml(t("filterAll"))} (${bothCount})</button>
          <button type="button" class="filter-chip" data-filter="star" aria-pressed="${filterKind === "star"}">${escapeHtml(t("filterStar"))} (${starCount})</button>
          <button type="button" class="filter-chip" data-filter="question" aria-pressed="${filterKind === "question"}">${escapeHtml(t("filterQuestion"))} (${qCount})</button>
        </div>
        <div class="mode-strip-right">
          <button type="button" class="btn btn--neutral btn--compact" id="toggle-hide-filter" aria-pressed="${hideNonMatching}">
            ${escapeHtml(hideNonMatching ? t("showDimmed") : t("hideOthers"))}
          </button>
        </div>
      `;
      strip.querySelectorAll("[data-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          filterKind = btn.dataset.filter;
          renderPaper();
        });
      });
      strip.querySelector("#toggle-hide-filter").addEventListener("click", () => {
        hideNonMatching = !hideNonMatching;
        renderPaper();
      });
      return strip;
    }

    strip.hidden = true;
    return strip;
  }

  function buildCornellRow(note, row, idx, matchesFilter) {
    const rowEl = document.createElement("section");
    rowEl.className = "cornell-row";
    rowEl.dataset.rowId = row.id;
    if (revealedIds.has(row.id)) rowEl.classList.add("is-revealed");
    if (!matchesFilter) {
      rowEl.classList.add(hideNonMatching ? "is-hidden-by-filter" : "is-dimmed");
    }

    const isEditingCue =
      editingTarget && editingTarget.rowId === row.id && editingTarget.field === "cue";
    const isEditingNotes =
      editingTarget && editingTarget.rowId === row.id && editingTarget.field === "notes";
    if (isEditingCue || isEditingNotes) rowEl.classList.add("is-editing");

    // --- Cue Cell (Left 31%) ---
    const cueCell = document.createElement("div");
    cueCell.className = "cue-cell";
    cueCell.innerHTML = `<div class="cell-mobile-label">${escapeHtml(t("cueMobile"))}</div>`;

    if (isEditingCue) {
      const ta = createEditorTextarea(
        row.cue,
        t("cuePlaceholder"),
        note,
        row,
        "cue",
        idx
      );
      cueCell.appendChild(ta);
      if (ta._imageStrip) cueCell.appendChild(ta._imageStrip);
      requestAnimationFrame(() => {
        autoResize(ta);
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
      });
    } else {
      const disp = document.createElement("div");
      disp.className = `cell-display md-body${row.cue.trim() ? "" : " is-empty"}`;
      disp.dataset.cellField = "cue";
      disp.dataset.rowId = row.id;
      disp.setAttribute("role", "textbox");
      disp.setAttribute("tabindex", "0");
      disp.setAttribute("aria-label", `${t("colCue")} ${idx + 1}`);
      disp.innerHTML = row.cue.trim() ? renderRichText(row.cue, note.url) : escapeHtml(t("cuePlaceholder"));

      const startEditCue = () => {
        if (mode === "recall") return;
        editingTarget = { rowId: row.id, field: "cue" };
        renderPaper();
      };
      disp.addEventListener("click", startEditCue);
      disp.addEventListener("keydown", (e) => {
        if (mode !== "recall" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          startEditCue();
        }
      });
      cueCell.appendChild(disp);
    }

    // Status badges (icon + text so color is never the sole indicator)
    const badges = document.createElement("div");
    badges.className = "row-badges";
    badges.innerHTML = buildBadgesHtml(row);
    cueCell.appendChild(badges);

    // Row actions (hidden in recall mode so they don't clutter active review)
    if (mode !== "recall") {
      const actions = document.createElement("div");
      actions.className = "row-actions";
      actions.innerHTML = `
        <button type="button" class="row-action-btn is-star" aria-pressed="${Boolean(row.starred)}" title="${escapeHtml(t("starTitle"))}" aria-label="${escapeHtml(t("starTitle"))}">${ICONS.star}</button>
        <button type="button" class="row-action-btn is-question" aria-pressed="${Boolean(row.question)}" title="${escapeHtml(t("questionTitle"))}" aria-label="${escapeHtml(t("questionTitle"))}">${ICONS.question}</button>
        <button type="button" class="row-action-btn is-number" aria-pressed="${Boolean(row.eqNumber)}" title="${escapeHtml(t("numberTitle"))}" aria-label="${escapeHtml(t("numberTitle"))}">${ICONS.hash}</button>
        <button type="button" class="row-action-btn is-image" title="${escapeHtml(t("imageTitle"))}" aria-label="${escapeHtml(t("imageTitle"))}">${ICONS.image}</button>
        <button type="button" class="row-action-btn is-up" title="${escapeHtml(t("moveUpTitle"))}" aria-label="${escapeHtml(t("moveUpTitle"))}" ${idx === 0 ? "disabled" : ""}>${ICONS.up}</button>
        <button type="button" class="row-action-btn is-down" title="${escapeHtml(t("moveDownTitle"))}" aria-label="${escapeHtml(t("moveDownTitle"))}" ${idx === note.rows.length - 1 ? "disabled" : ""}>${ICONS.down}</button>
        <button type="button" class="row-action-btn is-danger is-delete" title="${escapeHtml(t("deleteRowTitle"))}" aria-label="${escapeHtml(t("deleteRowTitle"))}">${ICONS.trash}</button>
      `;
      actions.querySelector(".is-number").addEventListener("click", () => {
        openRowNumberSheet(note, row);
      });
      actions.querySelector(".is-image").addEventListener("click", () => {
        pendingImageTarget = { rowId: row.id, field: "notes" };
        document.getElementById("image-import-input").click();
      });
      actions.querySelector(".is-star").addEventListener("click", () => {
        recordUndo(t("undoMarkKey"));
        row.starred = !row.starred;
        note.updatedAt = Date.now();
        persistData(note);
        renderPaper();
        renderSidebar();
      });
      actions.querySelector(".is-question").addEventListener("click", () => {
        recordUndo(t("undoMarkReview"));
        row.question = !row.question;
        note.updatedAt = Date.now();
        persistData(note);
        renderPaper();
        renderSidebar();
      });
      actions.querySelector(".is-up").addEventListener("click", () => moveRow(note, idx, -1));
      actions.querySelector(".is-down").addEventListener("click", () => moveRow(note, idx, 1));
      actions.querySelector(".is-delete").addEventListener("click", () => deleteRow(note, idx));
      cueCell.appendChild(actions);
    }

    // --- Notes Cell (Right 69%) ---
    const notesCell = document.createElement("div");
    notesCell.className = "notes-cell";
    notesCell.innerHTML = `<div class="cell-mobile-label">${escapeHtml(t("notesMobile"))}</div>`;

    const mask = document.createElement("div");
    mask.className = "recall-mask";

    const innerContent = document.createElement("div");
    innerContent.className = "recall-content";

    if (isEditingNotes) {
      const ta = createEditorTextarea(
        row.notes,
        t("notesEditPlaceholder"),
        note,
        row,
        "notes",
        idx
      );
      innerContent.appendChild(ta);
      if (ta._imageStrip) innerContent.appendChild(ta._imageStrip);
      requestAnimationFrame(() => {
        autoResize(ta);
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
      });
    } else {
      const disp = document.createElement("div");
      disp.className = `cell-display md-body${row.notes.trim() ? "" : " is-empty"}`;
      disp.dataset.cellField = "notes";
      disp.dataset.rowId = row.id;
      disp.setAttribute("role", "textbox");
      disp.setAttribute("tabindex", mode === "recall" ? "-1" : "0");
      disp.setAttribute("aria-label", `${t("rowNotesAria")} ${idx + 1}`);
      disp.innerHTML = row.notes.trim()
        ? renderRichText(row.notes, note.url)
        : escapeHtml(t("notesPlaceholder"));

      const handleClick = () => {
        if (mode === "recall") {
          if (revealedIds.has(row.id)) revealedIds.delete(row.id);
          else revealedIds.add(row.id);
          rowEl.classList.toggle("is-revealed", revealedIds.has(row.id));
          updateRecallStrip(note);
          return;
        }
        editingTarget = { rowId: row.id, field: "notes" };
        renderPaper();
      };
      disp.addEventListener("click", handleClick);
      disp.addEventListener("keydown", (e) => {
        if (mode !== "recall" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          editingTarget = { rowId: row.id, field: "notes" };
          renderPaper();
        }
      });
      innerContent.appendChild(disp);
    }

    const revealBtn = document.createElement("button");
    revealBtn.type = "button";
    revealBtn.className = "recall-overlay-btn";
    revealBtn.setAttribute("aria-label", `${t("rowRevealAria")} ${idx + 1}`);
    revealBtn.innerHTML = `<span class="recall-overlay-pill">${ICONS.eye}<span>${escapeHtml(t("revealNotes"))}</span></span>`;
    revealBtn.addEventListener("click", () => {
      revealedIds.add(row.id);
      rowEl.classList.add("is-revealed");
      updateRecallStrip(note);
    });

    mask.append(innerContent, revealBtn);
    notesCell.appendChild(mask);

    // Self-grading buttons shown in recall mode after revealing
    const gradeBar = document.createElement("div");
    gradeBar.className = "recall-grade-bar";
    const nextDueChip =
      row.srs && Number.isFinite(row.srs.due) && row.srs.due > Date.now()
        ? `<span class="srs-due-chip">⏱ ${escapeHtml(formatDurationShort(row.srs.due - Date.now()))}</span>`
        : "";
    gradeBar.innerHTML = `
      <button type="button" class="grade-btn grade-btn--done" aria-pressed="${rememberedIds.has(row.id)}">${ICONS.check}<span>${escapeHtml(t("remembered"))}</span></button>
      <button type="button" class="grade-btn grade-btn--review" aria-pressed="${Boolean(row.question)}">${ICONS.question}<span>${escapeHtml(t("needReview"))}</span></button>
      ${nextDueChip}
    `;
    gradeBar.querySelector(".grade-btn--done").addEventListener("click", () => {
      if (rememberedIds.has(row.id)) return;
      const next = computeNextSrs(row.srs, 3, Date.now());
      row.srs = { due: next.due, ivl: next.ivl, ef: next.ef, rep: next.rep };
      rememberedIds.add(row.id);
      note.updatedAt = Date.now();
      logStudyActivity("reviews", 1, false);
      persistData(note);
      updateRecallDueBadge();
      renderPaper();
    });
    gradeBar.querySelector(".grade-btn--review").addEventListener("click", () => {
      const shouldScheduleRetry = !row.question || rememberedIds.has(row.id);
      row.question = true;
      rememberedIds.delete(row.id);
      if (shouldScheduleRetry) {
        const next = computeNextSrs(row.srs, 1, Date.now());
        row.srs = { due: next.due, ivl: next.ivl, ef: next.ef, rep: next.rep };
        logStudyActivity("reviews", 1, false);
      }
      note.updatedAt = Date.now();
      persistData(note);
      updateRecallDueBadge();
      renderPaper();
      renderSidebar();
    });
    notesCell.appendChild(gradeBar);

    rowEl.append(cueCell, notesCell);
    return rowEl;
  }

  function buildSummarySection(note) {
    const section = document.createElement("section");
    section.className = "summary-section";
    if (revealedIds.has("summary")) section.classList.add("is-revealed");

    const header = document.createElement("div");
    header.className = "summary-header";
    header.innerHTML = `
      <span class="summary-title">${escapeHtml(t("summaryTitle"))}</span>
      <span class="summary-tip">${escapeHtml(t("summaryTip"))}</span>
    `;
    section.appendChild(header);

    const mask = document.createElement("div");
    mask.className = "recall-mask";
    const inner = document.createElement("div");
    inner.className = "recall-content";

    const isEditingSummary = editingTarget && editingTarget.summary;
    if (isEditingSummary) {
      const ta = createEditorTextarea(
        note.summary,
        t("summaryPlaceholder"),
        note,
        null,
        "summary",
        -1
      );
      inner.appendChild(ta);
      if (ta._imageStrip) inner.appendChild(ta._imageStrip);
      requestAnimationFrame(() => {
        autoResize(ta);
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
      });
    } else {
      const disp = document.createElement("div");
      disp.className = `cell-display md-body${note.summary.trim() ? "" : " is-empty"}`;
      disp.dataset.cellField = "summary";
      disp.setAttribute("role", "textbox");
      disp.setAttribute("tabindex", mode === "recall" && !revealedIds.has("summary") ? "-1" : "0");
      disp.setAttribute("aria-label", t("summaryAriaLabel"));
      disp.innerHTML = note.summary.trim()
        ? renderRichText(note.summary, note.url)
        : escapeHtml(t("summaryEmpty"));
      disp.addEventListener("click", () => {
        if (mode === "recall") {
          if (revealedIds.has("summary")) revealedIds.delete("summary");
          else revealedIds.add("summary");
          renderPaper();
          return;
        }
        editingTarget = { summary: true };
        renderPaper();
      });
      disp.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          disp.click();
        }
      });
      inner.appendChild(disp);
    }

    const revealBtn = document.createElement("button");
    revealBtn.type = "button";
    revealBtn.className = "recall-overlay-btn";
    revealBtn.innerHTML = `<span class="recall-overlay-pill">${ICONS.eye}<span>${escapeHtml(t("revealSummary"))}</span></span>`;
    revealBtn.addEventListener("click", () => {
      revealedIds.add("summary");
      renderPaper();
    });

    mask.append(inner, revealBtn);
    section.appendChild(mask);
    return section;
  }

  function createEditorTextarea(value, placeholder, note, row, field, rowIdx) {
    const ta = document.createElement("textarea");
    ta.className = "cell-editor";
    ta.rows = field === "cue" ? 1 : 2;
    const embedMap = new Map();
    let embedCounter = 0;
    const displayVal = String(value || "").replace(
      /(!\[[^\]]*\]\()(data:image\/[^)\s]+)(\))/g,
      (_, pre, dataUri, suf) => {
        const key = `@img-${++embedCounter}`;
        embedMap.set(key, dataUri);
        return `${pre}${key}${suf}`;
      }
    );
    const restoreEmbeds = (text) => {
      if (!embedMap.size) return text;
      return text.replace(/(!\[[^\]]*\]\()(@img-\d+)(\))/g, (full, pre, key, suf) => {
        const real = embedMap.get(key);
        return real ? `${pre}${real}${suf}` : full;
      });
    };
    ta._restoreEmbeds = restoreEmbeds;
    ta.value = displayVal;
    ta.placeholder = placeholder;
    ta.setAttribute("aria-label", placeholder);

    // Live image preview strip below textarea while editing Markdown
    const imgStrip = document.createElement("div");
    imgStrip.className = "editor-image-strip";
    imgStrip.hidden = true;
    imgStrip.addEventListener("mousedown", (e) => {
      // Keep focus in textarea when clicking delete/edit/zoom buttons
      e.preventDefault();
    });

    const refreshImageStrip = () => {
      const text = ta.value || "";
      const matches = [];
      const re = /!\[([^\]]*)\]\(([^)\s]+)\)/g;
      let m;
      while ((m = re.exec(text)) !== null) {
        matches.push({
          full: m[0],
          alt: (m[1] || "").trim(),
          tokenSrc: m[2],
          index: m.index,
          length: m[0].length,
        });
      }
      if (!matches.length) {
        if (imgStrip._lnImgObserver) {
          try { imgStrip._lnImgObserver.disconnect(); } catch (_) {}
          imgStrip._lnImgObserver = null;
        }
        imgStrip.hidden = true;
        imgStrip.innerHTML = "";
        return;
      }
      imgStrip.hidden = false;
      imgStrip.innerHTML = "";
      matches.forEach((item, idx) => {
        const realSrc = embedMap.get(item.tokenSrc) || item.tokenSrc;
        const resolved = resolveSafeImageSrc(realSrc);
        if (!resolved) return;

        const card = document.createElement("div");
        card.className = "editor-img-card";

        const thumb = document.createElement("img");
        thumb.className = "editor-img-thumb";
        thumb.alt = item.alt || `Image ${idx + 1}`;
        if (resolved.startsWith("__TAURI_IMG__:")) {
          thumb.src = "";
          thumb.dataset.tauriImg = resolved.slice("__TAURI_IMG__:".length);
        } else {
          thumb.src = resolved;
        }
        thumb.addEventListener("click", () => {
          openLightbox(thumb.src, item.alt, realSrc);
        });

        const actions = document.createElement("div");
        actions.className = "editor-img-actions";

        if (isSketchImageSrc(realSrc)) {
          const editBtn = document.createElement("button");
          editBtn.type = "button";
          editBtn.className = "editor-img-btn";
          editBtn.textContent = t("editBtn");
          editBtn.title = t("editSketch");
          editBtn.addEventListener("click", () => {
            openSketchPad(realSrc);
          });
          actions.appendChild(editBtn);
        }

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "editor-img-btn editor-img-btn--del";
        delBtn.textContent = "×";
        delBtn.title = t("undoRemoveImage");
        delBtn.setAttribute("aria-label", delBtn.title);
        delBtn.addEventListener("click", () => {
          recordUndo(t("undoRemoveImage"));
          const cur = ta.value;
          const before = cur.slice(0, item.index);
          const after = cur.slice(item.index + item.length);
          let nextVal;
          if (before.endsWith("\n") && after.startsWith("\n")) {
            nextVal = before + after.slice(1);
          } else if (!before && after.startsWith("\n")) {
            nextVal = after.slice(1);
          } else if (before.endsWith("\n") && !after) {
            nextVal = before.slice(0, -1);
          } else {
            nextVal = before + after;
          }
          ta.value = nextVal;
          const savedVal = restoreEmbeds(nextVal);
          if (field === "summary") note.summary = savedVal;
          else row[field] = savedVal;
          note.updatedAt = Date.now();
          autoResize(ta);
          refreshImageStrip();
          persistData(note);
        });
        actions.appendChild(delBtn);

        const meta = document.createElement("div");
        meta.className = "editor-img-meta";
        const nameEl = document.createElement("span");
        nameEl.className = "editor-img-name";
        nameEl.textContent = item.alt || `Image ${idx + 1}`;
        meta.appendChild(nameEl);

        card.append(thumb, actions, meta);
        imgStrip.appendChild(card);
      });
      hydrateTauriImages(imgStrip);
    };

    ta._imageStrip = imgStrip;
    ta._refreshImageStrip = refreshImageStrip;
    refreshImageStrip();

    const editKey = `edit:${note.id}:${row ? row.id : "summary"}:${field}`;
    const cueBeforeEdit = field === "cue" && row ? (row.cue || "") : "";
    const flushCueRename = () => {
      pendingCueRenameFlush = null;
      if (field !== "cue" || !row) return 0;
      const liveNote = data.notes.find((n) => n.id === note.id);
      const liveRow = liveNote && Array.isArray(liveNote.rows) ? liveNote.rows.find((r) => r.id === row.id) : null;
      if (!liveNote || !liveRow) return 0;
      return commitKeyTermRename(liveNote, liveRow, cueBeforeEdit, liveRow.cue || "", { skipUndo: true });
    };
    ta.addEventListener("input", () => {
      recordUndo(
        field === "summary" ? t("undoEditSummary") : field === "cue" ? t("undoEditCue") : t("undoEditNotes"),
        editKey
      );
      applyShorthandOnInput(ta, row);
      const savedVal = restoreEmbeds(ta.value);
      if (field === "summary") note.summary = savedVal;
      else row[field] = savedVal;
      if (field === "cue" && row) {
        pendingCueRenameFlush = flushCueRename;
      }
      note.updatedAt = Date.now();
      autoResize(ta);
      refreshImageStrip();
      logEditActivityThrottled(note.id);
      persistData(note);
    });

    const applyWrap = (open, close) => {
      const s = ta.selectionStart;
      const end = ta.selectionEnd;
      const val = ta.value;
      const sel = val.slice(s, end);
      recordUndo(t("undoFormatText"), editKey);
      const alreadyOuter =
        s >= open.length &&
        val.slice(s - open.length, s) === open &&
        val.slice(end, end + close.length) === close;
      if (alreadyOuter) {
        ta.value = val.slice(0, s - open.length) + sel + val.slice(end + close.length);
        ta.selectionStart = s - open.length;
        ta.selectionEnd = end - open.length;
      } else if (sel.startsWith(open) && sel.endsWith(close) && sel.length >= open.length + close.length) {
        const inner = sel.slice(open.length, sel.length - close.length);
        ta.value = val.slice(0, s) + inner + val.slice(end);
        ta.selectionStart = s;
        ta.selectionEnd = s + inner.length;
      } else {
        ta.value = val.slice(0, s) + open + sel + close + val.slice(end);
        ta.selectionStart = s + open.length;
        ta.selectionEnd = s + open.length + sel.length;
      }
      const savedVal = restoreEmbeds(ta.value);
      if (field === "summary") note.summary = savedVal;
      else row[field] = savedVal;
      note.updatedAt = Date.now();
      autoResize(ta);
      refreshImageStrip();
      persistData(note);
    };

    const insertSnippet = (snippet) => {
      const s = ta.selectionStart;
      const end = ta.selectionEnd;
      recordUndo(t("undoInsertSnippet"), editKey);
      ta.value = ta.value.slice(0, s) + snippet + ta.value.slice(end);
      ta.selectionStart = ta.selectionEnd = s + snippet.length;
      const savedVal = restoreEmbeds(ta.value);
      if (field === "summary") note.summary = savedVal;
      else row[field] = savedVal;
      note.updatedAt = Date.now();
      autoResize(ta);
      refreshImageStrip();
      persistData(note);
    };

    ta._applyWrap = applyWrap;
    ta._insertSnippet = insertSnippet;
    ta._editorCtx = { note, row, field, rowIdx };

    ta.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (ta._acHandleKey && ta._acHandleKey(e)) return;
      const mod = e.ctrlKey || e.metaKey;

      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        clearUndoDedupe();
        editingTarget = null;
        renderPaper();
        return;
      }

      // Quick Markdown wrap shortcuts: Ctrl+B bold, Ctrl+I italic, Ctrl+H highlight, Ctrl+M math
      if (mod && !e.shiftKey && !e.altKey) {
        const k = e.key.toLowerCase();
        const wrapMap = { b: ["**", "**"], i: ["*", "*"], h: ["==", "=="], m: ["$", "$"] };
        if (wrapMap[k]) {
          e.preventDefault();
          applyWrap(wrapMap[k][0], wrapMap[k][1]);
          return;
        }
      }

      // Alt + Up / Down: reorder current row up or down while keeping focus
      if (e.altKey && !mod && row && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        const delta = e.key === "ArrowUp" ? -1 : 1;
        const nextIdx = rowIdx + delta;
        if (nextIdx >= 0 && nextIdx < note.rows.length) {
          editingTarget = { rowId: row.id, field };
          moveRow(note, rowIdx, delta);
        }
        return;
      }

      // Ctrl+Enter: commit & add new row below
      if (mod && e.key === "Enter") {
        e.preventDefault();
        clearUndoDedupe();
        if (field === "summary") {
          editingTarget = null;
          renderPaper();
        } else {
          addRow(note, rowIdx, "cue");
        }
        return;
      }

      // Shift+Enter: insert newline (auto-continue dash / numbered list with current indent)
      if (e.key === "Enter" && e.shiftKey) {
        e.preventDefault();
        const s = ta.selectionStart;
        const end = ta.selectionEnd;
        const before = ta.value.slice(0, s);
        const lineStart = before.lastIndexOf("\n") + 1;
        const currentLine = before.slice(lineStart);
        let insert = "\n";
        const bulletMatch = currentLine.match(/^(\s*[-*•]\s+)/);
        const numMatch = currentLine.match(/^(\s*)(\d+)([.)]\s+)/);
        if (bulletMatch) {
          insert = "\n" + bulletMatch[1];
        } else if (numMatch) {
          insert = `\n${numMatch[1]}${Number(numMatch[2]) + 1}${numMatch[3]}`;
        }
        recordUndo(t("undoNewline"), editKey);
        ta.value = before + insert + ta.value.slice(end);
        ta.selectionStart = ta.selectionEnd = s + insert.length;
        const savedVal = restoreEmbeds(ta.value);
        if (field === "summary") note.summary = savedVal;
        else row[field] = savedVal;
        note.updatedAt = Date.now();
        autoResize(ta);
        if (typeof ta._refreshImageStrip === "function") ta._refreshImageStrip();
        persistData(note);
        return;
      }

      // Plain Enter: render Markdown & exit edit mode
      if (e.key === "Enter" && !e.shiftKey && !mod && !e.altKey) {
        e.preventDefault();
        clearUndoDedupe();
        editingTarget = null;
        renderPaper();
        renderSidebar();
        syncSplitPane();
        return;
      }

      // Ctrl+Tab / Ctrl+Shift+Tab: switch between Cue and Notes cells
      if (e.key === "Tab" && mod && row) {
        e.preventDefault();
        clearUndoDedupe();
        if (e.shiftKey && field === "notes") {
          editingTarget = { rowId: row.id, field: "cue" };
        } else if (!e.shiftKey && field === "cue") {
          editingTarget = { rowId: row.id, field: "notes" };
        } else if (!e.shiftKey && field === "notes" && rowIdx + 1 < note.rows.length) {
          editingTarget = { rowId: note.rows[rowIdx + 1].id, field: "cue" };
        }
        renderPaper();
        return;
      }

      // Tab / Shift+Tab: indent / outdent current line(s) by 2 spaces
      if (e.key === "Tab" && !mod) {
        e.preventDefault();
        recordUndo(e.shiftKey ? t("undoOutdent") : t("undoIndent"), editKey);
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        const val = ta.value;
        const blockStart = val.lastIndexOf("\n", start - 1) + 1;
        const blockEndIdx = val.indexOf("\n", end);
        const blockEnd = blockEndIdx === -1 ? val.length : blockEndIdx;
        const selected = val.slice(blockStart, blockEnd);
        const lines = selected.split("\n");

        let newLines;
        let deltaStart = 0;
        let deltaEnd = 0;

        if (!e.shiftKey) {
          newLines = lines.map((l) => "  " + l);
          deltaStart = 2;
          deltaEnd = lines.length * 2;
        } else {
          newLines = lines.map((l, i) => {
            const m = l.match(/^ {1,2}/);
            const removed = m ? m[0].length : 0;
            if (i === 0) deltaStart = -removed;
            deltaEnd -= removed;
            return l.slice(removed);
          });
        }

        const replaced = newLines.join("\n");
        ta.value = val.slice(0, blockStart) + replaced + val.slice(blockEnd);
        ta.selectionStart = Math.max(blockStart, start + deltaStart);
        ta.selectionEnd = Math.max(ta.selectionStart, end + deltaEnd);

        const savedVal = restoreEmbeds(ta.value);
        if (field === "summary") note.summary = savedVal;
        else row[field] = savedVal;
        note.updatedAt = Date.now();
        autoResize(ta);
        if (typeof ta._refreshImageStrip === "function") ta._refreshImageStrip();
        persistData(note);
      }
    });

    ta.addEventListener("paste", (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type && item.type.startsWith("image/")) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) {
            insertImageIntoTarget(file, { textarea: ta, row, field, rowId: row ? row.id : null });
          }
          return;
        }
      }
    });

    ta.addEventListener("dragover", (e) => {
      if (e.dataTransfer?.types?.includes("Files")) {
        e.preventDefault();
        ta.classList.add("is-dragover");
      }
    });
    ta.addEventListener("dragleave", () => ta.classList.remove("is-dragover"));
    ta.addEventListener("drop", (e) => {
      ta.classList.remove("is-dragover");
      const file = Array.from(e.dataTransfer?.files || []).find((f) => f.type.startsWith("image/"));
      if (file) {
        e.preventDefault();
        insertImageIntoTarget(file, { textarea: ta, row, field, rowId: row ? row.id : null });
      }
    });

    ta.addEventListener("blur", (e) => {
      clearUndoDedupe();
      lastFocusedEditor = {
        rowId: row ? row.id : null,
        field,
        start: ta.selectionStart,
        end: ta.selectionEnd,
      };
      // Ignore blur if clicking inside the symbol picker sheet, sketch modal, context menu, image strip, wiki-link suggest, or another editor
      const related = e.relatedTarget;
      if (
        related &&
        (related.closest("#sheet-dialog") ||
          related.closest("#sketch-dialog") ||
          related.closest(".context-menu") ||
          related.closest(".editor-image-strip") ||
          related.closest(".wikilink-suggest") ||
          related.closest(".cell-editor"))
      ) {
        return;
      }
      // Delay slightly so click events on buttons still fire before DOM swaps
      setTimeout(() => {
        if (isCapturingScreen) return;
        if (activeContextMenu) return;
        if (!document.getElementById("sheet-backdrop").hidden) return;
        if (!document.getElementById("sketch-backdrop").hidden) return;
        if (!document.getElementById("lightbox").hidden) return;
        if (
          editingTarget &&
          ((field === "summary" && editingTarget.summary) ||
            (row && editingTarget.rowId === row.id && editingTarget.field === field))
        ) {
          editingTarget = null;
          renderPaper();
          renderSidebar();
          syncSplitPane();
        }
      }, 90);
    });

    attachWikiLinkAutocomplete(ta, note, row, field);

    return ta;
  }

  // ---------- Per-Note Scroll Persistence ----------
  function getActiveScrollContainer() {
    if (isWideViewport() && Boolean(splitNoteId)) {
      return document.getElementById("paper-wrap");
    }
    return document.getElementById("workspace");
  }

  function saveCurrentNoteScroll() {
    const ws = getActiveScrollContainer();
    const note = getActiveNote();
    if (!ws || !note || (mode !== "write" && mode !== "filter")) return;
    if (!ui.scrollByNote || typeof ui.scrollByNote !== "object") ui.scrollByNote = {};
    const top = Math.round(ws.scrollTop || 0);
    if (top <= 0) {
      delete ui.scrollByNote[note.id];
    } else {
      ui.scrollByNote[note.id] = top;
      const keys = Object.keys(ui.scrollByNote);
      while (keys.length > 30) {
        delete ui.scrollByNote[keys.shift()];
      }
    }
    saveUiPrefs();
  }

  function restoreNoteScroll(noteId) {
    const ws = getActiveScrollContainer();
    if (!ws || (mode !== "write" && mode !== "filter")) return;
    const saved = ui.scrollByNote && Number(ui.scrollByNote[noteId]);
    ws.scrollTop = Number.isFinite(saved) && saved > 0 ? saved : 0;
  }

  // ---------- CRUD Actions ----------
  function selectNote(noteId, focusRowId = null) {
    if (!noteId || !data.notes.some((n) => n.id === noteId)) return;
    saveCurrentNoteScroll();
    vaultGraphSubjectId = null;
    if (splitNoteId && splitNoteId === noteId) {
      closeSplitView();
    }
    data.activeNoteId = noteId;
    editingTarget = null;
    revealedIds.clear();
    rememberedIds.clear();
    persistData();
    renderChrome();
    renderSidebar();
    renderPaper();
    requestAnimationFrame(() => {
      if (focusRowId) {
        flashAndScrollRow(document.getElementById("paper"), focusRowId);
      } else {
        restoreNoteScroll(noteId);
      }
    });
  }

  function createNewNote(subjectId, initialTitle = null, initialCue = "") {
    saveCurrentNoteScroll();
    vaultGraphSubjectId = null;
    let targetSubjectId = subjectId;
    if (!targetSubjectId) {
      const active = getActiveNote();
      targetSubjectId = active ? active.subjectId : data.subjects[0]?.id;
    }
    if (!targetSubjectId) {
      const newSub = { id: createId("sub"), name: t("generalSubject"), collapsed: false };
      data.subjects.push(newSub);
      targetSubjectId = newSub.id;
    }
    const sub = getSubject(targetSubjectId);
    if (sub) sub.collapsed = false;

    const hasCustomTitle = typeof initialTitle === "string" && initialTitle.trim().length > 0;
    const note = {
      id: createId("note"),
      subjectId: targetSubjectId,
      title: hasCustomTitle ? initialTitle.trim() : t("newNoteTitle"),
      date: todayISO(),
      slides: "",
      url: "",
      updatedAt: Date.now(),
      rows: [
        { id: createId("r"), cue: typeof initialCue === "string" ? initialCue.trim() : "", notes: "", starred: false, question: false },
      ],
      summary: "",
    };
    data.notes.unshift(note);
    prependNoteToOrder(targetSubjectId, note.id);
    data.activeNoteId = note.id;
    mode = "write";
    editingTarget = hasCustomTitle ? { rowId: note.rows[0].id, field: "notes" } : null;
    revealedIds.clear();
    rememberedIds.clear();
    persistData(note);
    renderChrome();
    renderSidebar();
    renderPaper();
    syncSplitPane();
    closeMobileSidebar();

    if (!hasCustomTitle) {
      requestAnimationFrame(() => {
        const titleInput = document.querySelector(".note-title-input");
        if (titleInput) {
          titleInput.focus();
          titleInput.select();
        }
      });
    }
  }

  function addRow(note, afterIdx, focusField = "cue") {
    recordUndo(t("undoAddRow"));
    const newRow = {
      id: createId("r"),
      cue: "",
      notes: "",
      starred: false,
      question: false,
      eqNumber: "",
    };
    const insertAt = Math.min(note.rows.length, Math.max(0, afterIdx + 1));
    note.rows.splice(insertAt, 0, newRow);
    note.updatedAt = Date.now();
    editingTarget = { rowId: newRow.id, field: focusField };
    persistData(note);
    renderPaper();
  }

  function moveRow(note, idx, delta) {
    const next = idx + delta;
    if (next < 0 || next >= note.rows.length) return;
    recordUndo(t("undoReorderRow"));
    const [moved] = note.rows.splice(idx, 1);
    note.rows.splice(next, 0, moved);
    note.updatedAt = Date.now();
    persistData(note);
    renderPaper();
  }

  function deleteRow(note, idx) {
    const removed = note.rows[idx];
    if (!removed) return;
    clearPendingRenameFlushes();
    recordUndo(t("undoDeleteRow"));
    note.rows.splice(idx, 1);
    if (note.rows.length === 0) {
      note.rows.push({ id: createId("r"), cue: "", notes: "", starred: false, question: false });
    }
    note.updatedAt = Date.now();
    editingTarget = null;
    persistData(note);
    renderPaper();
    renderSidebar();
    showToast(t("rowDeleted"), () => {
      note.rows.splice(Math.min(idx, note.rows.length), 0, removed);
      note.updatedAt = Date.now();
      persistData(note);
      renderPaper();
      renderSidebar();
    });
  }

  function setMode(nextMode) {
    mode = nextMode;
    if (nextMode !== "write") editingTarget = null;
    if (nextMode === "recall") {
      srsRevealed = false;
      recallView = buildSrsDueQueue().length > 0 ? "due" : "note";
    }
    renderChrome();
    renderPaper();
  }

  // ---------- Symbols & LaTeX Sheet (Tabbed, General-Purpose) ----------
  let activeSymbolsTab = "latex";

  const SYMBOL_ITEMS = [
    { en: "→", vi: "→", code: "->", insert: "→ " },
    { en: "⇒", vi: "⇒", code: "=>", insert: "⇒ " },
    { en: "↔", vi: "↔", code: "<->", insert: "↔ " },
    { en: "≠", vi: "≠", code: "!=", insert: "≠ " },
    { en: "≤", vi: "≤", code: "<=", insert: "≤ " },
    { en: "≥", vi: "≥", code: ">=", insert: "≥ " },
    { en: "≈", vi: "≈", code: "~=", insert: "≈ " },
    { en: "±", vi: "±", code: "+-", insert: "± " },
    { en: "★ Key", vi: "★ Trọng tâm", code: "!! ", insert: "★ " },
    { en: "? Review", vi: "? Xem lại", code: "?? ", insert: "? " },
  ];

  const BASIC_LATEX_ITEMS = [
    { en: "Fraction", vi: "Phân số", code: "\\frac{a}{b}", insert: "$\\frac{a}{b}$" },
    { en: "Square Root", vi: "Căn bậc hai", code: "\\sqrt{x}", insert: "$\\sqrt{x}$" },
    { en: "Limit", vi: "Giới hạn", code: "\\lim_{x\\to 0}", insert: "$\\lim_{x \\to 0}$" },
    { en: "Summation", vi: "Tổng", code: "\\sum_{i=1}^{n}", insert: "$\\sum_{i=1}^{n}$" },
    { en: "Integral", vi: "Tích phân", code: "\\int_{a}^{b}", insert: "$\\int_{a}^{b} f(x)\\,dx$" },
    { en: "Set Membership", vi: "Thuộc / Tập con", code: "\\in / \\subset", insert: "$x \\in A$" },
    { en: "Quantifiers", vi: "Với mọi / Tồn tại", code: "\\forall / \\exists", insert: "$\\forall x \\in \\mathbb{R}$" },
    { en: "Display Equation", vi: "Khối công thức", code: "$$...$$", insert: "\n$$\n\n$$\n" },
    { en: "Numbered Eq.", vi: "Công thức đánh số", code: "$$...$$ #1", insert: "\n$$\nf(x) = \n$$ #1\n" },
  ];

  const ADVANCED_MATH_ITEMS = [
    { en: "Matrix", vi: "Ma trận", code: "bmatrix", insert: "$$\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$$" },
    { en: "Partial Deriv.", vi: "Đạo hàm riêng", code: "\\partial f/\\partial x", insert: "$\\frac{\\partial f}{\\partial x}$" },
    { en: "Gradient", vi: "Gradient", code: "\\nabla f", insert: "$\\nabla f(x)$" },
    { en: "Expectation", vi: "Kỳ vọng", code: "\\mathbb{E}[X]", insert: "$\\mathbb{E}_{x \\sim p}[f(x)]$" },
    { en: "Vector Norm", vi: "Chuẩn L2", code: "\\|x\\|_2", insert: "$\\|x\\|_2$" },
    { en: "Argmax", vi: "Argmax", code: "\\arg\\max", insert: "$\\operatorname*{arg\\,max}_{x} f(x)$" },
    { en: "Conditional Prob.", vi: "XS có điều kiện", code: "P(A \\mid B)", insert: "$P(A \\mid B)$" },
    { en: "Piecewise", vi: "Hệ điều kiện", code: "cases", insert: "$$f(x) = \\begin{cases} x & x \\ge 0 \\\\ 0 & x < 0 \\end{cases}$$" },
    { en: "Vector Space", vi: "Không gian thực", code: "\\mathbb{R}^{m\\times n}", insert: "$\\mathbb{R}^{m \\times n}$" },
  ];

  const BLOCK_ITEMS = [
    { en: "Vector Sketch", vi: "Vẽ phác thảo", code: "Canvas → .svg", action: "sketch" },
    { en: "Function Plot", vi: "Đồ thị hàm số", code: "```plot", insert: "\n```plot\ny = x^3 - 3x\nx: -3..3\nmark: -1, 1\n```\n" },
    { en: "3-Column Table", vi: "Bảng 3 cột", code: "| A | B | C |", insert: "\n| Item | Value | Notes |\n| :--- | :--- | :--- |\n| Row 1 | $x$ | ... |\n| Row 2 | $y$ | ... |\n" },
    { en: "Code Block", vi: "Khối code", code: "```code", insert: "\n```python\n\n```\n" },
  ];

  function openSymbolsSheet() {
    openSheet(t("symbolsTitle"), (body, close) => {
      const lang = getLang();
      const itemLabel = (item) => (lang === "vi" ? item.vi : item.en);

      const insertText = (snippet) => {
        const note = getActiveNote();
        if (note && lastFocusedEditor) {
          if (lastFocusedEditor.field === "summary") {
            const val = note.summary || "";
            const s = lastFocusedEditor.start ?? val.length;
            const e = lastFocusedEditor.end ?? val.length;
            note.summary = val.slice(0, s) + snippet + val.slice(e);
            editingTarget = { summary: true };
            persistData(note);
            close();
            renderPaper();
            return;
          }
          const targetRow = note.rows.find((r) => r.id === lastFocusedEditor.rowId);
          if (targetRow) {
            const val = targetRow[lastFocusedEditor.field] || "";
            const s = lastFocusedEditor.start ?? val.length;
            const e = lastFocusedEditor.end ?? val.length;
            targetRow[lastFocusedEditor.field] = val.slice(0, s) + snippet + val.slice(e);
            editingTarget = { rowId: targetRow.id, field: lastFocusedEditor.field };
            persistData(note);
            close();
            renderPaper();
            return;
          }
        }
        if (navigator.clipboard) {
          navigator.clipboard.writeText(snippet).catch(() => {});
        }
        close();
        showToast(`${t("copiedBtn")}: ${snippet.trim()}`);
      };

      const makeGrid = (items) => {
        const grid = document.createElement("div");
        grid.className = "symbol-grid";
        items.forEach((item) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "symbol-btn";
          btn.innerHTML = `<span class="symbol-btn-preview">${escapeHtml(itemLabel(item))}</span><span class="symbol-btn-code">${escapeHtml(item.code)}</span>`;
          btn.addEventListener("click", () => {
            if (item.action === "sketch") {
              close();
              openSketchPad();
              return;
            }
            insertText(item.insert);
          });
          grid.appendChild(btn);
        });
        return grid;
      };

      const tabs = [
        { id: "shorthand", label: t("tabShorthand") },
        { id: "latex", label: t("tabLatex") },
        { id: "blocks", label: t("tabBlocks") },
        { id: "shortcuts", label: t("tabShortcuts") },
      ];

      const tabBar = document.createElement("div");
      tabBar.className = "segmented symbol-tabs";
      tabBar.setAttribute("role", "tablist");

      const panelHost = document.createElement("div");
      panelHost.className = "symbol-tab-panel";

      const renderTab = (tabId) => {
        activeSymbolsTab = tabId;
        tabBar.querySelectorAll("button").forEach((b) => {
          const active = b.dataset.symTab === tabId;
          b.setAttribute("aria-pressed", String(active));
          b.setAttribute("aria-selected", String(active));
        });
        panelHost.innerHTML = "";

        if (tabId === "shorthand") {
          const sec = document.createElement("div");
          sec.innerHTML = `<p class="symbol-group-title">${escapeHtml(t("groupShorthand"))}</p>`;
          sec.appendChild(makeGrid(SYMBOL_ITEMS));
          panelHost.appendChild(sec);
        } else if (tabId === "latex") {
          const sec1 = document.createElement("div");
          sec1.innerHTML = `<p class="symbol-group-title">${escapeHtml(t("groupBasicLatex"))}</p>`;
          sec1.appendChild(makeGrid(BASIC_LATEX_ITEMS));

          const sec2 = document.createElement("div");
          sec2.innerHTML = `<p class="symbol-group-title">${escapeHtml(t("groupAdvancedMath"))}</p>`;
          sec2.appendChild(makeGrid(ADVANCED_MATH_ITEMS));

          panelHost.append(sec1, sec2);
        } else if (tabId === "blocks") {
          const sec = document.createElement("div");
          sec.innerHTML = `<p class="symbol-group-title">${escapeHtml(t("groupBlocks"))}</p>`;
          sec.appendChild(makeGrid(BLOCK_ITEMS));
          panelHost.appendChild(sec);
        } else {
          const shortcuts = lang === "vi"
            ? [
                ["Hoàn tác / Làm lại", `${formatShortcutDisplay(getShortcut("undo"))} / ${formatShortcutDisplay(getShortcut("redo"))}`],
                ["Đậm / Nghiêng / Tô sáng / Toán", "Ctrl+B / I / H / M"],
                ["Render Markdown & thoát ô", "Enter"],
                ["Xuống dòng (tiếp tục dấu –)", "Shift + Enter"],
                ["Thụt lề / Thụt lùi dòng", "Tab / Shift+Tab"],
                ["Chuyển ô Từ khóa ↔ Nội dung", "Ctrl + Tab"],
                ["Đẩy ý hiện tại lên / xuống", "Alt + ↑ / ↓"],
                ["Thêm ý mới ngay dưới", "Ctrl + Enter"],
                ["Tạo bài giảng mới", formatShortcutDisplay(getShortcut("newNote"))],
                ["Ẩn/hiện thanh môn học", formatShortcutDisplay(getShortcut("toggleSidebar"))],
                ["Bật/tắt chế độ Zen", formatShortcutDisplay(getShortcut("zenMode"))],
                ["Command Palette / Tìm toàn bộ", formatShortcutDisplay(getShortcut("palette"))],
                ["Chế độ chạy lệnh (>)", formatShortcutDisplay(getShortcut("paletteCommands"))],
                ["Tìm nhanh trong bài đang mở", formatShortcutDisplay(getShortcut("findInNote"))],
                ["Chế độ Ghi / Ôn / Lọc / Sơ đồ", `${formatShortcutDisplay(getShortcut("modeWrite"))} / ${formatShortcutDisplay(getShortcut("modeRecall"))} / ${formatShortcutDisplay(getShortcut("modeFilter"))} / ${formatShortcutDisplay(getShortcut("modeMindmap"))}`],
              ]
            : [
                ["Undo / Redo", `${formatShortcutDisplay(getShortcut("undo"))} / ${formatShortcutDisplay(getShortcut("redo"))}`],
                ["Bold / Italic / Highlight / Math", "Ctrl+B / I / H / M"],
                ["Render Markdown & exit cell", "Enter"],
                ["Newline (continue list marker)", "Shift + Enter"],
                ["Indent / Outdent line", "Tab / Shift+Tab"],
                ["Switch Key Terms ↔ Notes", "Ctrl + Tab"],
                ["Move current item up / down", "Alt + ↑ / ↓"],
                ["Add new item below", "Ctrl + Enter"],
                ["New note", formatShortcutDisplay(getShortcut("newNote"))],
                ["Toggle sidebar", formatShortcutDisplay(getShortcut("toggleSidebar"))],
                ["Toggle Zen Mode", formatShortcutDisplay(getShortcut("zenMode"))],
                ["Command Palette / Search all notes", formatShortcutDisplay(getShortcut("palette"))],
                ["Command mode (>)", formatShortcutDisplay(getShortcut("paletteCommands"))],
                ["Find in current note", formatShortcutDisplay(getShortcut("findInNote"))],
                ["Write / Recall / Filter / Mindmap", `${formatShortcutDisplay(getShortcut("modeWrite"))} / ${formatShortcutDisplay(getShortcut("modeRecall"))} / ${formatShortcutDisplay(getShortcut("modeFilter"))} / ${formatShortcutDisplay(getShortcut("modeMindmap"))}`],
              ];
          const sec = document.createElement("div");
          sec.innerHTML = `
            <p class="symbol-group-title">${escapeHtml(t("groupShortcuts"))}</p>
            <div class="shortcut-list">
              ${shortcuts.map(([desc, keys]) => `<div class="shortcut-item"><span>${escapeHtml(desc)}</span><kbd>${escapeHtml(keys)}</kbd></div>`).join("")}
            </div>
          `;
          panelHost.appendChild(sec);
        }
      };

      tabs.forEach((tab) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("role", "tab");
        btn.dataset.symTab = tab.id;
        btn.textContent = tab.label;
        btn.addEventListener("click", () => renderTab(tab.id));
        tabBar.appendChild(btn);
      });

      body.append(tabBar, panelHost);
      renderTab(activeSymbolsTab);
    });
  }

  // ---------- Editable Vector Sketch Pad (Canvas 2D -> SVG with embedded JSON) ----------
  const SKETCH_W = 800;
  const SKETCH_H = 480;
  const sketchState = {
    open: false,
    initialized: false,
    tool: "pen",
    color: "#1c1c1e",
    width: 2,
    showGrid: true,
    items: [],
    undo: [],
    redo: [],
    selectedIdx: -1,
    draft: null,
    dragging: null,
    editingPath: null,
    editingTextIdx: -1,
    textDraftPos: null,
  };

  function cloneSketchItems(items) {
    return JSON.parse(JSON.stringify(items || []));
  }

  function pushSketchUndo() {
    sketchState.undo.push(cloneSketchItems(sketchState.items));
    if (sketchState.undo.length > 60) sketchState.undo.shift();
    sketchState.redo = [];
    updateSketchHistoryButtons();
  }

  function updateSketchHistoryButtons() {
    const u = document.getElementById("sketch-undo");
    const r = document.getElementById("sketch-redo");
    if (u) u.disabled = sketchState.undo.length === 0;
    if (r) r.disabled = sketchState.redo.length === 0;
  }

  function serializeSketchToSvg(items) {
    const doc = { v: 1, w: SKETCH_W, h: SKETCH_H, items };
    const metaB64 = encodeUtf8Base64(JSON.stringify(doc));
    const parts = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SKETCH_W} ${SKETCH_H}" width="${SKETCH_W}" height="${SKETCH_H}">`,
      `<metadata id="ln-sketch">${metaB64}</metadata>`,
      `<rect x="0" y="0" width="${SKETCH_W}" height="${SKETCH_H}" rx="10" fill="#ffffff" />`,
    ];

    const f = (n) => Number(n.toFixed(1));
    for (const it of items) {
      const col = escapeHtml(it.color || "#1c1c1e");
      const sw = f(it.width || 2);
      if (it.type === "pen" && Array.isArray(it.pts) && it.pts.length > 0) {
        if (it.pts.length === 1) {
          parts.push(`<circle cx="${f(it.pts[0][0])}" cy="${f(it.pts[0][1])}" r="${f(sw / 2)}" fill="${col}" />`);
        } else {
          const d = it.pts.map((p, idx) => `${idx === 0 ? "M" : "L"}${f(p[0])} ${f(p[1])}`).join(" ");
          parts.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" />`);
        }
      } else if (it.type === "line") {
        parts.push(`<line x1="${f(it.x1)}" y1="${f(it.y1)}" x2="${f(it.x2)}" y2="${f(it.y2)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" />`);
      } else if (it.type === "arrow") {
        const dx = it.x2 - it.x1;
        const dy = it.y2 - it.y1;
        const angle = Math.atan2(dy, dx);
        const headLen = Math.max(10, sw * 4.5);
        const x3 = it.x2 - headLen * Math.cos(angle - Math.PI / 6);
        const y3 = it.y2 - headLen * Math.sin(angle - Math.PI / 6);
        const x4 = it.x2 - headLen * Math.cos(angle + Math.PI / 6);
        const y4 = it.y2 - headLen * Math.sin(angle + Math.PI / 6);
        parts.push(`<line x1="${f(it.x1)}" y1="${f(it.y1)}" x2="${f(it.x2)}" y2="${f(it.y2)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" />`);
        parts.push(`<polygon points="${f(it.x2)},${f(it.y2)} ${f(x3)},${f(y3)} ${f(x4)},${f(y4)}" fill="${col}" />`);
      } else if (it.type === "rect") {
        const rx = Math.min(it.x, it.x + it.w);
        const ry = Math.min(it.y, it.y + it.h);
        const rw = Math.abs(it.w);
        const rh = Math.abs(it.h);
        parts.push(`<rect x="${f(rx)}" y="${f(ry)}" width="${f(rw)}" height="${f(rh)}" rx="6" fill="none" stroke="${col}" stroke-width="${sw}" />`);
      } else if (it.type === "ellipse") {
        parts.push(`<ellipse cx="${f(it.cx)}" cy="${f(it.cy)}" rx="${f(Math.abs(it.rx))}" ry="${f(Math.abs(it.ry))}" fill="none" stroke="${col}" stroke-width="${sw}" />`);
      } else if (it.type === "text" && it.text) {
        const sz = f(it.size || 18);
        parts.push(
          `<text x="${f(it.x)}" y="${f(it.y)}" fill="${col}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="${sz}" font-weight="500">${escapeHtml(it.text)}</text>`
        );
      }
    }

    parts.push("</svg>");
    return parts.join("\n");
  }

  function parseSketchFromSvg(svgText) {
    const m = String(svgText || "").match(/<metadata\s+id=["']ln-sketch["'][^>]*>([\s\S]*?)<\/metadata>/i);
    if (!m) return null;
    try {
      const raw = decodeUtf8Base64(m[1].trim());
      const doc = JSON.parse(raw);
      if (doc && doc.v === 1 && Array.isArray(doc.items)) return doc;
    } catch (_) {}
    return null;
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-6) return Math.hypot(px - x1, py - y1);
    const tVal = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + tVal * dx), py - (y1 + tVal * dy));
  }

  function getItemBounds(it) {
    if (it.type === "pen" && it.pts && it.pts.length) {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const [x, y] of it.pts) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
      return { x: minX - 4, y: minY - 4, w: Math.max(8, maxX - minX + 8), h: Math.max(8, maxY - minY + 8) };
    }
    if (it.type === "line" || it.type === "arrow") {
      const minX = Math.min(it.x1, it.x2);
      const minY = Math.min(it.y1, it.y2);
      return { x: minX - 6, y: minY - 6, w: Math.abs(it.x2 - it.x1) + 12, h: Math.abs(it.y2 - it.y1) + 12 };
    }
    if (it.type === "rect") {
      return { x: Math.min(it.x, it.x + it.w), y: Math.min(it.y, it.y + it.h), w: Math.abs(it.w), h: Math.abs(it.h) };
    }
    if (it.type === "ellipse") {
      return { x: it.cx - Math.abs(it.rx), y: it.cy - Math.abs(it.ry), w: Math.abs(it.rx) * 2, h: Math.abs(it.ry) * 2 };
    }
    if (it.type === "text") {
      const sz = it.size || 18;
      const approxW = Math.max(24, String(it.text || "").length * sz * 0.56);
      return { x: it.x - 4, y: it.y - sz, w: approxW + 8, h: sz + 8 };
    }
    return { x: 0, y: 0, w: 0, h: 0 };
  }

  function hitTestSketchItem(it, px, py) {
    const tol = Math.max(10, (it.width || 2) + 8);
    if (it.type === "pen" && it.pts && it.pts.length) {
      if (it.pts.length === 1) return Math.hypot(px - it.pts[0][0], py - it.pts[0][1]) <= tol;
      for (let i = 1; i < it.pts.length; i++) {
        if (distToSegment(px, py, it.pts[i - 1][0], it.pts[i - 1][1], it.pts[i][0], it.pts[i][1]) <= tol) {
          return true;
        }
      }
      return false;
    }
    if (it.type === "line" || it.type === "arrow") {
      return distToSegment(px, py, it.x1, it.y1, it.x2, it.y2) <= tol;
    }
    if (it.type === "rect") {
      const b = getItemBounds(it);
      const inOuter = px >= b.x - tol && px <= b.x + b.w + tol && py >= b.y - tol && py <= b.y + b.h + tol;
      const inInner = px >= b.x + tol && px <= b.x + b.w - tol && py >= b.y + tol && py <= b.y + b.h - tol;
      return inOuter && !inInner;
    }
    if (it.type === "ellipse") {
      const rx = Math.max(4, Math.abs(it.rx));
      const ry = Math.max(4, Math.abs(it.ry));
      const norm = Math.hypot((px - it.cx) / rx, (py - it.cy) / ry);
      const edgeTol = tol / Math.min(rx, ry);
      return Math.abs(norm - 1) <= Math.max(0.18, edgeTol);
    }
    if (it.type === "text") {
      const b = getItemBounds(it);
      return px >= b.x - 4 && px <= b.x + b.w + 4 && py >= b.y - 4 && py <= b.y + b.h + 4;
    }
    return false;
  }

  function findSketchHit(px, py) {
    for (let i = sketchState.items.length - 1; i >= 0; i--) {
      if (hitTestSketchItem(sketchState.items[i], px, py)) return i;
    }
    return -1;
  }

  function moveSketchItem(it, dx, dy) {
    if (it.type === "pen" && it.pts) {
      for (const p of it.pts) {
        p[0] += dx;
        p[1] += dy;
      }
    } else if (it.type === "line" || it.type === "arrow") {
      it.x1 += dx;
      it.y1 += dy;
      it.x2 += dx;
      it.y2 += dy;
    } else if (it.type === "rect" || it.type === "text") {
      it.x += dx;
      it.y += dy;
    } else if (it.type === "ellipse") {
      it.cx += dx;
      it.cy += dy;
    }
  }

  function drawSketchItem(ctx, it) {
    ctx.save();
    ctx.strokeStyle = it.color || "#1c1c1e";
    ctx.fillStyle = it.color || "#1c1c1e";
    ctx.lineWidth = it.width || 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (it.type === "pen" && it.pts && it.pts.length) {
      if (it.pts.length === 1) {
        ctx.beginPath();
        ctx.arc(it.pts[0][0], it.pts[0][1], (it.width || 2) / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(it.pts[0][0], it.pts[0][1]);
        for (let i = 1; i < it.pts.length; i++) ctx.lineTo(it.pts[i][0], it.pts[i][1]);
        ctx.stroke();
      }
    } else if (it.type === "line") {
      ctx.beginPath();
      ctx.moveTo(it.x1, it.y1);
      ctx.lineTo(it.x2, it.y2);
      ctx.stroke();
    } else if (it.type === "arrow") {
      ctx.beginPath();
      ctx.moveTo(it.x1, it.y1);
      ctx.lineTo(it.x2, it.y2);
      ctx.stroke();
      const angle = Math.atan2(it.y2 - it.y1, it.x2 - it.x1);
      const headLen = Math.max(10, (it.width || 2) * 4.5);
      ctx.beginPath();
      ctx.moveTo(it.x2, it.y2);
      ctx.lineTo(it.x2 - headLen * Math.cos(angle - Math.PI / 6), it.y2 - headLen * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(it.x2 - headLen * Math.cos(angle + Math.PI / 6), it.y2 - headLen * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    } else if (it.type === "rect") {
      const rx = Math.min(it.x, it.x + it.w);
      const ry = Math.min(it.y, it.y + it.h);
      const rw = Math.abs(it.w);
      const rh = Math.abs(it.h);
      const r = Math.min(6, rw / 2, rh / 2);
      ctx.beginPath();
      ctx.moveTo(rx + r, ry);
      ctx.lineTo(rx + rw - r, ry);
      ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r);
      ctx.lineTo(rx + rw, ry + rh - r);
      ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh);
      ctx.lineTo(rx + r, ry + rh);
      ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r);
      ctx.lineTo(rx, ry + r);
      ctx.quadraticCurveTo(rx, ry, rx + r, ry);
      ctx.stroke();
    } else if (it.type === "ellipse") {
      ctx.beginPath();
      ctx.ellipse(it.cx, it.cy, Math.max(1, Math.abs(it.rx)), Math.max(1, Math.abs(it.ry)), 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (it.type === "text" && it.text) {
      ctx.font = `500 ${it.size || 18}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
      ctx.fillText(it.text, it.x, it.y);
    }
    ctx.restore();
  }

  function renderSketchCanvas() {
    const canvas = document.getElementById("sketch-canvas");
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== SKETCH_W * dpr || canvas.height !== SKETCH_H * dpr) {
      canvas.width = SKETCH_W * dpr;
      canvas.height = SKETCH_H * dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);

    // Paper white background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, SKETCH_W, SKETCH_H);

    // Optional dot grid (visual aid only, not exported)
    if (sketchState.showGrid) {
      ctx.fillStyle = "rgba(60, 60, 67, 0.16)";
      for (let gx = 20; gx < SKETCH_W; gx += 20) {
        for (let gy = 20; gy < SKETCH_H; gy += 20) {
          ctx.fillRect(gx - 0.75, gy - 0.75, 1.5, 1.5);
        }
      }
    }

    for (let i = 0; i < sketchState.items.length; i++) {
      if (i === sketchState.editingTextIdx) continue;
      drawSketchItem(ctx, sketchState.items[i]);
    }
    if (sketchState.draft) {
      drawSketchItem(ctx, sketchState.draft);
    }

    // Selection bounding box
    if (sketchState.selectedIdx >= 0 && sketchState.items[sketchState.selectedIdx]) {
      const b = getItemBounds(sketchState.items[sketchState.selectedIdx]);
      ctx.save();
      ctx.strokeStyle = "#007aff";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
      ctx.restore();
    }

    ctx.restore();
  }

  function setSketchTool(tool) {
    commitSketchTextInput();
    sketchState.tool = tool;
    if (tool !== "select") sketchState.selectedIdx = -1;
    const canvas = document.getElementById("sketch-canvas");
    if (canvas) canvas.dataset.tool = tool;
    document.querySelectorAll("[data-sketch-tool]").forEach((btn) => {
      const active = btn.dataset.sketchTool === tool;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    renderSketchCanvas();
  }

  function commitSketchTextInput() {
    const input = document.getElementById("sketch-text-input");
    if (!input || input.hidden) return;
    const val = input.value.trim();
    input.hidden = true;
    input.value = "";
    if (sketchState.editingTextIdx >= 0) {
      const idx = sketchState.editingTextIdx;
      sketchState.editingTextIdx = -1;
      if (val) {
        pushSketchUndo();
        sketchState.items[idx].text = val;
      } else {
        pushSketchUndo();
        sketchState.items.splice(idx, 1);
        sketchState.selectedIdx = -1;
      }
    } else if (val && sketchState.textDraftPos) {
      pushSketchUndo();
      sketchState.items.push({
        type: "text",
        color: sketchState.color,
        size: sketchState.width > 2.5 ? 21 : 17,
        x: sketchState.textDraftPos.x,
        y: sketchState.textDraftPos.y,
        text: val,
      });
    }
    sketchState.textDraftPos = null;
    renderSketchCanvas();
  }

  function openSketchTextInputAt(cx, cy, existingIdx = -1) {
    const input = document.getElementById("sketch-text-input");
    const stage = document.getElementById("sketch-stage");
    if (!input || !stage) return;
    sketchState.editingTextIdx = existingIdx;
    sketchState.textDraftPos = { x: cx, y: cy };
    const pctX = Math.max(2, Math.min(82, (cx / SKETCH_W) * 100));
    const pctY = Math.max(2, Math.min(88, ((cy - 18) / SKETCH_H) * 100));
    input.style.left = `${pctX}%`;
    input.style.top = `${pctY}%`;
    input.style.color = existingIdx >= 0 ? sketchState.items[existingIdx].color : sketchState.color;
    input.value = existingIdx >= 0 ? sketchState.items[existingIdx].text : "";
    input.hidden = false;
    renderSketchCanvas();
    setTimeout(() => {
      input.focus();
      input.select();
    }, 0);
  }

  function getSketchCoords(e) {
    const canvas = document.getElementById("sketch-canvas");
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(SKETCH_W, ((e.clientX - rect.left) / rect.width) * SKETCH_W)),
      y: Math.max(0, Math.min(SKETCH_H, ((e.clientY - rect.top) / rect.height) * SKETCH_H)),
    };
  }

  function constrainLine(x1, y1, x2, y2, shiftKey) {
    if (!shiftKey) return { x: x2, y: y2 };
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
    return { x: x1 + dist * Math.cos(angle), y: y1 + dist * Math.sin(angle) };
  }

  function initSketchPad() {
    if (sketchState.initialized) return;
    sketchState.initialized = true;

    const canvas = document.getElementById("sketch-canvas");
    const textInput = document.getElementById("sketch-text-input");
    const backdrop = document.getElementById("sketch-backdrop");
    if (!canvas || !textInput || !backdrop) return;

    document.querySelectorAll("[data-sketch-tool]").forEach((btn) => {
      btn.addEventListener("click", () => setSketchTool(btn.dataset.sketchTool));
    });

    const colorHost = document.getElementById("sketch-colors");
    if (colorHost) {
      colorHost.innerHTML = "";
      APP_COLORS.forEach((c) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const active = sketchState.color === c.hex;
        btn.className = `sketch-color-dot${active ? " is-active" : ""}`;
        btn.dataset.sketchColor = c.hex;
        btn.style.setProperty("--swatch", c.swatch || c.hex);
        const lbl = getLang() === "vi" ? c.vi : c.en;
        btn.title = lbl;
        btn.setAttribute("aria-label", lbl);
        btn.setAttribute("aria-pressed", String(active));
        btn.addEventListener("click", () => {
          sketchState.color = c.hex;
          colorHost.querySelectorAll("[data-sketch-color]").forEach((b) => {
            const isSel = b === btn;
            b.classList.toggle("is-active", isSel);
            b.setAttribute("aria-pressed", String(isSel));
          });
          if (sketchState.selectedIdx >= 0 && sketchState.items[sketchState.selectedIdx]) {
            pushSketchUndo();
            sketchState.items[sketchState.selectedIdx].color = sketchState.color;
            renderSketchCanvas();
          }
        });
        colorHost.appendChild(btn);
      });
    }

    document.querySelectorAll("[data-sketch-width]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sketchState.width = Number(btn.dataset.sketchWidth) || 2;
        document.querySelectorAll("[data-sketch-width]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
      });
    });

    document.getElementById("sketch-grid").addEventListener("click", (e) => {
      sketchState.showGrid = !sketchState.showGrid;
      e.currentTarget.classList.toggle("is-active", sketchState.showGrid);
      e.currentTarget.setAttribute("aria-pressed", String(sketchState.showGrid));
      renderSketchCanvas();
    });

    const doSketchUndo = () => {
      commitSketchTextInput();
      if (!sketchState.undo.length) return;
      sketchState.redo.push(cloneSketchItems(sketchState.items));
      sketchState.items = sketchState.undo.pop();
      sketchState.selectedIdx = -1;
      updateSketchHistoryButtons();
      renderSketchCanvas();
    };
    const doSketchRedo = () => {
      commitSketchTextInput();
      if (!sketchState.redo.length) return;
      sketchState.undo.push(cloneSketchItems(sketchState.items));
      sketchState.items = sketchState.redo.pop();
      sketchState.selectedIdx = -1;
      updateSketchHistoryButtons();
      renderSketchCanvas();
    };

    document.getElementById("sketch-undo").addEventListener("click", doSketchUndo);
    document.getElementById("sketch-redo").addEventListener("click", doSketchRedo);

    document.getElementById("sketch-clear").addEventListener("click", () => {
      commitSketchTextInput();
      if (!sketchState.items.length) return;
      pushSketchUndo();
      sketchState.items = [];
      sketchState.selectedIdx = -1;
      renderSketchCanvas();
    });

    document.getElementById("sketch-cancel").addEventListener("click", closeSketchPad);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeSketchPad();
    });

    document.getElementById("sketch-save").addEventListener("click", async () => {
      commitSketchTextInput();
      if (!sketchState.items.length) {
        showToast(t("sketchEmpty"));
        return;
      }
      const note = getActiveNote();
      if (!note) {
        closeSketchPad();
        return;
      }
      try {
        const svgText = serializeSketchToSvg(sketchState.items);
        const existing = sketchState.editingPath;
        const savedPath = await saveSketchSvg(svgText, existing);

        if (existing) {
          if (existing.startsWith("data:") && savedPath !== existing) {
            // Browser fallback: replace inline SVG data URL inside note
            if (note.summary && note.summary.includes(existing)) {
              note.summary = note.summary.split(existing).join(savedPath);
            }
            note.rows.forEach((r) => {
              if (r.cue && r.cue.includes(existing)) r.cue = r.cue.split(existing).join(savedPath);
              if (r.notes && r.notes.includes(existing)) r.notes = r.notes.split(existing).join(savedPath);
            });
            note.updatedAt = Date.now();
            persistData(note);
          }
          renderCache.clear();
          closeSketchPad();
          renderPaper();
          showToast(t("sketchSaved"));
          return;
        }

        // Insert new sketch into active or last focused cell
        const mdSnippet = `![sketch](${savedPath})`;
        recordUndo("Insert sketch");
        let inserted = false;
        if (lastFocusedEditor) {
          if (lastFocusedEditor.field === "summary") {
            const val = note.summary || "";
            const s = lastFocusedEditor.start ?? val.length;
            const e = lastFocusedEditor.end ?? val.length;
            const pre = s > 0 && val[s - 1] !== "\n" ? "\n" : "";
            const suf = e < val.length && val[e] !== "\n" ? "\n" : "";
            note.summary = val.slice(0, s) + pre + mdSnippet + suf + val.slice(e);
            inserted = true;
          } else {
            const targetRow = note.rows.find((r) => r.id === lastFocusedEditor.rowId);
            if (targetRow) {
              const f = lastFocusedEditor.field || "notes";
              const val = targetRow[f] || "";
              const s = lastFocusedEditor.start ?? val.length;
              const e = lastFocusedEditor.end ?? val.length;
              const pre = s > 0 && val[s - 1] !== "\n" ? "\n" : "";
              const suf = e < val.length && val[e] !== "\n" ? "\n" : "";
              targetRow[f] = val.slice(0, s) + pre + mdSnippet + suf + val.slice(e);
              inserted = true;
            }
          }
        }
        if (!inserted) {
          if (!note.rows.length) {
            note.rows.push({ id: createId("row"), cue: "", notes: "", star: false, question: false, remembered: false });
          }
          const lastRow = note.rows[note.rows.length - 1];
          lastRow.notes = (lastRow.notes ? lastRow.notes + "\n" : "") + mdSnippet;
        }
        note.updatedAt = Date.now();
        editingTarget = null;
        renderCache.clear();
        persistData(note);
        closeSketchPad();
        renderPaper();
        showToast(t("sketchSaved"));
      } catch (err) {
        console.warn("Sketch save failed:", err);
        showToast(t("saveError"));
      }
    });

    textInput.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        commitSketchTextInput();
      } else if (e.key === "Escape") {
        e.preventDefault();
        textInput.hidden = true;
        textInput.value = "";
        sketchState.editingTextIdx = -1;
        sketchState.textDraftPos = null;
        renderSketchCanvas();
      }
    });
    textInput.addEventListener("blur", () => {
      if (!textInput.hidden) commitSketchTextInput();
    });

    canvas.addEventListener("dblclick", (e) => {
      const pt = getSketchCoords(e);
      const hit = findSketchHit(pt.x, pt.y);
      if (hit >= 0 && sketchState.items[hit].type === "text") {
        sketchState.selectedIdx = hit;
        openSketchTextInputAt(sketchState.items[hit].x, sketchState.items[hit].y, hit);
      }
    });

    canvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      commitSketchTextInput();
      const pt = getSketchCoords(e);
      canvas.setPointerCapture(e.pointerId);

      if (sketchState.tool === "text") {
        openSketchTextInputAt(pt.x, pt.y + 6);
        return;
      }

      if (sketchState.tool === "eraser") {
        const hit = findSketchHit(pt.x, pt.y);
        if (hit >= 0) {
          pushSketchUndo();
          sketchState.items.splice(hit, 1);
          sketchState.selectedIdx = -1;
          renderSketchCanvas();
        }
        sketchState.dragging = { mode: "erase" };
        return;
      }

      if (sketchState.tool === "select") {
        const hit = findSketchHit(pt.x, pt.y);
        sketchState.selectedIdx = hit;
        if (hit >= 0) {
          sketchState.dragging = {
            mode: "move",
            idx: hit,
            lastX: pt.x,
            lastY: pt.y,
            moved: false,
            snapshot: cloneSketchItems(sketchState.items),
          };
        }
        renderSketchCanvas();
        return;
      }

      // Drawing tools
      if (sketchState.tool === "pen") {
        sketchState.draft = { type: "pen", color: sketchState.color, width: sketchState.width, pts: [[pt.x, pt.y]] };
      } else if (sketchState.tool === "line" || sketchState.tool === "arrow") {
        sketchState.draft = { type: sketchState.tool, color: sketchState.color, width: sketchState.width, x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y };
      } else if (sketchState.tool === "rect") {
        sketchState.draft = { type: "rect", color: sketchState.color, width: sketchState.width, x: pt.x, y: pt.y, w: 0, h: 0 };
      } else if (sketchState.tool === "ellipse") {
        sketchState.draft = { type: "ellipse", color: sketchState.color, width: sketchState.width, startX: pt.x, startY: pt.y, cx: pt.x, cy: pt.y, rx: 0, ry: 0 };
      }
      renderSketchCanvas();
    });

    canvas.addEventListener("pointermove", (e) => {
      const pt = getSketchCoords(e);
      if (sketchState.dragging) {
        if (sketchState.dragging.mode === "erase") {
          const hit = findSketchHit(pt.x, pt.y);
          if (hit >= 0) {
            pushSketchUndo();
            sketchState.items.splice(hit, 1);
            sketchState.selectedIdx = -1;
            renderSketchCanvas();
          }
          return;
        }
        if (sketchState.dragging.mode === "move") {
          const dx = pt.x - sketchState.dragging.lastX;
          const dy = pt.y - sketchState.dragging.lastY;
          if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
            sketchState.dragging.moved = true;
            moveSketchItem(sketchState.items[sketchState.dragging.idx], dx, dy);
            sketchState.dragging.lastX = pt.x;
            sketchState.dragging.lastY = pt.y;
            renderSketchCanvas();
          }
          return;
        }
      }

      const d = sketchState.draft;
      if (!d) return;
      if (d.type === "pen") {
        const prev = d.pts[d.pts.length - 1];
        if (!prev || Math.hypot(pt.x - prev[0], pt.y - prev[1]) >= 2.2) {
          d.pts.push([pt.x, pt.y]);
        }
      } else if (d.type === "line" || d.type === "arrow") {
        const end = constrainLine(d.x1, d.y1, pt.x, pt.y, e.shiftKey);
        d.x2 = end.x;
        d.y2 = end.y;
      } else if (d.type === "rect") {
        let w = pt.x - d.x;
        let h = pt.y - d.y;
        if (e.shiftKey) {
          const side = Math.max(Math.abs(w), Math.abs(h));
          w = Math.sign(w || 1) * side;
          h = Math.sign(h || 1) * side;
        }
        d.w = w;
        d.h = h;
      } else if (d.type === "ellipse") {
        let w = pt.x - d.startX;
        let h = pt.y - d.startY;
        if (e.shiftKey) {
          const side = Math.max(Math.abs(w), Math.abs(h));
          w = Math.sign(w || 1) * side;
          h = Math.sign(h || 1) * side;
        }
        d.cx = d.startX + w / 2;
        d.cy = d.startY + h / 2;
        d.rx = Math.abs(w / 2);
        d.ry = Math.abs(h / 2);
      }
      renderSketchCanvas();
    });

    const finishPointer = () => {
      if (sketchState.dragging) {
        if (sketchState.dragging.mode === "move" && sketchState.dragging.moved) {
          sketchState.undo.push(sketchState.dragging.snapshot);
          if (sketchState.undo.length > 60) sketchState.undo.shift();
          sketchState.redo = [];
          updateSketchHistoryButtons();
        }
        sketchState.dragging = null;
      }
      const d = sketchState.draft;
      if (!d) return;
      sketchState.draft = null;
      let valid = true;
      if ((d.type === "line" || d.type === "arrow") && Math.hypot(d.x2 - d.x1, d.y2 - d.y1) < 4) valid = false;
      if (d.type === "rect" && (Math.abs(d.w) < 4 || Math.abs(d.h) < 4)) valid = false;
      if (d.type === "ellipse" && (d.rx < 3 || d.ry < 3)) valid = false;
      if (valid) {
        delete d.startX;
        delete d.startY;
        pushSketchUndo();
        sketchState.items.push(d);
      }
      renderSketchCanvas();
    };

    canvas.addEventListener("pointerup", finishPointer);
    canvas.addEventListener("pointercancel", finishPointer);

    document.addEventListener("keydown", (e) => {
      if (!sketchState.open) return;
      const textInputEl = document.getElementById("sketch-text-input");
      if (textInputEl && !textInputEl.hidden) return;

      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) doSketchRedo();
        else doSketchUndo();
        return;
      }
      if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        doSketchRedo();
        return;
      }
      if ((e.key === "Delete" || e.key === "Backspace") && sketchState.selectedIdx >= 0) {
        e.preventDefault();
        pushSketchUndo();
        sketchState.items.splice(sketchState.selectedIdx, 1);
        sketchState.selectedIdx = -1;
        renderSketchCanvas();
        return;
      }
      if (!mod && !e.altKey) {
        const keyMap = { v: "select", p: "pen", l: "line", a: "arrow", r: "rect", o: "ellipse", t: "text", e: "eraser" };
        const nextTool = keyMap[e.key.toLowerCase()];
        if (nextTool) {
          e.preventDefault();
          setSketchTool(nextTool);
        }
      }
    });
  }

  async function openSketchPad(existingRawSrc = null) {
    initSketchPad();
    const backdrop = document.getElementById("sketch-backdrop");
    const saveBtn = document.getElementById("sketch-save");
    const hintEl = document.getElementById("sketch-hint");
    if (!backdrop) return;

    sketchState.items = [];
    sketchState.undo = [];
    sketchState.redo = [];
    sketchState.selectedIdx = -1;
    sketchState.draft = null;
    sketchState.dragging = null;
    sketchState.editingPath = null;

    if (existingRawSrc) {
      try {
        const svgText = await loadSketchSvgText(existingRawSrc);
        const parsed = parseSketchFromSvg(svgText);
        if (!parsed) {
          showToast(t("sketchLoadError"));
          return;
        }
        sketchState.items = parsed.items;
        sketchState.editingPath = existingRawSrc;
      } catch (err) {
        console.warn("Load sketch failed:", err);
        showToast(t("sketchLoadError"));
        return;
      }
    }

    if (saveBtn) saveBtn.textContent = sketchState.editingPath ? t("sketchSave") : t("sketchInsert");
    if (hintEl) hintEl.textContent = t("sketchHint");
    sketchState.lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    sketchState.open = true;
    backdrop.hidden = false;
    updateSketchHistoryButtons();
    setSketchTool(sketchState.editingPath ? "select" : "pen");
    renderSketchCanvas();
    if (saveBtn) saveBtn.focus();
  }

  function closeSketchPad() {
    commitSketchTextInput();
    sketchState.open = false;
    const backdrop = document.getElementById("sketch-backdrop");
    if (backdrop) backdrop.hidden = true;
    if (sketchState.lastFocused && document.body.contains(sketchState.lastFocused)) {
      try { sketchState.lastFocused.focus(); } catch (_) {}
    }
    sketchState.lastFocused = null;
  }

  function openRowNumberSheet(note, row) {
    openSheet(t("numberSheetTitle"), (body, close) => {
      const form = document.createElement("form");
      form.className = "sheet-body";
      form.innerHTML = `
        <input class="field" name="eqNumber" type="text" value="${escapeHtml(row.eqNumber || "")}" placeholder="${escapeHtml(t("numberPlaceholder"))}" aria-label="${escapeHtml(t("numberAria"))}" />
        <p class="sheet-hint">${t("numberHint")}</p>
        <div class="sheet-actions" style="justify-content:space-between">
          <div>
            ${row.eqNumber ? `<button type="button" class="btn btn--plain" id="clear-num" style="color:var(--red-fill)">${escapeHtml(t("clearNumberBtn"))}</button>` : ""}
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn--neutral" id="cancel-num">${escapeHtml(t("cancel"))}</button>
            <button type="submit" class="btn btn--prominent">${escapeHtml(t("saveNumberBtn"))}</button>
          </div>
        </div>
      `;
      form.querySelector("#cancel-num").addEventListener("click", close);
      const clearBtn = form.querySelector("#clear-num");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          recordUndo(t("undoClearNumber"));
          row.eqNumber = "";
          note.updatedAt = Date.now();
          persistData(note);
          renderPaper();
          close();
        });
      }
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        recordUndo(t("undoNumberRow"));
        row.eqNumber = form.eqNumber.value.trim();
        note.updatedAt = Date.now();
        persistData(note);
        renderPaper();
        close();
      });
      body.appendChild(form);
    });
  }

  function openLessonLinkSheet(note) {
    openSheet(t("linkSheetTitle"), (body, close) => {
      const form = document.createElement("form");
      form.className = "sheet-body";
      form.innerHTML = `
        <input class="field" name="lessonUrl" type="text" value="${escapeHtml(note.url || "")}" placeholder="https://www.youtube.com/watch?v=..." aria-label="${escapeHtml(t("linkAria"))}" />
        <p class="sheet-hint">${t("linkHint")}</p>
        <p class="sheet-error" id="link-error" hidden>${escapeHtml(t("linkError"))}</p>
        <div class="sheet-actions" style="justify-content:space-between">
          <div>
            ${note.url ? `<button type="button" class="btn btn--plain" id="clear-link" style="color:var(--red-fill)">${escapeHtml(t("clearLinkBtn"))}</button>` : ""}
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn--neutral" id="cancel-link">${escapeHtml(t("cancel"))}</button>
            <button type="submit" class="btn btn--prominent">${escapeHtml(t("saveLinkBtn"))}</button>
          </div>
        </div>
      `;
      form.querySelector("#cancel-link").addEventListener("click", close);
      const clearBtn = form.querySelector("#clear-link");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          note.url = "";
          note.updatedAt = Date.now();
          persistData(note);
          renderPaper();
          close();
          showToast(t("linkRemoved"));
        });
      }
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const raw = form.lessonUrl.value.trim();
        const errEl = form.querySelector("#link-error");
        if (!raw) {
          note.url = "";
          note.updatedAt = Date.now();
          persistData(note);
          renderPaper();
          close();
          return;
        }
        const normalized = normalizeLessonUrl(raw);
        if (!normalized) {
          errEl.hidden = false;
          return;
        }
        note.url = normalized;
        note.updatedAt = Date.now();
        persistData(note);
        renderPaper();
        close();
        const info = getLessonLinkInfo(normalized);
        showToast(info?.isYouTube ? t("linkSavedYouTube") : t("linkSaved"));
      });
      body.appendChild(form);
    });
  }

  function openNewSubjectSheet() {
    openSheet(t("newSubjectTitle"), (body, close) => {
      const form = document.createElement("form");
      form.className = "sheet-body";
      form.innerHTML = `
        <input class="field" name="subjectName" type="text" placeholder="${escapeHtml(t("subjectPlaceholder"))}" required aria-label="${escapeHtml(t("subjectNameAria"))}" />
        <div class="sheet-actions">
          <button type="button" class="btn btn--neutral" id="cancel-sub">${escapeHtml(t("cancel"))}</button>
          <button type="submit" class="btn btn--prominent">${escapeHtml(t("createSubjectBtn"))}</button>
        </div>
      `;
      form.querySelector("#cancel-sub").addEventListener("click", close);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = form.subjectName.value.trim();
        if (!name) return;
        if (!isValidSubjectName(name)) {
          showToast(t("subjectNameInvalid"));
          return;
        }
        const v2 = getV2();
        const nameKey = v2 ? v2.normalizeTitleKey(name) : name.toLowerCase();
        if (data.subjects.some((s) => (v2 ? v2.normalizeTitleKey(s.name) : s.name.toLowerCase()) === nameKey)) {
          showToast(t("subjectNameDuplicate"));
          return;
        }
        const sub = { id: createId("sub"), name, collapsed: false };
        data.subjects.push(sub);
        persistData();
        renderSidebar();
        close();
        showToast(`${t("subjectCreatedPrefix")} “${name}”.`);
      });
      body.appendChild(form);
    });
  }

  function openMoveNoteSheet() {
    const note = getActiveNote();
    if (!note) return;
    if (data.subjects.length < 2) {
      showToast(t("needMoreSubjects"));
      return;
    }
    openSheet(t("moveNoteTitle"), (body, close) => {
      const form = document.createElement("form");
      form.className = "sheet-body";
      const options = data.subjects
        .map(
          (s) =>
            `<option value="${escapeHtml(s.id)}" ${
              s.id === note.subjectId ? "selected" : ""
            }>${escapeHtml(s.name)}</option>`
        )
        .join("");
      form.innerHTML = `
        <select class="field" name="targetSubjectId" aria-label="${escapeHtml(t("moveTargetAria"))}">${options}</select>
        <div class="sheet-actions">
          <button type="button" class="btn btn--neutral" id="cancel-move">${escapeHtml(t("cancel"))}</button>
          <button type="submit" class="btn btn--prominent">${escapeHtml(t("moveNoteBtn"))}</button>
        </div>
      `;
      form.querySelector("#cancel-move").addEventListener("click", close);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nextId = form.targetSubjectId.value;
        if (!nextId || nextId === note.subjectId) {
          close();
          return;
        }
        recordUndo(t("undoMoveNote"));
        commitNoteMoveToSubject(note, nextId, { skipUndo: true });
        note.subjectId = nextId;
        const sub = getSubject(nextId);
        if (sub) sub.collapsed = false;
        note.updatedAt = Date.now();
        persistData(note);
        renderChrome();
        renderSidebar();
        renderPaper();
        syncSplitPane();
        close();
        showToast(`${t("movedNotePrefix")} “${sub?.name || ""}”.`);
      });
      body.appendChild(form);
    });
  }

  function deleteSubjectById(subjectId) {
    const subject = getSubject(subjectId);
    if (!subject) return false;
    clearPendingRenameFlushes();
    const removedSub = subject;
    const removedNotes = data.notes.filter((n) => n.subjectId === subject.id);
    data.subjects = data.subjects.filter((s) => s.id !== subject.id);
    data.notes = data.notes.filter((n) => n.subjectId !== subject.id);
    if (splitNoteId && !data.notes.some((n) => n.id === splitNoteId)) {
      closeSplitView();
    }
    if (!data.notes.some((n) => n.id === data.activeNoteId)) {
      data.activeNoteId = data.notes[0]?.id || null;
    }
    persistData(null, true);
    renderChrome();
    renderSidebar();
    renderPaper();
    syncSplitPane();
    showToast(
      getLang() === "vi"
        ? `Đã xóa môn “${removedSub.name}”.`
        : `Deleted subject “${removedSub.name}”.`,
      () => {
        data.subjects.push(removedSub);
        data.notes.push(...removedNotes);
        data.activeNoteId = removedNotes[0]?.id || data.activeNoteId;
        persistData(null, true);
        renderChrome();
        renderSidebar();
        renderPaper();
        syncSplitPane();
      }
    );
    return true;
  }

  function openRenameSubjectSheet(explicitSubjectId = null) {
    const note = getActiveNote();
    const subject = explicitSubjectId
      ? getSubject(explicitSubjectId)
      : (note ? getSubject(note.subjectId) : null);
    if (!subject) return;
    const noteCount = data.notes.filter((n) => n.subjectId === subject.id).length;
    const vi = getLang() === "vi";
    openSheet(vi ? "Quản lý môn học" : "Manage Subject", (body, close) => {
      const form = document.createElement("form");
      form.className = "sheet-body";
      form.innerHTML = `
        <input class="field" name="subjectName" type="text" value="${escapeHtml(subject.name)}" required aria-label="${vi ? "Tên môn học mới" : "Subject name"}" />
        <p class="sheet-hint">${vi ? `Môn này đang có ${noteCount} bài giảng.` : `This subject contains ${noteCount} note(s).`}</p>
        <div class="sheet-actions" style="justify-content:space-between">
          <button type="button" class="btn btn--plain" id="delete-sub" style="color:var(--red-text)">${vi ? "Xóa môn" : "Delete Subject"}</button>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn--neutral" id="cancel-ren">${escapeHtml(t("cancel"))}</button>
            <button type="submit" class="btn btn--prominent">${vi ? "Lưu tên mới" : "Save Name"}</button>
          </div>
        </div>
      `;
      form.querySelector("#cancel-ren").addEventListener("click", close);
      form.querySelector("#delete-sub").addEventListener("click", () => {
        if (deleteSubjectById(subject.id)) close();
      });
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = form.subjectName.value.trim();
        if (!name) return;
        if (!isValidSubjectName(name)) {
          showToast(t("subjectNameInvalid"));
          return;
        }
        const v2 = getV2();
        const oldKey = v2 ? v2.normalizeTitleKey(subject.name) : subject.name.toLowerCase();
        const newKey = v2 ? v2.normalizeTitleKey(name) : name.toLowerCase();
        if (oldKey === newKey && subject.name === name) {
          close();
          return;
        }
        const dup = data.subjects.some((s) => s.id !== subject.id && (v2 ? v2.normalizeTitleKey(s.name) : s.name.toLowerCase()) === newKey);
        if (dup) {
          showToast(t("subjectNameDuplicate"));
          return;
        }
        recordUndo(t("wikiLinksUpdated"));
        const res = v2
          ? v2.rewriteWikiLinksForSubjectRename(data.notes, data.subjects, subject.id, name, { nowMs: null })
          : { changedNoteIds: [], replacements: 0 };
        subject.name = name;
        if (res.replacements > 0) {
          markNotesDirty(res.changedNoteIds);
          renderCache.clear();
          showToast(`${t("wikiLinksUpdated")}: ${res.replacements}`);
        }
        persistData(null, true);
        renderChrome();
        renderSidebar();
        renderPaper();
        syncSplitPane();
        close();
      });
      body.appendChild(form);
    });
  }

  function openDeleteNoteSheet() {
    const note = getActiveNote();
    if (!note) return;
    openSheet(t("deleteNoteTitle"), (body, close) => {
      const p = document.createElement("p");
      p.style.margin = "0";
      p.style.color = "var(--label-2)";
      const noteName = note.title || t("untitled");
      p.textContent = getLang() === "vi"
        ? `Bài “${noteName}” sẽ bị xóa khỏi danh sách ghi chú.`
        : `“${noteName}” will be removed from your notes.`;

      const actions = document.createElement("div");
      actions.className = "sheet-actions";
      actions.innerHTML = `
        <button type="button" class="btn btn--neutral" id="cancel-del">${escapeHtml(t("cancel"))}</button>
        <button type="button" class="btn btn--destructive" id="confirm-del">${escapeHtml(t("deleteNoteBtn"))}</button>
      `;
      actions.querySelector("#cancel-del").addEventListener("click", close);
      actions.querySelector("#confirm-del").addEventListener("click", () => {
        clearPendingRenameFlushes();
        const idx = data.notes.findIndex((n) => n.id === note.id);
        const removed = note;
        data.notes = data.notes.filter((n) => n.id !== note.id);
        if (splitNoteId === note.id) closeSplitView();
        data.activeNoteId = data.notes[0]?.id || null;
        persistData();
        renderChrome();
        renderSidebar();
        renderPaper();
        syncSplitPane();
        close();
        showToast(t("noteDeleted"), () => {
          data.notes.splice(Math.min(idx, data.notes.length), 0, removed);
          data.activeNoteId = removed.id;
          persistData(removed);
          renderChrome();
          renderSidebar();
          renderPaper();
          syncSplitPane();
        });
      });
      body.append(p, actions);
    });
  }

  function collectReferencedImages() {
    const used = new Set();
    const imgRe = /!\[[^\]]*\]\((?:data\/)?(images\/[^)\s]+)\)/g;
    const scan = (str) => {
      if (!str || typeof str !== "string") return;
      imgRe.lastIndex = 0;
      let m;
      while ((m = imgRe.exec(str)) !== null) {
        used.add(m[1].replace(/\\/g, "/"));
      }
    };
    const scanNotes = (notesArr) => {
      if (!Array.isArray(notesArr)) return;
      notesArr.forEach((n) => {
        scan(n?.summary);
        if (Array.isArray(n?.rows)) {
          n.rows.forEach((r) => {
            scan(r?.cue);
            scan(r?.notes);
          });
        }
      });
    };
    scanNotes(data.notes);
    historyUndo.forEach((h) => {
      try { scanNotes(JSON.parse(h.json).notes); } catch (_) {}
    });
    historyRedo.forEach((h) => {
      try { scanNotes(JSON.parse(h.json).notes); } catch (_) {}
    });
    return used;
  }

  function formatBytesShort(bytes) {
    const n = Math.max(0, Number(bytes) || 0);
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  async function openCleanImagesSheet() {
    const used = collectReferencedImages();
    const invoke = getTauriInvoke();
    const vi = getLang() === "vi";

    if (tauriMode && invoke) {
      let entries = [];
      try {
        entries = await invoke("list_images");
      } catch (err) {
        showToast(vi ? `Không quét được thư mục ảnh: ${err}` : `Failed to scan images: ${err}`);
        return;
      }
      const unused = (Array.isArray(entries) ? entries : []).filter((it) => it && it.path && !used.has(it.path));
      if (!unused.length) {
        showToast(t("cleanImagesNone"));
        return;
      }
      const totalBytes = unused.reduce((acc, it) => acc + (Number(it.sizeBytes) || 0), 0);
      openSheet(t("cleanImagesTitle"), (body, close) => {
        const p = document.createElement("p");
        p.style.margin = "0";
        p.style.color = "var(--label-2)";
        p.textContent = vi
          ? `Tìm thấy ${unused.length} tệp ảnh không còn bài nào tham chiếu (${formatBytesShort(totalBytes)}). Xóa khỏi data/images/?`
          : `Found ${unused.length} unreferenced image file(s) (${formatBytesShort(totalBytes)}). Delete them from data/images/?`;

        const actions = document.createElement("div");
        actions.className = "sheet-actions";
        actions.innerHTML = `
          <button type="button" class="btn btn--neutral" id="cancel-clean">${escapeHtml(t("cancel"))}</button>
          <button type="button" class="btn btn--destructive" id="confirm-clean">${escapeHtml(t("cleanImagesConfirmBtn"))}</button>
        `;
        actions.querySelector("#cancel-clean").addEventListener("click", close);
        actions.querySelector("#confirm-clean").addEventListener("click", async () => {
          const paths = unused.map((it) => it.path);
          try {
            const deleted = await invoke("delete_images", { paths });
            paths.forEach((pItem) => cacheDeleteImage(pItem));
            close();
            showToast(
              vi
                ? `Đã dọn ${deleted} ảnh thừa (${formatBytesShort(totalBytes)}).`
                : `Cleaned ${deleted} unused image(s) (${formatBytesShort(totalBytes)}).`
            );
          } catch (err) {
            close();
            showToast(vi ? `Không xóa được ảnh: ${err}` : `Failed to delete images: ${err}`);
          }
        });
        body.append(p, actions);
      });
      return;
    }

    // Browser localStorage fallback
    const assets = loadLocalAssets();
    const unusedKeys = Object.keys(assets).filter((k) => !used.has(k));
    if (!unusedKeys.length) {
      showToast(t("cleanImagesNone"));
      return;
    }
    const approxBytes = unusedKeys.reduce((acc, k) => acc + String(assets[k] || "").length, 0);
    openSheet(t("cleanImagesTitle"), (body, close) => {
      const p = document.createElement("p");
      p.style.margin = "0";
      p.style.color = "var(--label-2)";
      p.textContent = vi
        ? `Tìm thấy ${unusedKeys.length} ảnh lưu tạm không còn dùng (~${formatBytesShort(approxBytes)}). Xóa khỏi bộ nhớ trình duyệt?`
        : `Found ${unusedKeys.length} unreferenced cached image(s) (~${formatBytesShort(approxBytes)}). Remove from browser storage?`;

      const actions = document.createElement("div");
      actions.className = "sheet-actions";
      actions.innerHTML = `
        <button type="button" class="btn btn--neutral" id="cancel-clean">${escapeHtml(t("cancel"))}</button>
        <button type="button" class="btn btn--destructive" id="confirm-clean">${escapeHtml(t("cleanImagesConfirmBtn"))}</button>
      `;
      actions.querySelector("#cancel-clean").addEventListener("click", close);
      actions.querySelector("#confirm-clean").addEventListener("click", () => {
        unusedKeys.forEach((k) => delete assets[k]);
        try { localStorage.setItem(LOCAL_ASSETS_KEY, JSON.stringify(assets)); } catch (_) {}
        close();
        showToast(
          vi
            ? `Đã dọn ${unusedKeys.length} ảnh thừa.`
            : `Cleaned ${unusedKeys.length} unused image(s).`
        );
      });
      body.append(p, actions);
    });
  }

  // ---------- Mobile Sidebar Helpers ----------
  function isWideViewport() {
    return window.matchMedia("(min-width: 900px)").matches;
  }

  function toggleSidebar() {
    if (isWideViewport()) {
      ui.sidebarCollapsed = !ui.sidebarCollapsed;
      saveUiPrefs();
      renderChrome();
    } else {
      const sidebar = document.getElementById("sidebar");
      const backdrop = document.getElementById("sidebar-backdrop");
      const willOpen = !sidebar.classList.contains("is-open");
      sidebar.classList.toggle("is-open", willOpen);
      backdrop.classList.toggle("is-open", willOpen);
      document
        .getElementById("btn-toggle-sidebar")
        ?.setAttribute("aria-expanded", String(willOpen));
    }
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("is-open");
    document.getElementById("sidebar-backdrop").classList.remove("is-open");
    if (!isWideViewport()) {
      document
        .getElementById("btn-toggle-sidebar")
        ?.setAttribute("aria-expanded", "false");
    }
  }

  // ---------- More Menu ----------
  function toggleMoreMenu(forceState, restoreFocus = false) {
    const menu = document.getElementById("more-menu");
    const btn = document.getElementById("btn-more");
    const next = typeof forceState === "boolean" ? forceState : menu.hidden;
    menu.hidden = !next;
    btn.setAttribute("aria-expanded", String(next));
    if (next) {
      const firstItem = Array.from(
        menu.querySelectorAll('[role="menuitem"]:not([disabled])')
      ).find((el) => el.offsetParent !== null);
      if (firstItem) {
        try { firstItem.focus(); } catch (_) {}
      }
    } else if (restoreFocus) {
      try { btn.focus(); } catch (_) {}
    }
  }

  async function handleMenuAction(action) {
    toggleMoreMenu(false);
    const note = getActiveNote();

    if (action === "cycle-theme") {
      cycleThemeSetting();
      return;
    }

    if (action === "toggle-lang") {
      toggleLanguage();
      return;
    }

    if (action === "shortcuts") {
      openShortcutsSheet();
      return;
    }

    if (action === "export-md") {
      if (!note) return;
      const blob = new Blob([noteToMarkdown(note)], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${note.date || todayISO()}-${safeFilename(note.title)}.md`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(t("exportedMd"));
      return;
    }

    if (action === "import-md") {
      document.getElementById("file-import-input").click();
      return;
    }

    if (action === "sync-folder") {
      if (typeof window.showDirectoryPicker !== "function") {
        showToast(t("syncFolderBrowserHint"));
        return;
      }
      try {
        folderHandle = await window.showDirectoryPicker({ mode: "readwrite" });
        for (const n of data.notes) {
          await writeNoteToFolder(folderHandle, n);
        }
        renderChrome();
        setSaveState(t("savedMd"));
        showToast(
          getLang() === "vi"
            ? `Đã đồng bộ ${data.notes.length} bài vào thư mục “${folderHandle.name}”.`
            : `Synced ${data.notes.length} note(s) to “${folderHandle.name}”.`
        );
      } catch (err) {
        if (err && err.name !== "AbortError") {
          showToast(t("syncFolderError"));
        }
      }
      return;
    }

    if (action === "print") {
      window.print();
      return;
    }

    if (action === "export-subject-pdf") {
      exportSubjectStudyBook();
      return;
    }

    if (action === "export-anki") {
      openAnkiExportSheet();
      return;
    }

    if (action === "toggle-zen") {
      toggleZenMode();
      return;
    }

    if (action === "toggle-pomodoro") {
      togglePomodoroVisible();
      return;
    }

    if (action === "duplicate-note") {
      if (!note) return;
      const copy = {
        ...JSON.parse(JSON.stringify(note)),
        id: createId("note"),
        title: `${note.title || t("untitled")} ${t("copySuffix")}`,
        updatedAt: Date.now(),
      };
      copy.rows = copy.rows.map((r) => ({ ...r, id: createId("r") }));
      data.notes.unshift(copy);
      prependNoteToOrder(copy.subjectId, copy.id);
      data.activeNoteId = copy.id;
      persistData(copy);
      renderChrome();
      renderSidebar();
      renderPaper();
      showToast(t("duplicatedNote"));
      return;
    }

    if (action === "backup-json") {
      const backup = {
        app: "learning-notes",
        version: 2,
        exportedAt: new Date().toISOString(),
        subjects: data.subjects,
        notes: data.notes,
        noteOrder: data.noteOrder || {},
        activeNoteId: data.activeNoteId,
        activityLog,
        bestStreak,
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `learning-notes-backup-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(t("backupSaved"));
      return;
    }

    if (action === "restore-json") {
      document.getElementById("backup-import-input").click();
      return;
    }

    if (action === "move-note") {
      openMoveNoteSheet();
      return;
    }

    if (action === "rename-subject") {
      openRenameSubjectSheet();
      return;
    }

    if (action === "clean-images") {
      openCleanImagesSheet();
      return;
    }

    if (action === "check-update") {
      checkForUpdates(true);
      return;
    }

    if (action === "delete-note") {
      openDeleteNoteSheet();
    }
  }

  // ---------- Event Wiring ----------
  function initEvents() {
    document.getElementById("btn-toggle-sidebar").addEventListener("click", toggleSidebar);
    document.getElementById("btn-close-sidebar").addEventListener("click", () => {
      if (isWideViewport()) {
        ui.sidebarCollapsed = true;
        saveUiPrefs();
        renderChrome();
      } else {
        closeMobileSidebar();
      }
    });
    document.getElementById("sidebar-backdrop").addEventListener("click", closeMobileSidebar);

    document.getElementById("btn-new-note").addEventListener("click", () => createNewNote());
    document.getElementById("btn-new-subject").addEventListener("click", openNewSubjectSheet);
    document.getElementById("btn-sketch").addEventListener("click", () => openSketchPad());
    document.getElementById("btn-symbols").addEventListener("click", openSymbolsSheet);
    document.getElementById("btn-undo").addEventListener("click", performUndo);
    document.getElementById("btn-redo").addEventListener("click", performRedo);
    document.getElementById("btn-theme").addEventListener("click", toggleThemeQuick);
    if (window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
        if (!ui.theme || ui.theme === "system") applyTheme();
      });
      window.matchMedia("(min-width: 900px)").addEventListener("change", () => {
        renderChrome();
      });
    }

    document.getElementById("search-input").addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderSidebar();
    });

    document.querySelectorAll("[data-mode-btn]").forEach((btn) => {
      btn.addEventListener("click", () => setMode(btn.dataset.modeBtn));
    });

    document.getElementById("btn-more").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMoreMenu();
    });
    const moreMenuEl = document.getElementById("more-menu");
    moreMenuEl.addEventListener("keydown", (e) => {
      const items = Array.from(
        moreMenuEl.querySelectorAll('[role="menuitem"]:not([disabled])')
      ).filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const curIdx = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        items[(curIdx + 1) % items.length].focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        items[(curIdx <= 0 ? items.length : curIdx) - 1].focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        items[0].focus();
      } else if (e.key === "End") {
        e.preventDefault();
        items[items.length - 1].focus();
      }
    });
    document.querySelectorAll("#more-menu [data-action]").forEach((item) => {
      item.addEventListener("click", () => handleMenuAction(item.dataset.action));
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".menu-anchor")) toggleMoreMenu(false);
      if (!e.target.closest("#pomodoro-wrap")) closePomodoroPopover();
    });

    document.getElementById("file-import-input").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      const parsed = parseMarkdownToNote(text, file.name.replace(/\.(md|markdown|txt)$/i, ""));
      let subjectId = getActiveNote()?.subjectId || data.subjects[0]?.id;
      if (parsed.subjectName) {
        let found = data.subjects.find(
          (s) => s.name.toLowerCase() === parsed.subjectName.toLowerCase()
        );
        if (!found) {
          found = { id: createId("sub"), name: parsed.subjectName, collapsed: false };
          data.subjects.push(found);
        }
        subjectId = found.id;
      }
      if (!subjectId) {
        const fallbackSub = { id: createId("sub"), name: t("generalSubject"), collapsed: false };
        data.subjects.push(fallbackSub);
        subjectId = fallbackSub.id;
      }
      const note = {
        id: createId("note"),
        subjectId,
        title: parsed.title,
        date: parsed.date,
        slides: parsed.slides,
        url: parsed.url || "",
        updatedAt: Date.now(),
        rows: parsed.rows,
        summary: parsed.summary,
      };
      data.notes.unshift(note);
      prependNoteToOrder(subjectId, note.id);
      data.activeNoteId = note.id;
      persistData(note);
      renderChrome();
      renderSidebar();
      renderPaper();
      e.target.value = "";
      showToast(
        getLang() === "vi"
          ? `Đã nhập “${note.title}”.`
          : `Imported “${note.title}”.`
      );
    });

    document.getElementById("backup-import-input").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (!Array.isArray(parsed.subjects) || !Array.isArray(parsed.notes)) {
          throw new Error("Invalid backup format");
        }
        data = sanitizeStoreData({
          subjects: parsed.subjects,
          notes: parsed.notes,
          noteOrder: parsed.noteOrder,
          activeNoteId: parsed.activeNoteId,
        });
        renderCache.clear();
        revealedIds.clear();
        rememberedIds.clear();
        editingTarget = null;
        clearPendingRenameFlushes();
        historyUndo.length = 0;
        historyRedo.length = 0;
        clearUndoDedupe();
        updateHistoryButtons();
        if (splitNoteId) closeSplitView();
        mergeDiskActivity(parsed);
        persistData(null, true);
        renderChrome();
        renderSidebar();
        renderPaper();
        showToast(
          getLang() === "vi"
            ? `Đã khôi phục ${data.notes.length} bài giảng.`
            : `Restored ${data.notes.length} note(s).`
        );
      } catch (_) {
        showToast(t("invalidBackup"));
      }
      e.target.value = "";
    });

    document.getElementById("image-import-input").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const target = pendingImageTarget || (lastFocusedEditor ? { rowId: lastFocusedEditor.rowId, field: lastFocusedEditor.field } : null);
      pendingImageTarget = null;
      await insertImageIntoTarget(file, target);
      e.target.value = "";
    });

    // Click wiki-link / image -> Lightbox / Copy button / highlight / sketch edit (capture phase avoids entering edit mode)
    document.getElementById("paper").addEventListener(
      "click",
      (e) => handleNoteContainerClick(e, { readOnly: false, note: getActiveNote() }),
      true
    );
    const splitPaneEl = document.getElementById("split-pane");
    if (splitPaneEl) {
      splitPaneEl.addEventListener(
        "click",
        (e) => handleNoteContainerClick(e, { readOnly: true, note: data.notes.find((n) => n.id === splitNoteId) || null }),
        true
      );
    }

    document.getElementById("btn-lightbox-edit").addEventListener("click", () => {
      const targetSrc = lightboxRawSrc;
      closeLightbox();
      if (targetSrc) openSketchPad(targetSrc);
    });
    document.getElementById("btn-close-lightbox").addEventListener("click", closeLightbox);
    document.getElementById("lightbox").addEventListener("click", (e) => {
      if (e.target.id === "lightbox") closeLightbox();
    });

    document.getElementById("btn-close-sheet").addEventListener("click", closeSheet);
    document.getElementById("sheet-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "sheet-backdrop") closeSheet();
    });

    document.getElementById("toast-undo").addEventListener("click", () => {
      if (typeof undoAction === "function") {
        const fn = undoAction;
        undoAction = null;
        document.getElementById("toast").hidden = true;
        fn();
      }
    });

    // Global keyboard shortcuts (configurable via Keyboard Shortcuts Settings)
    document.addEventListener("keydown", (e) => {
      if (isRecordingShortcut) return;

      // Generalized Tab focus trap for the topmost visible modal dialog
      if (e.key === "Tab") {
        const modalPairs = [
          ["sketch-backdrop", "sketch-dialog"],
          ["lightbox", "lightbox"],
          ["cmd-backdrop", "cmd-dialog"],
          ["sheet-backdrop", "sheet-dialog"],
        ];
        const topPair = modalPairs.find(([bdId]) => {
          const bd = document.getElementById(bdId);
          return bd && !bd.hidden;
        });
        if (topPair) {
          const dialog = document.getElementById(topPair[1]);
          const focusables = dialog
            ? Array.from(
                dialog.querySelectorAll(
                  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
              ).filter((el) => el.offsetParent !== null)
            : [];
          if (focusables.length > 0) {
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
              e.preventDefault();
              last.focus();
              return;
            }
            if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
              e.preventDefault();
              first.focus();
              return;
            }
          }
          return;
        }
      }

      if (sketchState.open && e.key !== "Escape") return;
      const sheetOpen = !document.getElementById("sheet-backdrop")?.hidden;
      const lightboxOpen = !document.getElementById("lightbox")?.hidden;
      const cmdOpen = !document.getElementById("cmd-backdrop")?.hidden;
      if ((sheetOpen || lightboxOpen) && e.key !== "Escape") return;

      const mod = e.ctrlKey || e.metaKey;
      const activeEl = document.activeElement;
      const activeTag = activeEl?.tagName;
      const inTextControl =
        activeTag === "TEXTAREA" ||
        activeTag === "INPUT" ||
        Boolean(activeEl && activeEl.isContentEditable);

      const canFireCombo = (combo) => {
        if (!combo) return false;
        if (isBareShiftShortcut(combo) && inTextControl) return false;
        return matchesShortcut(e, combo);
      };

      if (cmdOpen && e.key !== "Escape") {
        if (canFireCombo(getShortcut("palette"))) {
          e.preventDefault();
          closeCommandPalette(true);
        }
        return;
      }

      const undoCombo = getShortcut("undo");
      const redoCombo = getShortcut("redo");
      if (!inTextControl && matchesShortcut(e, undoCombo)) {
        e.preventDefault();
        performUndo();
        return;
      }
      if (
        !inTextControl &&
        (matchesShortcut(e, redoCombo) ||
          (redoCombo === DEFAULT_SHORTCUTS.redo && mod && e.shiftKey && normalizeKeyFromEvent(e) === "Z"))
      ) {
        e.preventDefault();
        performRedo();
        return;
      }
      if (canFireCombo(getShortcut("toggleSidebar"))) {
        e.preventDefault();
        toggleSidebar();
        return;
      }
      if (canFireCombo(getShortcut("zenMode"))) {
        e.preventDefault();
        toggleZenMode();
        return;
      }
      if (canFireCombo(getShortcut("findInNote"))) {
        e.preventDefault();
        openInNoteFind();
        return;
      }
      if (canFireCombo(getShortcut("palette"))) {
        e.preventDefault();
        const bd = document.getElementById("cmd-backdrop");
        if (bd && !bd.hidden) closeCommandPalette(true);
        else openCommandPalette("");
        return;
      }
      if (canFireCombo(getShortcut("paletteCommands"))) {
        e.preventDefault();
        openCommandPalette("> ");
        return;
      }
      if (canFireCombo(getShortcut("newNote"))) {
        e.preventDefault();
        createNewNote();
        return;
      }
      if (canFireCombo(getShortcut("modeWrite"))) {
        e.preventDefault();
        setMode("write");
        return;
      }
      if (canFireCombo(getShortcut("modeRecall"))) {
        e.preventDefault();
        setMode("recall");
        return;
      }
      if (canFireCombo(getShortcut("modeFilter"))) {
        e.preventDefault();
        setMode("filter");
        return;
      }
      if (canFireCombo(getShortcut("modeMindmap"))) {
        e.preventDefault();
        setMode("mindmap");
        return;
      }
      // Keyboard review shortcuts inside Spaced Repetition Due Queue
      if (
        mode === "recall" &&
        recallView === "due" &&
        !inTextControl &&
        !mod &&
        !e.altKey &&
        !sheetOpen &&
        !lightboxOpen
      ) {
        const dueQueue = buildSrsDueQueue();
        if (dueQueue.length > 0) {
          if (e.key === " " && !srsRevealed) {
            e.preventDefault();
            srsRevealed = true;
            renderPaper();
            return;
          }
          if (srsRevealed && ["1", "2", "3", "4"].includes(e.key)) {
            e.preventDefault();
            const cur = dueQueue[0];
            rateSrsRow(cur.note, cur.row, Number(e.key));
            return;
          }
        }
      }
      if (e.key === "Escape") {
        if (activeWikiSuggestCleanup) {
          closeWikiSuggest();
          return;
        }
        if (activeContextMenu) {
          closeContextMenu(true);
          return;
        }
        const cmdBd = document.getElementById("cmd-backdrop");
        if (cmdBd && !cmdBd.hidden) {
          closeCommandPalette(true);
          return;
        }
        if (!document.getElementById("lightbox").hidden) {
          closeLightbox();
          return;
        }
        if (activeMarkPopover) {
          closeMarkColorPopover();
          return;
        }
        if (!document.getElementById("sketch-backdrop").hidden) {
          closeSketchPad();
          return;
        }
        if (!document.getElementById("sheet-backdrop").hidden) {
          closeSheet();
          return;
        }
        const pomoPop = document.getElementById("pomodoro-popover");
        if (pomoPop && !pomoPop.hidden) {
          closePomodoroPopover(true);
          return;
        }
        if (!document.getElementById("more-menu").hidden) {
          toggleMoreMenu(false, true);
          return;
        }
        if (findState.open) {
          closeInNoteFind();
          return;
        }
        const sbOpen = document.getElementById("sidebar")?.classList.contains("is-open");
        if (sbOpen) {
          closeMobileSidebar();
          return;
        }
        if (document.body.classList.contains("is-zen-mode")) {
          toggleZenMode(false);
          return;
        }
      }
    });
  }

  function getMaxSidebarWidth() {
    return Math.max(190, Math.min(460, Math.floor((window.innerWidth || 1200) * 0.42)));
  }

  function applySidebarWidth() {
    const raw = Number(ui.sidebarWidth);
    const maxW = getMaxSidebarWidth();
    const width = Number.isFinite(raw) ? Math.min(maxW, Math.max(190, Math.round(raw))) : Math.min(260, maxW);
    document.documentElement.style.setProperty("--sidebar-width", `${width}px`);
    const handle = document.getElementById("sidebar-resizer");
    if (handle) {
      handle.setAttribute("aria-valuemax", String(maxW));
      handle.setAttribute("aria-valuenow", String(width));
    }
  }

  function initSidebarResizer() {
    const handle = document.getElementById("sidebar-resizer");
    if (!handle) return;

    let dragging = false;

    const clampWidth = (w) => Math.min(getMaxSidebarWidth(), Math.max(190, Math.round(w)));

    handle.addEventListener("pointerdown", (e) => {
      if (!isWideViewport() || ui.sidebarCollapsed) return;
      e.preventDefault();
      dragging = true;
      handle.setPointerCapture(e.pointerId);
      document.body.classList.add("is-resizing-sidebar");
    });

    handle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const next = clampWidth(e.clientX);
      ui.sidebarWidth = next;
      document.documentElement.style.setProperty("--sidebar-width", `${next}px`);
      handle.setAttribute("aria-valuenow", String(next));
    });

    const stopDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      try { handle.releasePointerCapture(e.pointerId); } catch (_) {}
      document.body.classList.remove("is-resizing-sidebar");
      saveUiPrefs();
    };

    handle.addEventListener("pointerup", stopDrag);
    handle.addEventListener("pointercancel", stopDrag);

    handle.addEventListener("dblclick", () => {
      ui.sidebarWidth = 260;
      applySidebarWidth();
      saveUiPrefs();
    });

    handle.addEventListener("keydown", (e) => {
      if (!isWideViewport() || ui.sidebarCollapsed) return;
      const cur = Number.isFinite(Number(ui.sidebarWidth)) ? Number(ui.sidebarWidth) : 260;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        ui.sidebarWidth = clampWidth(cur - 16);
        applySidebarWidth();
        saveUiPrefs();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        ui.sidebarWidth = clampWidth(cur + 16);
        applySidebarWidth();
        saveUiPrefs();
      } else if (e.key === "Home") {
        e.preventDefault();
        ui.sidebarWidth = 260;
        applySidebarWidth();
        saveUiPrefs();
      }
    });
  }

  function initCustomTitlebar() {
    const isTauri = Boolean(getTauriInvoke());
    const isMac = /Mac/i.test(navigator.platform || "") || /Macintosh/i.test(navigator.userAgent || "");
    if (!isTauri || isMac) return;

    const getWin = () => {
      try {
        return window.__TAURI__?.window?.getCurrentWindow?.() || null;
      } catch (_) {
        return null;
      }
    };

    document.body.classList.add("has-custom-titlebar");

    document.querySelectorAll("[data-win-action]").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const win = getWin();
        if (!win) return;
        const action = btn.dataset.winAction;
        try {
          if (action === "close") {
            await flushPendingSaveNow();
            await win.hide();
          } else if (action === "minimize") await win.minimize();
          else if (action === "maximize") await win.toggleMaximize();
        } catch (err) {
          console.warn("Window action failed:", action, err);
        }
      });
    });

    // Double-click empty toolbar or sidebar-top area to toggle maximize
    [".toolbar", ".sidebar-top"].forEach((sel) => {
      const el = document.querySelector(sel);
      if (!el) return;
      el.addEventListener("dblclick", async (e) => {
        if (e.target.closest("button, input, a, .segmented, .traffic-lights")) return;
        const win = getWin();
        if (win) {
          try { await win.toggleMaximize(); } catch (_) {}
        }
      });
    });

    // Dim traffic lights when window loses focus (authentic macOS behavior)
    window.addEventListener("blur", () => document.body.classList.add("window-unfocused"));
    window.addEventListener("focus", () => document.body.classList.remove("window-unfocused"));
  }

  // ---------- Command Palette (Ctrl+K / Ctrl+Shift+P) ----------
  const cmdState = {
    open: false,
    query: "",
    items: [],
    activeIndex: 0,
    lastFocused: null,
  };

  function stripMdForSnippet(raw) {
    return String(raw || "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
      .replace(/\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]/g, (_, target, alias) => {
        const v2 = getV2();
        if (v2 && typeof v2.formatWikiLinkPlainText === "function") {
          return v2.formatWikiLinkPlainText(target, alias, " ");
        }
        const a = String(alias || "").trim();
        if (a) return a;
        return String(target || "").replace(/\/+$/, "").replace(/[#\/]+/g, " ").replace(/\s+/g, " ").trim();
      })
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/==(?:\[[a-z]+\])?(.+?)==/g, "$1")
      .replace(/[*_`~#]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function buildSearchSnippet(text, query, maxLen = 96) {
    const clean = stripMdForSnippet(text);
    if (!clean) return "";
    const q = String(query || "").trim();
    if (!q) {
      const clipped = clean.length > maxLen ? `${clean.slice(0, maxLen).trimEnd()}…` : clean;
      return escapeHtml(clipped);
    }
    const lower = clean.toLowerCase();
    const lowerQ = q.toLowerCase();
    const idx = lower.indexOf(lowerQ);
    if (idx < 0) {
      const clipped = clean.length > maxLen ? `${clean.slice(0, maxLen).trimEnd()}…` : clean;
      return escapeHtml(clipped);
    }
    const half = Math.max(12, Math.floor((maxLen - q.length) / 2));
    const start = Math.max(0, idx - half);
    const end = Math.min(clean.length, idx + q.length + half);
    const prefix = start > 0 ? "…" : "";
    const suffix = end < clean.length ? "…" : "";
    const before = escapeHtml(clean.slice(start, idx));
    const match = escapeHtml(clean.slice(idx, idx + q.length));
    const after = escapeHtml(clean.slice(idx + q.length, end));
    return `${prefix}${before}<mark>${match}</mark>${after}${suffix}`;
  }

  // ---------- Keyboard Shortcuts Settings Sheet ----------
  function openShortcutsSheet() {
    openSheet(t("shortcutsSheetTitle"), (body, close) => {
      const hint = document.createElement("p");
      hint.className = "sheet-hint";
      hint.style.margin = "0";
      hint.textContent = t("shortcutsHint");

      const statusEl = document.createElement("p");
      statusEl.className = "shortcut-settings-status";
      statusEl.setAttribute("aria-live", "polite");

      const list = document.createElement("div");
      list.className = "shortcut-settings-list";

      let recordingId = null;

      const setStatus = (msg, isErr = false) => {
        statusEl.textContent = msg || "";
        statusEl.classList.toggle("is-error", Boolean(isErr));
      };

      const stopRecording = () => {
        recordingId = null;
        isRecordingShortcut = false;
        if (typeof activeShortcutRecordCleanup === "function") {
          const fn = activeShortcutRecordCleanup;
          activeShortcutRecordCleanup = null;
          fn();
        }
      };

      const renderRows = () => {
        list.innerHTML = "";
        SHORTCUT_DEFS.forEach((def) => {
          const row = document.createElement("div");
          row.className = "shortcut-settings-row";

          const lbl = document.createElement("span");
          lbl.className = "shortcut-settings-label";
          lbl.textContent = t(def.labelKey);

          const btn = document.createElement("button");
          btn.type = "button";
          const isRec = recordingId === def.id;
          btn.className = `shortcut-record-btn${isRec ? " is-recording" : ""}`;
          btn.dataset.shortcutId = def.id;
          btn.textContent = isRec ? t("shortcutsRecording") : formatShortcutDisplay(getShortcut(def.id));
          btn.addEventListener("click", () => {
            if (recordingId === def.id) {
              stopRecording();
              setStatus("");
              renderRows();
              return;
            }
            stopRecording();
            recordingId = def.id;
            isRecordingShortcut = true;
            setStatus("");
            renderRows();

            const onCaptureKey = (ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              if (ev.key === "Escape") {
                stopRecording();
                setStatus("");
                renderRows();
                return;
              }
              const combo = eventToShortcut(ev);
              if (!combo) return; // Wait for non-modifier key
              if (!isValidCustomShortcut(combo)) {
                setStatus(t("shortcutsInvalid"), true);
                return;
              }

              const prevCombo = getShortcut(def.id);
              if (!ui.shortcuts || typeof ui.shortcuts !== "object") ui.shortcuts = {};

              // Swap if another action already uses this exact combo
              const conflict = SHORTCUT_DEFS.find(
                (other) =>
                  other.id !== def.id &&
                  getShortcut(other.id).toLowerCase() === combo.toLowerCase()
              );
              ui.shortcuts[def.id] = combo;
              if (conflict) {
                ui.shortcuts[conflict.id] = prevCombo;
                setStatus(`${t("shortcutsConflict")} “${t(conflict.labelKey)}”.`, false);
              } else {
                setStatus(t("shortcutsSaved"), false);
              }
              saveUiPrefs();
              applyI18n();
              stopRecording();
              renderRows();
            };

            window.addEventListener("keydown", onCaptureKey, true);
            activeShortcutRecordCleanup = () => {
              window.removeEventListener("keydown", onCaptureKey, true);
            };
          });

          row.append(lbl, btn);
          list.appendChild(row);
        });
      };

      renderRows();

      const actions = document.createElement("div");
      actions.className = "sheet-actions";
      actions.style.justifyContent = "space-between";
      actions.innerHTML = `
        <button type="button" class="btn btn--neutral" id="btn-sc-reset">${escapeHtml(t("shortcutsReset"))}</button>
        <button type="button" class="btn btn--prominent" id="btn-sc-done">${escapeHtml(t("shortcutsDone"))}</button>
      `;
      actions.querySelector("#btn-sc-reset").addEventListener("click", () => {
        stopRecording();
        delete ui.shortcuts;
        saveUiPrefs();
        applyI18n();
        renderRows();
        setStatus(t("shortcutsResetDone"), false);
      });
      actions.querySelector("#btn-sc-done").addEventListener("click", () => {
        stopRecording();
        close();
      });

      body.append(hint, list, statusEl, actions);
    });
  }

  function getPaletteCommands() {
    return [
      {
        id: "new-note",
        title: t("cmdNewNote"),
        keywords: "create add note lecture tao bai moi",
        kbd: formatShortcutDisplay(getShortcut("newNote")),
        run: () => createNewNote(),
      },
      {
        id: "mode-write",
        title: t("cmdModeWrite"),
        keywords: "write edit editor ghi bai",
        kbd: formatShortcutDisplay(getShortcut("modeWrite")),
        run: () => setMode("write"),
      },
      {
        id: "mode-recall",
        title: t("cmdModeRecall"),
        keywords: "recall srs review spaced repetition on bai",
        kbd: formatShortcutDisplay(getShortcut("modeRecall")),
        run: () => setMode("recall"),
      },
      {
        id: "mode-filter",
        title: t("cmdModeFilter"),
        keywords: "filter star key question loc y",
        kbd: formatShortcutDisplay(getShortcut("modeFilter")),
        run: () => setMode("filter"),
      },
      {
        id: "mode-mindmap",
        title: t("cmdModeMindmap"),
        keywords: "mindmap tree diagram so do tu duy",
        kbd: formatShortcutDisplay(getShortcut("modeMindmap")),
        run: () => {
          mindmapSubView = "mindmap";
          setMode("mindmap");
        },
      },
      {
        id: "vault-graph",
        title: t("cmdVaultGraph"),
        keywords: "graph vault links backlinks network do thi lien ket",
        kbd: "",
        run: () => {
          mindmapSubView = "graph";
          setMode("mindmap");
        },
      },
      {
        id: "study-stats",
        title: t("cmdStudyStats"),
        keywords: "stats dashboard heatmap streak forecast thong ke chuoi ngay",
        kbd: "",
        run: () => {
          mode = "recall";
          recallView = "stats";
          editingTarget = null;
          renderChrome();
          renderPaper();
        },
      },
      {
        id: "split-open",
        title: t("cmdSplitOpen"),
        keywords: "split view reference side pane chia man hinh tham khao",
        kbd: "",
        run: () => {
          const active = getActiveNote();
          const sameSub = active
            ? data.notes.find((n) => n.id !== active.id && n.subjectId === active.subjectId)
            : null;
          const other = sameSub || data.notes.find((n) => !active || n.id !== active.id);
          if (!other) {
            showToast(t("splitNoOtherNote"));
            return;
          }
          openSplitView(other.id);
        },
      },
      {
        id: "split-close",
        title: t("cmdSplitClose"),
        keywords: "close split pane dong chia man hinh",
        kbd: "",
        run: () => closeSplitView(),
      },
      {
        id: "zen-mode",
        title: t("cmdZenMode"),
        keywords: "zen focus distraction free tap trung",
        kbd: formatShortcutDisplay(getShortcut("zenMode")),
        run: () => toggleZenMode(),
      },
      {
        id: "pomodoro",
        title: t("cmdPomodoro"),
        keywords: "pomodoro timer focus clock dong ho tap trung",
        kbd: "",
        run: () => togglePomodoroVisible(),
      },
      {
        id: "export-subject-pdf",
        title: t("cmdExportSubjectPdf"),
        keywords: "export book pdf subject study sach on tap in mon",
        kbd: "",
        run: () => exportSubjectStudyBook(),
      },
      {
        id: "export-anki",
        title: t("cmdExportAnki"),
        keywords: "export anki tsv flashcard the ghi nho",
        kbd: "",
        run: () => openAnkiExportSheet(),
      },
      {
        id: "find-in-note",
        title: t("cmdFindInNote"),
        keywords: "find search note tim trong bai",
        kbd: formatShortcutDisplay(getShortcut("findInNote")),
        run: () => openInNoteFind(),
      },
      {
        id: "shortcuts",
        title: t("cmdShortcuts"),
        keywords: "shortcuts keybindings hotkey settings phim tat cai dat",
        kbd: "",
        run: () => openShortcutsSheet(),
      },
      {
        id: "sketch",
        title: t("cmdSketch"),
        keywords: "draw sketch svg canvas ve phac thao",
        kbd: "",
        run: () => openSketchPad(),
      },
      {
        id: "toggle-theme",
        title: t("cmdToggleTheme"),
        keywords: "theme dark light auto appearance giao dien sang toi",
        kbd: "",
        run: () => cycleThemeSetting(),
      },
      {
        id: "new-subject",
        title: t("cmdNewSubject"),
        keywords: "subject folder create mon hoc thu muc",
        kbd: "",
        run: () => openNewSubjectSheet(),
      },
      {
        id: "capture-screen",
        title: t("cmdCaptureScreen"),
        keywords: "screenshot snip capture screen chup man hinh",
        kbd: "",
        run: () => captureScreenAndInsert(lastFocusedEditor),
      },
      {
        id: "symbols",
        title: t("cmdSymbols"),
        keywords: "symbols latex math shortcut ky hieu cong thuc",
        kbd: "",
        run: () => openSymbolsSheet(),
      },
      {
        id: "toggle-sidebar",
        title: t("cmdToggleSidebar"),
        keywords: "sidebar hide show toggle thanh ben",
        kbd: formatShortcutDisplay(getShortcut("toggleSidebar")),
        run: () => toggleSidebar(),
      },
      {
        id: "toggle-lang",
        title: t("cmdToggleLang"),
        keywords: "language english vietnamese ngon ngu",
        kbd: "",
        run: () => toggleLanguage(),
      },
      {
        id: "export-md",
        title: t("cmdExportMd"),
        keywords: "export markdown md download xuat file",
        kbd: "",
        run: () => handleMenuAction("export-md"),
      },
      {
        id: "print-pdf",
        title: t("cmdPrintPdf"),
        keywords: "print pdf save export in pdf",
        kbd: "",
        run: () => handleMenuAction("print"),
      },
      {
        id: "clean-images",
        title: t("cmdCleanImages"),
        keywords: "clean unused orphan images delete don anh thua",
        kbd: "",
        run: () => handleMenuAction("clean-images"),
      },
      {
        id: "check-update",
        title: t("cmdCheckUpdate"),
        keywords: "update version upgrade cap nhat phien ban",
        kbd: "",
        run: () => handleMenuAction("check-update"),
      },
    ];
  }

  function scoreTextMatch(haystack, lowerQ, baseWeight) {
    const h = String(haystack || "").toLowerCase();
    if (!h) return 0;
    const idx = h.indexOf(lowerQ);
    if (idx < 0) return 0;
    if (h === lowerQ) return baseWeight + 40;
    if (idx === 0) return baseWeight + 20;
    return baseWeight;
  }

  function searchPaletteItems(rawQuery) {
    const trimmed = String(rawQuery || "").trim();
    const isCommandOnly = trimmed.startsWith(">");
    const q = (isCommandOnly ? trimmed.slice(1) : trimmed).trim();
    const lowerQ = q.toLowerCase();
    const allCommands = getPaletteCommands();

    if (isCommandOnly) {
      const scored = [];
      allCommands.forEach((cmd, idx) => {
        if (!lowerQ) {
          scored.push({ type: "command", section: "commands", score: 100 - idx, ...cmd });
          return;
        }
        const sTitle = scoreTextMatch(cmd.title, lowerQ, 100);
        const sKw = scoreTextMatch(cmd.keywords, lowerQ, 55);
        const sKbd = scoreTextMatch(cmd.kbd, lowerQ, 30);
        const score = Math.max(sTitle, sKw, sKbd);
        if (score > 0) {
          scored.push({ type: "command", section: "commands", score, ...cmd });
        }
      });
      scored.sort((a, b) => b.score - a.score);
      return scored;
    }

    if (!lowerQ) {
      const recentNotes = [...data.notes]
        .sort((a, b) => (Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))) || ((b.updatedAt || 0) - (a.updatedAt || 0)))
        .slice(0, 5)
        .map((n) => {
          const sub = getSubject(n.subjectId);
          return {
            type: "note",
            section: "recent",
            noteId: n.id,
            rowId: "",
            title: n.title || t("untitled"),
            sub: sub ? sub.name : t("noSubject"),
            snippetHtml: n.summary ? buildSearchSnippet(n.summary, "", 84) : "",
          };
        });
      const quickCmds = allCommands.slice(0, 8).map((cmd) => ({
        type: "command",
        section: "commands",
        ...cmd,
      }));
      return [...recentNotes, ...quickCmds];
    }

    const noteMatches = [];
    data.notes.forEach((n) => {
      const sub = getSubject(n.subjectId);
      const subName = sub ? sub.name : "";
      let bestScore = Math.max(
        scoreTextMatch(n.title, lowerQ, 100),
        scoreTextMatch(subName, lowerQ, 50),
        scoreTextMatch(n.slides, lowerQ, 35)
      );
      let bestRowId = "";
      let snippetSource = "";
      let bestFieldScore = 0;

      if (Array.isArray(n.rows)) {
        n.rows.forEach((r) => {
          const cueScore = scoreTextMatch(r.cue, lowerQ, 70);
          if (cueScore > bestFieldScore) {
            bestFieldScore = cueScore;
            bestRowId = r.id;
            snippetSource = r.cue || r.notes || "";
          }
          const notesScore = scoreTextMatch(r.notes, lowerQ, 45);
          if (notesScore > bestFieldScore) {
            bestFieldScore = notesScore;
            bestRowId = r.id;
            snippetSource = r.notes || r.cue || "";
          }
        });
      }
      const sumScore = scoreTextMatch(n.summary, lowerQ, 40);
      if (sumScore > bestFieldScore) {
        bestFieldScore = sumScore;
        bestRowId = "";
        snippetSource = n.summary || "";
      }

      const total = Math.max(bestScore, bestFieldScore);
      if (total <= 0) return;
      noteMatches.push({
        type: "note",
        section: "notes",
        score: total + (n.pinned ? 5 : 0),
        noteId: n.id,
        rowId: bestRowId,
        title: n.title || t("untitled"),
        sub: subName || t("noSubject"),
        snippetHtml: snippetSource ? buildSearchSnippet(snippetSource, q, 96) : "",
      });
    });
    noteMatches.sort((a, b) => b.score - a.score);

    const cmdMatches = [];
    allCommands.forEach((cmd) => {
      const score = Math.max(
        scoreTextMatch(cmd.title, lowerQ, 90),
        scoreTextMatch(cmd.keywords, lowerQ, 50)
      );
      if (score > 0) {
        cmdMatches.push({ type: "command", section: "commands", score, ...cmd });
      }
    });
    cmdMatches.sort((a, b) => b.score - a.score);

    return [...noteMatches.slice(0, 10), ...cmdMatches.slice(0, 6)];
  }

  function executePaletteItem(item) {
    if (!item) return;
    closeCommandPalette(false);
    if (item.type === "command" && typeof item.run === "function") {
      item.run();
      return;
    }
    if (item.type === "note" && item.noteId) {
      if (mode === "recall" && recallView === "due") {
        mode = "write";
      }
      selectNote(item.noteId);
      if (item.rowId && (mode === "write" || mode === "filter")) {
        requestAnimationFrame(() => {
          const paper = document.getElementById("paper");
          const rowEl = paper
            ? paper.querySelector(`.cornell-row[data-row-id="${CSS.escape(item.rowId)}"]`)
            : null;
          if (!rowEl) return;
          rowEl.scrollIntoView({
            behavior: prefersReducedMotion() ? "auto" : "smooth",
            block: "center",
            inline: "nearest",
          });
          rowEl.classList.remove("is-search-flash");
          void rowEl.offsetWidth;
          rowEl.classList.add("is-search-flash");
          setTimeout(() => rowEl.classList.remove("is-search-flash"), 1900);
        });
      }
    }
  }

  function renderCommandPalette() {
    const list = document.getElementById("cmd-list");
    const footer = document.getElementById("cmd-footer");
    const inp = document.getElementById("cmd-input");
    if (!list) return;
    cmdState.items = searchPaletteItems(cmdState.query);
    if (cmdState.activeIndex >= cmdState.items.length) cmdState.activeIndex = 0;
    if (cmdState.activeIndex < 0) cmdState.activeIndex = 0;

    list.innerHTML = "";
    if (!cmdState.items.length) {
      if (inp) inp.removeAttribute("aria-activedescendant");
      const empty = document.createElement("div");
      empty.className = "cmd-empty";
      empty.textContent = t("cmdEmpty");
      list.appendChild(empty);
    } else {
      let lastSection = "";
      cmdState.items.forEach((item, idx) => {
        if (item.section !== lastSection) {
          lastSection = item.section;
          const lbl = document.createElement("div");
          lbl.className = "cmd-section-label";
          lbl.textContent =
            lastSection === "recent"
              ? t("cmdSectionRecent")
              : lastSection === "notes"
              ? t("cmdSectionNotes")
              : t("cmdSectionCommands");
          list.appendChild(lbl);
        }

        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = `cmd-opt-${idx}`;
        btn.className = `cmd-item${idx === cmdState.activeIndex ? " is-active" : ""}`;
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", String(idx === cmdState.activeIndex));
        btn.dataset.cmdIdx = String(idx);

        if (item.type === "note") {
          btn.innerHTML = `
            <span class="cmd-item-main">
              <span class="cmd-item-title-row">
                <span class="cmd-item-title">${escapeHtml(item.title)}</span>
                <span class="cmd-item-sub">${escapeHtml(item.sub)}</span>
              </span>
              ${item.snippetHtml ? `<span class="cmd-item-snippet">${item.snippetHtml}</span>` : ""}
            </span>
          `;
        } else {
          btn.innerHTML = `
            <span class="cmd-item-main">
              <span class="cmd-item-title">${escapeHtml(item.title)}</span>
            </span>
            ${item.kbd ? `<kbd class="cmd-item-kbd">${escapeHtml(item.kbd)}</kbd>` : ""}
          `;
        }

        btn.addEventListener("mouseenter", () => {
          cmdState.activeIndex = idx;
          if (inp) inp.setAttribute("aria-activedescendant", btn.id);
          list.querySelectorAll(".cmd-item").forEach((el, i) => {
            el.classList.toggle("is-active", i === idx);
            el.setAttribute("aria-selected", String(i === idx));
          });
        });
        btn.addEventListener("click", () => executePaletteItem(item));
        list.appendChild(btn);
      });
      if (inp) inp.setAttribute("aria-activedescendant", `cmd-opt-${cmdState.activeIndex}`);
    }

    if (footer) {
      footer.textContent = t("cmdFooterHint");
    }
  }

  function openCommandPalette(prefill = "") {
    const bd = document.getElementById("cmd-backdrop");
    const inp = document.getElementById("cmd-input");
    if (!bd || !inp) return;
    if (!cmdState.open) {
      cmdState.lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    cmdState.open = true;
    cmdState.query = prefill;
    cmdState.activeIndex = 0;
    inp.placeholder = t("cmdPlaceholder");
    inp.value = prefill;
    inp.setAttribute("aria-expanded", "true");
    bd.hidden = false;
    renderCommandPalette();
    inp.focus();
    inp.setSelectionRange(prefill.length, prefill.length);
  }

  function closeCommandPalette(restoreFocus = true) {
    const bd = document.getElementById("cmd-backdrop");
    const inp = document.getElementById("cmd-input");
    if (bd) bd.hidden = true;
    if (inp) {
      inp.setAttribute("aria-expanded", "false");
      inp.removeAttribute("aria-activedescendant");
    }
    cmdState.open = false;
    if (restoreFocus && cmdState.lastFocused && document.body.contains(cmdState.lastFocused)) {
      try { cmdState.lastFocused.focus(); } catch (_) {}
    }
    cmdState.lastFocused = null;
  }

  function initCommandPalette() {
    const bd = document.getElementById("cmd-backdrop");
    const inp = document.getElementById("cmd-input");
    const list = document.getElementById("cmd-list");
    if (!bd || !inp || !list) return;

    bd.addEventListener("click", (e) => {
      if (e.target === bd) closeCommandPalette(true);
    });
    inp.addEventListener("input", () => {
      cmdState.query = inp.value;
      cmdState.activeIndex = 0;
      renderCommandPalette();
    });
    inp.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeCommandPalette(true);
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const total = cmdState.items.length;
        if (!total) return;
        const delta = e.key === "ArrowDown" ? 1 : -1;
        cmdState.activeIndex = (cmdState.activeIndex + delta + total) % total;
        const items = list.querySelectorAll(".cmd-item");
        items.forEach((el, i) => {
          const active = i === cmdState.activeIndex;
          el.classList.toggle("is-active", active);
          el.setAttribute("aria-selected", String(active));
          if (active) {
            inp.setAttribute("aria-activedescendant", el.id);
            el.scrollIntoView({ block: "nearest" });
          }
        });
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        executePaletteItem(cmdState.items[cmdState.activeIndex]);
      }
    });
  }

  // ---------- In-Note Find Bar (Ctrl+F) ----------
  const findState = {
    open: false,
    query: "",
    hits: [],
    index: -1,
  };

  function clearFindHighlights() {
    const paper = document.getElementById("paper");
    if (!paper) return;
    const marks = paper.querySelectorAll("mark.find-hit");
    marks.forEach((m) => {
      const parent = m.parentNode;
      if (!parent) return;
      parent.replaceChild(document.createTextNode(m.textContent || ""), m);
      parent.normalize();
    });
    findState.hits = [];
    findState.index = -1;
  }

  function updateFindCounter() {
    const countEl = document.getElementById("find-count");
    if (!countEl) return;
    const total = findState.hits.length;
    if (!findState.query) {
      countEl.textContent = "0 / 0";
      countEl.classList.remove("is-empty");
    } else if (total === 0) {
      countEl.textContent = "0 / 0";
      countEl.classList.add("is-empty");
    } else {
      countEl.textContent = `${findState.index + 1} / ${total}`;
      countEl.classList.remove("is-empty");
    }
  }

  function focusFindHit(idx, scroll = true) {
    const total = findState.hits.length;
    if (!total) {
      findState.index = -1;
      updateFindCounter();
      return;
    }
    const norm = ((idx % total) + total) % total;
    findState.hits.forEach((el, i) => el.classList.toggle("is-current", i === norm));
    findState.index = norm;
    updateFindCounter();
    if (scroll) {
      const hitEl = findState.hits[norm];
      const paper = document.getElementById("paper");
      if (mode === "mindmap") {
        const mmEl = hitEl.closest ? hitEl.closest(".mm-node") : null;
        if (mmEl && mmEl._mmNode && paper && typeof paper._mindmapFocusNode === "function") {
          paper._mindmapFocusNode(mmEl._mmNode);
          return;
        }
      }
      const vgEl = hitEl.closest ? hitEl.closest(".vg-node") : null;
      if (vgEl && vgEl._vgNode && paper && typeof paper._vaultGraphFocusNode === "function") {
        paper._vaultGraphFocusNode(vgEl._vgNode);
        return;
      }
      hitEl.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "center",
        inline: "nearest",
      });
    }
  }

  function runInNoteFind(scrollToFirst = true, allowExpand = true) {
    clearFindHighlights();
    const q = (findState.query || "").trim();
    if (!q) {
      updateFindCounter();
      return;
    }
    const paper = document.getElementById("paper");
    if (!paper) return;

    const lowerQ = q.toLowerCase();
    const skipSelector = "script, style, textarea, input, button:not(.wikilink-chip):not(.vg-node), .katex-mathml, .row-actions, .mode-strip, .add-row-wrap, .mindmap-toolbar, .mm-hint";
    const recallHiddenSelector = ".cornell-row:not(.is-revealed) .notes-cell, .summary-section:not(.is-revealed) .recall-content";
    const walker = document.createTreeWalker(paper, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent || parent.closest(skipSelector)) return NodeFilter.FILTER_REJECT;
        if (mode === "recall" && parent.closest(recallHiddenSelector)) return NodeFilter.FILTER_REJECT;
        return node.nodeValue.toLowerCase().includes(lowerQ)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_SKIP;
      },
    });

    const textNodes = [];
    let cur;
    while ((cur = walker.nextNode())) textNodes.push(cur);

    const hits = [];
    const qLen = q.length;
    textNodes.forEach((tn) => {
      const text = tn.nodeValue;
      const lower = text.toLowerCase();
      let pos = 0;
      let matchIdx = lower.indexOf(lowerQ, pos);
      if (matchIdx < 0) return;
      const frag = document.createDocumentFragment();
      while (matchIdx >= 0) {
        if (matchIdx > pos) frag.appendChild(document.createTextNode(text.slice(pos, matchIdx)));
        const mark = document.createElement("mark");
        mark.className = "find-hit";
        mark.textContent = text.slice(matchIdx, matchIdx + qLen);
        frag.appendChild(mark);
        hits.push(mark);
        pos = matchIdx + qLen;
        matchIdx = lower.indexOf(lowerQ, pos);
      }
      if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
      tn.parentNode.replaceChild(frag, tn);
    });

    // In Mindmap mode, auto-expand collapsed branches once so hidden matches can be found
    if (
      hits.length === 0 &&
      allowExpand &&
      mode === "mindmap" &&
      typeof paper._mindmapExpandAll === "function" &&
      paper._mindmapExpandAll()
    ) {
      runInNoteFind(scrollToFirst, false);
      return;
    }

    findState.hits = hits;
    if (hits.length > 0) {
      focusFindHit(0, scrollToFirst);
    } else {
      updateFindCounter();
    }
  }

  function openInNoteFind() {
    const bar = document.getElementById("find-bar");
    const inp = document.getElementById("find-input");
    if (!bar || !inp) return;
    if (editingTarget) {
      clearUndoDedupe();
      editingTarget = null;
      renderPaper();
    }
    findState.open = true;
    bar.hidden = false;
    inp.placeholder = t("findPlaceholder");
    inp.focus();
    inp.select();
    if (inp.value.trim()) {
      findState.query = inp.value;
      runInNoteFind(true);
    } else {
      updateFindCounter();
    }
  }

  function closeInNoteFind() {
    const bar = document.getElementById("find-bar");
    if (bar) bar.hidden = true;
    findState.open = false;
    clearFindHighlights();
    updateFindCounter();
  }

  function initInNoteFind() {
    const inp = document.getElementById("find-input");
    const prevBtn = document.getElementById("find-prev");
    const nextBtn = document.getElementById("find-next");
    const closeBtn = document.getElementById("find-close");
    if (!inp) return;

    inp.addEventListener("input", () => {
      findState.query = inp.value;
      runInNoteFind(true);
    });
    inp.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter") {
        e.preventDefault();
        if (!findState.hits.length) {
          runInNoteFind(true);
        } else {
          focusFindHit(findState.index + (e.shiftKey ? -1 : 1), true);
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeInNoteFind();
      }
    });
    if (prevBtn) prevBtn.addEventListener("click", () => focusFindHit(findState.index - 1, true));
    if (nextBtn) nextBtn.addEventListener("click", () => focusFindHit(findState.index + 1, true));
    if (closeBtn) closeBtn.addEventListener("click", closeInNoteFind);
  }

  // ---------- Signed Auto-Update (Tauri v2 Updater Plugin) ----------
  let updateCheckBusy = false;

  async function openUpdateSheet(info) {
    const invoke = getTauriInvoke();
    const listen = window.__TAURI__?.event?.listen;
    const unlisteners = [];
    const cleanup = () => {
      while (unlisteners.length) {
        const fn = unlisteners.pop();
        try { if (typeof fn === "function") fn(); } catch (_) {}
      }
    };
    openSheet(`${t("updateAvailableTitle")} · v${info.version}`, (body, close) => {
      const wrap = document.createElement("div");
      wrap.className = "sheet-body";
      const curLabel = getLang() === "vi"
        ? `Phiên bản mới <strong>v${escapeHtml(info.version)}</strong> đã sẵn sàng (đang dùng v${escapeHtml(info.currentVersion)}).`
        : `Version <strong>v${escapeHtml(info.version)}</strong> is ready to install (current: v${escapeHtml(info.currentVersion)}).`;

      wrap.innerHTML = `
        <p class="sheet-hint" style="margin:0">${curLabel}</p>
        ${info.body ? `<div class="update-notes">${escapeHtml(info.body)}</div>` : ""}
        <div class="update-progress-wrap" id="upd-progress-wrap" hidden>
          <div class="update-progress-track"><div class="update-progress-fill" id="upd-progress-fill"></div></div>
          <span class="update-progress-label" id="upd-progress-label">${escapeHtml(t("updateDownloading"))}…</span>
        </div>
        <div class="sheet-actions">
          <button type="button" class="btn btn--neutral" id="upd-later">${escapeHtml(t("updateLaterBtn"))}</button>
          <button type="button" class="btn btn--prominent" id="upd-install">${escapeHtml(t("updateNowBtn"))}</button>
        </div>
      `;

      const laterBtn = wrap.querySelector("#upd-later");
      const installBtn = wrap.querySelector("#upd-install");
      const progWrap = wrap.querySelector("#upd-progress-wrap");
      const progFill = wrap.querySelector("#upd-progress-fill");
      const progLbl = wrap.querySelector("#upd-progress-label");

      laterBtn.addEventListener("click", () => {
        cleanup();
        close();
      });

      installBtn.addEventListener("click", async () => {
        if (!invoke) return;
        installBtn.disabled = true;
        laterBtn.disabled = true;
        progWrap.hidden = false;
        progFill.style.width = "4%";
        progLbl.textContent = `${t("updateDownloading")}…`;

        try {
          if (typeof listen === "function") {
            const u1 = await listen("update-progress", (ev) => {
              const pct = Math.max(0, Math.min(100, Number(ev.payload) || 0));
              progFill.style.width = `${pct}%`;
              progLbl.textContent = `${t("updateDownloading")} ${pct}%…`;
            });
            const u2 = await listen("update-status", (ev) => {
              if (ev.payload === "installing") {
                progFill.style.width = "100%";
                progLbl.textContent = t("updateInstalling");
              } else if (ev.payload === "restarting") {
                progFill.style.width = "100%";
                progLbl.textContent = t("updateRestarting");
              }
            });
            unlisteners.push(u1, u2);
          }
          await flushPendingSaveNow();
          await invoke("install_update");
        } catch (err) {
          cleanup();
          installBtn.disabled = false;
          laterBtn.disabled = false;
          progLbl.textContent = `${t("updateErrorPrefix")}: ${err}`;
        }
      });

      body.appendChild(wrap);
    }, cleanup);
  }

  async function checkForUpdates(manual = false) {
    const invoke = getTauriInvoke();
    if (!invoke) {
      if (manual) showToast(t("updateDesktopOnly"));
      return;
    }
    if (updateCheckBusy) return;
    updateCheckBusy = true;
    if (manual) showToast(t("updateChecking"));

    try {
      const info = await invoke("check_for_update");
      if (info && info.available) {
        if (manual) {
          openUpdateSheet(info);
        } else {
          showToast(
            `${t("updateAvailableTitle")}: v${info.version}`,
            () => openUpdateSheet(info)
          );
          const undoBtn = document.getElementById("toast-undo");
          if (undoBtn) undoBtn.textContent = t("updateNowBtn");
        }
      } else if (manual) {
        showToast(`${t("updateUpToDate")} (v${info?.currentVersion || ""})`);
      }
    } catch (err) {
      if (manual) showToast(`${t("updateErrorPrefix")}: ${err}`);
    } finally {
      updateCheckBusy = false;
    }
  }

  // ---------- Boot ----------
  const workspaceEl = document.getElementById("workspace");
  const paperWrapEl = document.getElementById("paper-wrap");
  let scrollSaveTimer = null;
  const onScrollSave = () => {
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = setTimeout(saveCurrentNoteScroll, 180);
  };
  if (workspaceEl) {
    workspaceEl.addEventListener("scroll", onScrollSave, { passive: true });
  }
  if (paperWrapEl) {
    paperWrapEl.addEventListener("scroll", onScrollSave, { passive: true });
  }

  const menuVerEl = document.getElementById("menu-version");
  if (menuVerEl) {
    menuVerEl.textContent = `v${APP_VERSION}`;
    const getVer = window.__TAURI__?.app?.getVersion;
    if (typeof getVer === "function") {
      getVer().then((v) => { if (v) menuVerEl.textContent = `v${v}`; }).catch(() => {});
    }
  }

  applySidebarWidth();
  applyI18n();
  initEvents();
  initSidebarResizer();
  initSplitResizer();
  initPomodoroAndZen();
  initCustomTitlebar();
  initContextMenu();
  initSidebarNoteDrag();
  initCommandPalette();
  initInNoteFind();
  const initialSig = JSON.stringify(data);
  renderChrome();
  renderSidebar();
  renderPaper();
  if (data.activeNoteId) {
    requestAnimationFrame(() => restoreNoteScroll(data.activeNoteId));
  }

  // Zero-flash window reveal once first frame is painted
  requestAnimationFrame(() => {
    const inv = getTauriInvoke();
    if (inv) inv("show_window_ready").catch(() => {});
  });

  window.addEventListener("beforeunload", () => {
    saveCurrentNoteScroll();
    flushLocalStorage();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      saveCurrentNoteScroll();
      flushPendingSaveNow();
    } else if (pomoState.running) {
      tickPomodoro();
    }
  });
  window.addEventListener("blur", () => {
    if (saveTimer || pendingSyncIds.size > 0 || pendingMetaDirty) {
      flushPendingSaveNow();
    }
  });

  initFolderBackend().then((connected) => {
    if (connected) {
      // Skip duplicate full DOM rebuild when disk data matches initial localStorage render
      if (JSON.stringify(data) !== initialSig) {
        applyI18n();
        renderChrome();
        renderSidebar();
        renderPaper();
        if (data.activeNoteId) {
          requestAnimationFrame(() => restoreNoteScroll(data.activeNoteId));
        }
      } else {
        setSaveState(t("savedData"));
      }
      // Only send HTTP ping/bye heartbeats when backed by HTTP server (not needed in Tauri native window)
      if (!tauriMode) {
        window.addEventListener("beforeunload", () => {
          try {
            if (navigator.sendBeacon) navigator.sendBeacon("/api/bye", "");
          } catch (_) {}
        });
        setInterval(() => {
          fetch("/api/ping", { cache: "no-store" }).catch(() => {});
        }, 15000);
      } else {
        // Flush pending saves when closing to tray or quitting from tray menu
        const listen = window.__TAURI__?.event?.listen;
        if (typeof listen === "function") {
          listen("app-flush-save", () => {
            saveCurrentNoteScroll();
            flushPendingSaveNow();
          }).catch(() => {});
          listen("app-request-quit", async () => {
            saveCurrentNoteScroll();
            await flushPendingSaveNow();
            const inv = getTauriInvoke();
            if (inv) inv("confirm_quit").catch(() => {});
          }).catch(() => {});
          listen("data-external-changed", () => {
            handleExternalDataChange();
          }).catch(() => {});
        }
        // Silent background update check after UI settles (fails quietly offline)
        setTimeout(() => checkForUpdates(false), 4500);
      }
    }
  });

  if (typeof globalThis.__LN_TEST_HOOK__ === "function") {
    globalThis.__LN_TEST_HOOK__({
      APP_VERSION,
      I18N,
      noteToMarkdown,
      parseMarkdownToNote,
      computeNextSrs,
      buildMindmapTree,
      serializeSketchToSvg,
      parseSketchFromSvg,
      escapeHtml,
      normalizeLessonUrl,
      collectReferencedImages,
      cacheGetImage,
      cacheSetImage,
      cacheDeleteImage,
      searchPaletteItems,
      buildSearchSnippet,
      DEFAULT_SHORTCUTS,
      getShortcut,
      eventToShortcut,
      isValidCustomShortcut,
      isBareShiftShortcut,
      matchesShortcut,
      sortSubjectNotes,
      reorderNoteInData,
      splitTableRow,
      stripMdForSnippet,
      commitNoteTitleRename,
      mergeDiskActivity,
      sanitizeStoreData,
      safeFilename,
      getActivityLog() { return activityLog; },
      setActivityLog(next) { activityLog = next || {}; },
      getBestStreak() { return bestStreak; },
      setBestStreak(val) { bestStreak = Number(val) || 0; },
      getTestData() { return data; },
      setTestData(nextData) { data = nextData; },
    });
  }
})();
