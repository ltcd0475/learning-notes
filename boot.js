try {
  var uiPrefs = JSON.parse(localStorage.getItem("cornell_notes_ui_v1") || "{}");
  if (uiPrefs.theme === "dark" || uiPrefs.theme === "light") {
    document.documentElement.setAttribute("data-theme", uiPrefs.theme);
  }
  if (uiPrefs.lang === "vi" || uiPrefs.lang === "en") {
    document.documentElement.setAttribute("lang", uiPrefs.lang);
  }
  if (typeof uiPrefs.sidebarWidth === "number" && uiPrefs.sidebarWidth >= 190 && uiPrefs.sidebarWidth <= 460) {
    document.documentElement.style.setProperty("--sidebar-width", Math.round(uiPrefs.sidebarWidth) + "px");
  }
} catch (_) {}
