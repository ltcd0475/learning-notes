import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let passed = 0;

function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`PASS  ${name}`);
  } catch (err) {
    console.error(`FAIL  ${name}`);
    console.error(`      ${err && err.stack ? err.stack.split("\n").slice(0, 6).join("\n      ") : err}`);
    process.exitCode = 1;
  }
}

function readUtf8(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function makeFakeElement(tag = "div") {
  const classes = new Set();
  const attrs = new Map();
  const styleProps = new Map();
  const children = [];
  const el = {
    tagName: String(tag).toUpperCase(),
    nodeType: 1,
    className: "",
    textContent: "",
    innerHTML: "",
    value: "",
    type: "",
    id: "",
    name: "",
    title: "",
    placeholder: "",
    hidden: false,
    disabled: false,
    checked: false,
    scrollTop: 0,
    scrollHeight: 0,
    selectionStart: 0,
    selectionEnd: 0,
    dataset: {},
    children,
    parentNode: null,
    parentElement: null,
    offsetParent: null,
    style: {
      setProperty(k, v) { styleProps.set(k, String(v)); },
      getPropertyValue(k) { return styleProps.get(k) || ""; },
    },
    classList: {
      add(...names) { names.forEach((n) => classes.add(n)); },
      remove(...names) { names.forEach((n) => classes.delete(n)); },
      toggle(name, force) {
        if (typeof force === "boolean") {
          if (force) classes.add(name); else classes.delete(name);
          return force;
        }
        if (classes.has(name)) { classes.delete(name); return false; }
        classes.add(name); return true;
      },
      contains(name) { return classes.has(name); },
    },
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    removeAttribute(k) { attrs.delete(k); },
    hasAttribute(k) { return attrs.has(k); },
    addEventListener() {},
    removeEventListener() {},
    appendChild(child) { children.push(child); return child; },
    append(...nodes) { children.push(...nodes); },
    prepend(...nodes) { children.unshift(...nodes); },
    remove() {},
    focus() {},
    blur() {},
    select() {},
    click() {},
    setSelectionRange(a, b) { el.selectionStart = a; el.selectionEnd = b; },
    closest() { return null; },
    contains() { return false; },
    getBoundingClientRect() { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }; },
    getContext() { return null; },
    querySelector() { return makeFakeElement("div"); },
    querySelectorAll() { return []; },
    scrollIntoView() {},
  };
  return el;
}

function loadAppTestHook() {
  const appCode = readUtf8("app.js");
  const elsById = new Map();
  const getEl = (id) => {
    if (!elsById.has(id)) {
      const e = makeFakeElement("div");
      e.id = id;
      if (id === "sheet-backdrop" || id === "lightbox" || id === "sketch-backdrop" || id === "more-menu" || id === "find-bar") {
        e.hidden = true;
      }
      elsById.set(id, e);
    }
    return elsById.get(id);
  };

  const store = new Map();
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
  };

  const fakeDoc = {
    title: "",
    activeElement: null,
    visibilityState: "visible",
    documentElement: makeFakeElement("html"),
    body: makeFakeElement("body"),
    getElementById: getEl,
    createElement: makeFakeElement,
    createDocumentFragment: () => makeFakeElement("fragment"),
    createTextNode: (text) => ({ nodeType: 3, textContent: String(text), nodeValue: String(text) }),
    createTreeWalker: () => ({ nextNode: () => null }),
    querySelector: () => makeFakeElement("div"),
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {},
  };

  let hook = null;
  const fakeWindow = {
    location: { protocol: "file:", href: "file:///index.html", pathname: "/index.html" },
    navigator: { platform: "Win32", userAgent: "NodeTest", clipboard: null },
    localStorage,
    document: fakeDoc,
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {},
    removeEventListener() {},
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    setTimeout: () => 0,
    clearTimeout() {},
    setInterval: () => 0,
    clearInterval() {},
    print() {},
    fetch: () => Promise.reject(new Error("offline")),
    devicePixelRatio: 1,
    __LN_TEST_HOOK__(api) { hook = api; },
  };

  const sandbox = {
    ...fakeWindow,
    document: fakeDoc,
    navigator: fakeWindow.navigator,
    localStorage,
    console,
    URL,
    Blob: class {},
    TextEncoder,
    TextDecoder,
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    NodeFilter: { SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_SKIP: 3, FILTER_REJECT: 2 },
    Map,
    Set,
    WeakMap,
    JSON,
    Math,
    Date,
    RegExp,
    Error,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Promise,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  const v2Code = readUtf8("v2-engines.js");
  vm.createContext(sandbox);
  vm.runInContext(v2Code, sandbox, { filename: "v2-engines.js" });
  assert.ok(sandbox.LN_V2, "v2-engines.js did not register globalThis.LN_V2");
  vm.runInContext(appCode, sandbox, { filename: "app.js" });
  assert.ok(hook, "__LN_TEST_HOOK__ did not capture app API");
  return { ...hook, LN_V2: sandbox.LN_V2 };
}

// ---------- Check 1: JS Syntax ----------
check("Syntax check (v2-engines.js, app.js, boot.js, scripts/build-web.mjs, scripts/test.mjs)", () => {
  for (const rel of ["v2-engines.js", "app.js", "boot.js", "scripts/build-web.mjs", "scripts/test.mjs"]) {
    execFileSync(process.execPath, ["--check", path.join(root, rel)], { stdio: "pipe" });
  }
});

// ---------- Check 2: Version Sync ----------
check("Version sync across package.json, Cargo.toml, tauri.conf.json, app.js, index.html", () => {
  const pkg = JSON.parse(readUtf8("package.json"));
  const tauriConf = JSON.parse(readUtf8("src-tauri/tauri.conf.json"));
  const cargo = readUtf8("src-tauri/Cargo.toml");
  const cargoMatch = cargo.match(/^version\s*=\s*"([^"]+)"/m);
  const appJs = readUtf8("app.js");
  const appMatch = appJs.match(/const\s+APP_VERSION\s*=\s*"([^"]+)"/);
  const indexHtml = readUtf8("index.html");
  const htmlMatch = indexHtml.match(/id="menu-version"[^>]*>v([^<]+)</);

  assert.ok(cargoMatch, "Missing version in src-tauri/Cargo.toml");
  assert.ok(appMatch, "Missing APP_VERSION in app.js");
  assert.ok(htmlMatch, "Missing #menu-version in index.html");

  const expected = pkg.version;
  assert.equal(tauriConf.version, expected, "tauri.conf.json version mismatch");
  assert.equal(cargoMatch[1], expected, "Cargo.toml version mismatch");
  assert.equal(appMatch[1], expected, "app.js APP_VERSION mismatch");
  assert.equal(htmlMatch[1], expected, "index.html #menu-version mismatch");
});

// ---------- Check 3: Build & CSP Compliance ----------
check("Build dist/ and strict CSP compliance", () => {
  execFileSync(process.execPath, [path.join(root, "scripts/build-web.mjs")], { stdio: "pipe" });
  for (const rel of ["dist/index.html", "dist/boot.js", "dist/v2-engines.js", "dist/styles.css", "dist/app.js", "dist/assets/icon.svg", "dist/vendor/katex/katex.min.js"]) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing bundled file: ${rel}`);
  }

  const indexHtml = readUtf8("index.html");
  const inlineScripts = [...indexHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(
    (m) => !/\bsrc\s*=/.test(m[1]) && m[2].trim().length > 0
  );
  assert.equal(inlineScripts.length, 0, "index.html must not contain inline <script> blocks");
  assert.equal(/\bon(?:click|change|input|keydown|keyup|submit|load|error)\s*=/i.test(indexHtml), false, "index.html must not contain inline on*= handlers");

  const tauriConf = JSON.parse(readUtf8("src-tauri/tauri.conf.json"));
  const csp = tauriConf?.app?.security?.csp;
  assert.equal(typeof csp, "string", "tauri.conf.json security.csp must be a string");
  assert.ok(csp.includes("script-src 'self'"), "CSP must include script-src 'self'");
  assert.equal(csp.includes("script-src 'unsafe-inline'"), false, "CSP must not allow unsafe-inline scripts");
});

// ---------- Check 4: Load app API & i18n parity ----------
const api = loadAppTestHook();

check("I18N EN/VI key parity and non-empty strings", () => {
  const enKeys = Object.keys(api.I18N.en).sort();
  const viKeys = Object.keys(api.I18N.vi).sort();
  assert.deepEqual(enKeys, viKeys, "I18N.en and I18N.vi keys must match exactly");
  for (const k of enKeys) {
    assert.equal(typeof api.I18N.en[k], "string", `I18N.en.${k} must be string`);
    assert.equal(typeof api.I18N.vi[k], "string", `I18N.vi.${k} must be string`);
    assert.ok(api.I18N.en[k].trim().length > 0, `I18N.en.${k} is empty`);
    assert.ok(api.I18N.vi[k].trim().length > 0, `I18N.vi.${k} is empty`);
  }
});

check("Zero stray hardcoded Vietnamese strings outside I18N", () => {
  const lines = readUtf8("app.js").split(/\r?\n/);
  const viRe = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđÀÁẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÈÉẺẼẸÊẾỀỂỄỆÌÍỈĨỊÒÓỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÙÚỦŨỤƯỨỪỬỮỰỲÝỶỸỴĐ]/;
  let i18nStart = -1, i18nEnd = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*const I18N\s*=/.test(lines[i])) i18nStart = i + 1;
    if (i18nStart > 0 && i18nEnd < 0 && /^\s*};\s*$/.test(lines[i])) { i18nEnd = i + 1; break; }
  }
  const leaks = [];
  for (let i = 0; i < lines.length; i++) {
    const ln = i + 1;
    if (ln >= i18nStart && ln <= i18nEnd) continue;
    const line = lines[i];
    if (/^\s*\/\//.test(line) || !viRe.test(line)) continue;
    // Allow intentional bilingual maps, symmetric ternaries, and legacy Markdown heading tokens
    const ctx = lines.slice(Math.max(0, i - 16), i + 2).join("\n");
    const prevLine = lines[i - 1] || "";
    const isIntentional =
      /\bvi\s*:/.test(line) ||
      /\bvi\s*\?/.test(line) ||
      /\bvi\s*$/.test(prevLine.trim()) ||
      /getLang\(\)\s*===\s*"vi"/.test(ctx) ||
      /const vi = getLang\(\) === "vi"/.test(ctx) ||
      /const shortcuts = lang === "vi"/.test(ctx) ||
      /###\\s\+(?:\(\?:)?(?:Từ khóa|Nội dung)/.test(line) ||
      /###\s+(?:Từ khóa|Nội dung)/.test(line) ||
      /##\\s\+(?:\(\?:)?Tóm tắt/.test(line) ||
      /##\s+Tóm tắt/.test(line) ||
      /lowerAlt !== "(?:ảnh|phác thảo)"/.test(line);
    if (!isIntentional) {
      leaks.push(`${ln}: ${line.trim()}`);
    }
  }
  assert.equal(leaks.length, 0, `Found hardcoded Vietnamese leaks:\n${leaks.join("\n")}`);

  const v2Lines = readUtf8("v2-engines.js").split(/\r?\n/);
  const v2Leaks = [];
  for (let i = 0; i < v2Lines.length; i++) {
    const line = v2Lines[i];
    if (/^\s*\/\//.test(line) || !viRe.test(line)) continue;
    // Allow explicit đ/Đ transliteration regex inside slugAnkiTag
    if (/\[đĐ\]/.test(line)) continue;
    v2Leaks.push(`${i + 1}: ${line.trim()}`);
  }
  assert.equal(v2Leaks.length, 0, `Found hardcoded Vietnamese leaks in v2-engines.js:\n${v2Leaks.join("\n")}`);
});

// ---------- Check 5: Unit Tests ----------
check("Markdown round-trip preserves metadata, rows, SRS, highlights, LaTeX, images", () => {
  const sample = {
    id: "note-test-1",
    subjectId: "sub-1",
    title: "Eigenvalues & SVD",
    date: "2026-12-25",
    slides: "Slides 1–20",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    pinned: true,
    updatedAt: 1798170000000,
    summary: "Key takeaway with $A = U\\Sigma V^T$ and ==[pink]orthogonality==.",
    rows: [
      {
        id: "r1",
        cue: "Definition",
        notes: "- $Av = \\lambda v$\n  + Nonzero eigenvector\n![sketch](images/sketch-abc.svg)",
        starred: true,
        question: true,
        eqNumber: "2.1",
        srs: { due: 1798256400000, ivl: 3, ef: 2.6, rep: 2 },
      },
    ],
  };

  const md = api.noteToMarkdown(sample);
  const parsed = api.parseMarkdownToNote(md);
  assert.equal(parsed.id, sample.id);
  assert.equal(parsed.title, sample.title);
  assert.equal(parsed.date, sample.date);
  assert.equal(parsed.slides, sample.slides);
  assert.equal(parsed.url, sample.url);
  assert.equal(parsed.pinned, true);
  assert.equal(parsed.summary, sample.summary);
  assert.equal(parsed.rows.length, 1);
  assert.equal(parsed.rows[0].cue, "Definition");
  assert.equal(parsed.rows[0].notes, sample.rows[0].notes);
  assert.equal(parsed.rows[0].starred, true);
  assert.equal(parsed.rows[0].question, true);
  assert.equal(parsed.rows[0].eqNumber, "2.1");
  assert.deepEqual({ ...parsed.rows[0].srs }, sample.rows[0].srs);

  // Also accept English section headings on import
  const enMd = md
    .replace("### Từ khóa", "### Key Terms")
    .replace("### Nội dung", "### Notes")
    .replace("## Tóm tắt", "## Summary");
  const parsedEn = api.parseMarkdownToNote(enMd);
  assert.equal(parsedEn.rows[0].cue, "Definition");
  assert.equal(parsedEn.summary, sample.summary);
});

check("SM-2 Spaced Repetition intervals and EF floor", () => {
  const now = 1798170000000;
  const r1 = api.computeNextSrs(null, 1, now);
  const r2 = api.computeNextSrs(null, 2, now);
  const r3 = api.computeNextSrs(null, 3, now);
  const r4 = api.computeNextSrs(null, 4, now);
  assert.ok(r1.due > now && r2.due > now && r3.due > now && r4.due > now);
  assert.ok(r1.ef >= 1.3 && r2.ef >= 1.3 && r3.ef >= 1.3 && r4.ef >= 1.3);
  assert.ok(r1.ivl <= r2.ivl && r2.ivl <= r3.ivl && r3.ivl <= r4.ivl, "Intervals should be non-decreasing across ratings 1..4");

  let cur = { due: now, ivl: 1, ef: 1.3, rep: 2 };
  for (let i = 0; i < 5; i++) cur = api.computeNextSrs(cur, 1, now);
  assert.ok(cur.ef >= 1.3, "EF must never drop below 1.3");
});

check("Mindmap parser builds Root -> Key Term -> bullet -> sub-bullet", () => {
  const note = {
    title: "Calculus",
    rows: [
      { id: "r1", cue: "Derivative", notes: "- Slope of tangent\n  + Limit as h -> 0", starred: true, question: false },
    ],
  };
  const tree = api.buildMindmapTree(note, 3);
  assert.equal(tree.children.length, 1);
  assert.ok(tree.children[0].rawText.includes("Derivative") || tree.children[0].html.includes("Derivative"));
  assert.equal(tree.children[0].children.length, 1);
  assert.equal(tree.children[0].children[0].children.length, 1);
});

check("Vector Sketch SVG round-trip preserves UTF-8 Vietnamese labels", () => {
  const items = [
    { type: "rect", x1: 10, y1: 20, x2: 110, y2: 80, color: "#007aff", width: 2 },
    { type: "text", x: 30, y: 50, text: "Đạo hàm f'(x) → 0", color: "#1c1c1e", width: 2 },
  ];
  const svg = api.serializeSketchToSvg(items);
  assert.ok(svg.includes("<metadata id=\"ln-sketch\">"));
  const parsed = api.parseSketchFromSvg(svg);
  assert.ok(parsed && Array.isArray(parsed.items));
  assert.equal(parsed.items.length, 2);
  assert.equal(parsed.items[1].text, "Đạo hàm f'(x) → 0");
});

check("XSS escaping, URL safety, and LRU image cache eviction", () => {
  assert.equal(api.escapeHtml("<script>\"&"), "&lt;script&gt;&quot;&amp;");
  assert.equal(api.normalizeLessonUrl("javascript:alert(1)"), "");
  assert.equal(api.normalizeLessonUrl("data:text/html,<script>alert(1)</script>"), "");
  assert.equal(api.normalizeLessonUrl("https://example.com"), "https://example.com/");

  for (let i = 0; i < 70; i++) {
    api.cacheSetImage(`images/k-${i}.png`, `data:image/png;base64,${i}`);
  }
  // Touch oldest surviving entry (k-6) then insert one more so k-7 is evicted instead of k-6
  assert.ok(api.cacheGetImage("images/k-6.png"));
  api.cacheSetImage("images/k-70.png", "data:image/png;base64,70");
  assert.equal(api.cacheGetImage("images/k-0.png"), undefined);
  assert.equal(api.cacheGetImage("images/k-7.png"), undefined);
  assert.ok(api.cacheGetImage("images/k-6.png"));
});

// ---------- Check 6: WCAG AA Contrast on styles.css ----------
check("WCAG AA contrast check on core Light & Dark CSS tokens", () => {
  const css = readUtf8("styles.css");
  const parseVars = (blockRe) => {
    const m = css.match(blockRe);
    assert.ok(m, `Could not find CSS block: ${blockRe}`);
    const vars = {};
    for (const vm2 of m[1].matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\b/g)) {
      vars[vm2[1]] = vm2[2];
    }
    return vars;
  };
  const hexToLum = (hex) => {
    let h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const [r, g, b] = [0, 2, 4].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const l1 = hexToLum(a), l2 = hexToLum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  const light = parseVars(/:root\s*\{([\s\S]*?)\}/);
  const dark = parseVars(/\[data-theme="dark"\]\s*\{([\s\S]*?)\}/);
  for (const [name, vars] of [["light", light], ["dark", dark]]) {
    for (const [fg, bg] of [["--label", "--bg-cell"], ["--label", "--bg-grouped"], ["--label-2", "--bg-cell"]]) {
      if (vars[fg] && vars[bg]) {
        const r = ratio(vars[fg], vars[bg]);
        assert.ok(r >= 4.5, `${name} ${fg} (${vars[fg]}) on ${bg} (${vars[bg]}) contrast ${r.toFixed(2)} < 4.5`);
      }
    }
  }
});

// ---------- Check 6b: Command Palette, Mindmap Find & Live Watcher ----------
check("Command Palette full-text search, snippets, and > command-only mode", () => {
  api.setTestData({
    subjects: [{ id: "s1", name: "Linear Algebra", collapsed: false }],
    notes: [
      {
        id: "n1",
        subjectId: "s1",
        title: "Eigenvalues",
        date: "2026-12-25",
        slides: "Slides 1-10",
        pinned: true,
        updatedAt: 200,
        summary: "Diagonalization and spectral theorem.",
        rows: [
          { id: "r1", cue: "Orthogonal matrix", notes: "Satisfies Q^T Q = I and preserves norm." },
        ],
      },
      {
        id: "n2",
        subjectId: "s1",
        title: "Gradient Descent",
        date: "2026-12-24",
        slides: "",
        pinned: false,
        updatedAt: 100,
        summary: "First-order optimization method.",
        rows: [{ id: "r2", cue: "Learning rate", notes: "Step size alpha controls convergence." }],
      },
    ],
    activeNoteId: "n1",
  });

  const emptyRes = api.searchPaletteItems("");
  assert.ok(emptyRes.some((x) => x.type === "note" && x.section === "recent"), "Empty query should include recent notes");
  assert.ok(emptyRes.some((x) => x.type === "command" && x.section === "commands"), "Empty query should include quick commands");

  const textRes = api.searchPaletteItems("preserves norm");
  const noteHit = textRes.find((x) => x.type === "note");
  assert.ok(noteHit, "Full-text query should match row body");
  assert.equal(noteHit.noteId, "n1");
  assert.equal(noteHit.rowId, "r1");
  assert.ok(noteHit.snippetHtml.includes("<mark>preserves norm</mark>"), `Expected highlighted snippet, got: ${noteHit.snippetHtml}`);

  const snippetXss = api.buildSearchSnippet("<script>alert('norm')</script>", "norm", 80);
  assert.equal(snippetXss.includes("<script>"), false, "Snippet must escape HTML");
  assert.ok(snippetXss.includes("<mark>norm</mark>"));

  const cmdOnly = api.searchPaletteItems("> pdf");
  assert.ok(cmdOnly.length > 0, "Expected '> pdf' to match Print/PDF command");
  assert.equal(cmdOnly.every((x) => x.type === "command"), true, "'>' mode must return commands only");
  assert.ok(cmdOnly.some((x) => x.id === "print-pdf"));
});

check("Mindmap Ctrl+F and Live File Watcher wiring", () => {
  const appJs = readUtf8("app.js");
  const libRs = readUtf8("src-tauri/src/lib.rs");

  assert.ok(appJs.includes("el._mmNode = node;"), "Mindmap nodes must attach _mmNode for Ctrl+F pan");
  assert.ok(appJs.includes("paper._mindmapFocusNode ="), "Mindmap must expose _mindmapFocusNode");
  assert.ok(appJs.includes(".mindmap-toolbar"), "Ctrl+F skipSelector must exclude .mindmap-toolbar");
  assert.ok(appJs.includes("recallHiddenSelector"), "Ctrl+F must avoid spoiling hidden Recall cards");
  assert.ok(appJs.includes('listen("data-external-changed"'), "Frontend must subscribe to data-external-changed");

  assert.ok(libRs.includes("struct WatcherState"), "Rust backend must define WatcherState");
  assert.ok(libRs.includes('window.emit("data-external-changed"'), "Rust watcher must emit data-external-changed");
  assert.ok(libRs.includes("record_self_snapshot(&watcher, &data_dir, true)"), "save_store must suppress self-reload");
});

// ---------- Check 6c: Shortcut Engine & Sidebar Note Drag-and-Drop ----------
check("Shortcut engine defaults to Shift+Space and validates custom combos safely", () => {
  assert.equal(api.DEFAULT_SHORTCUTS.palette, "Shift+Space");
  assert.equal(api.getShortcut("palette"), "Shift+Space");

  assert.equal(api.eventToShortcut({ shiftKey: true, code: "Space", key: " " }), "Shift+Space");
  assert.equal(api.eventToShortcut({ ctrlKey: true, shiftKey: true, code: "KeyP", key: "P" }), "Ctrl+Shift+P");
  assert.equal(api.eventToShortcut({ altKey: true, code: "Digit2", key: "2" }), "Alt+2");
  assert.equal(api.eventToShortcut({ ctrlKey: true, code: "Backslash", key: "\\" }), "Ctrl+\\");
  assert.equal(api.eventToShortcut({ ctrlKey: true, code: "ControlLeft", key: "Control" }), "");

  assert.equal(api.isValidCustomShortcut("Shift+Space"), true);
  assert.equal(api.isValidCustomShortcut("Shift+F2"), true);
  assert.equal(api.isValidCustomShortcut("Ctrl+K"), true);
  assert.equal(api.isValidCustomShortcut("Alt+Q"), true);
  assert.equal(api.isValidCustomShortcut("A"), false);
  assert.equal(api.isValidCustomShortcut("Shift+A"), false);
  assert.equal(api.isValidCustomShortcut("Escape"), false);
  assert.equal(api.isValidCustomShortcut("Shift+Enter"), false);

  assert.equal(api.isBareShiftShortcut("Shift+Space"), true);
  assert.equal(api.isBareShiftShortcut("Ctrl+Shift+P"), false);
  assert.equal(api.matchesShortcut({ shiftKey: true, code: "Space", key: " " }, "Shift+Space"), true);
});

check("Sidebar note drag-and-drop reorders notes, moves across subjects, and aligns pin", () => {
  api.setTestData({
    subjects: [
      { id: "s1", name: "Math", collapsed: false },
      { id: "s2", name: "Physics", collapsed: true },
    ],
    notes: [
      { id: "n1", subjectId: "s1", title: "One", date: "2026-12-25", pinned: false, updatedAt: 300, rows: [], summary: "" },
      { id: "n2", subjectId: "s1", title: "Two", date: "2026-12-24", pinned: false, updatedAt: 200, rows: [], summary: "" },
      { id: "n3", subjectId: "s1", title: "Three", date: "2026-12-23", pinned: false, updatedAt: 100, rows: [], summary: "" },
      { id: "n4", subjectId: "s2", title: "Four", date: "2026-12-22", pinned: true, updatedAt: 50, rows: [], summary: "" },
    ],
    noteOrder: {},
    activeNoteId: "n1",
  });

  // Reorder within s1: move n3 before n1
  assert.equal(api.reorderNoteInData("n3", "s1", "n1", "before"), true);
  let d = api.getTestData();
  assert.deepEqual(
    api.sortSubjectNotes(d.notes, "s1", d.noteOrder).map((n) => n.id),
    ["n3", "n1", "n2"]
  );

  // Move n2 across subjects into collapsed s2 header (appends & expands s2)
  assert.equal(api.reorderNoteInData("n2", "s2", null, "after"), true);
  d = api.getTestData();
  assert.equal(d.notes.find((n) => n.id === "n2").subjectId, "s2");
  assert.equal(d.subjects.find((s) => s.id === "s2").collapsed, false);
  assert.deepEqual(
    api.sortSubjectNotes(d.notes, "s2", d.noteOrder).map((n) => n.id),
    ["n4", "n2"]
  );

  // Drop n2 before pinned n4 -> aligns pinned=true so it lands exactly before n4
  assert.equal(api.reorderNoteInData("n2", "s2", "n4", "before"), true);
  d = api.getTestData();
  assert.equal(d.notes.find((n) => n.id === "n2").pinned, true);
  assert.deepEqual(
    api.sortSubjectNotes(d.notes, "s2", d.noteOrder).map((n) => n.id),
    ["n2", "n4"]
  );
});

// ---------- Check 6d: v2.0.0 Engines (Wiki-links, Vault Graph, Study Stats, Anki TSV, Zen Shortcut) ----------
check("v2 Wiki-links skip code/math, resolve deterministically, rename with alias, and survive tables", () => {
  const v2 = api.LN_V2;
  const sampleText = [
    "See [[Eigenvalues]] and [[Linear Algebra|LA]].",
    "Inline `[[Code Link]]` and math $[[MathLink]]$ and $$[[DisplayMath]]$$.",
    "```md\n[[Fenced Backtick]]\n```",
    "~~~md\n[[Fenced Tilde]]\n~~~",
  ].join("\n");
  const links = v2.extractWikiLinks(sampleText);
  assert.deepEqual(
    JSON.parse(JSON.stringify(links.map((l) => ({ target: l.target, alias: l.alias })))),
    [
      { target: "Eigenvalues", alias: "" },
      { target: "Linear Algebra", alias: "LA" },
    ]
  );

  // Resolution: prefer same subject, then updatedAt desc, then id asc
  const notes = [
    { id: "n-a", subjectId: "s1", title: "Vectors", updatedAt: 100, summary: "", rows: [] },
    { id: "n-b", subjectId: "s2", title: "Vectors", updatedAt: 500, summary: "", rows: [] },
    { id: "n-c", subjectId: "s2", title: "Vectors", updatedAt: 500, summary: "", rows: [] },
    { id: "n-src", subjectId: "s1", title: "Source", updatedAt: 50, summary: "Link [[Vectors|vec]] and `[[Vectors]]`", rows: [{ id: "r1", cue: "Q", notes: "Body [[Vectors]] and $[[Vectors]]$" }] },
  ];
  assert.equal(v2.resolveNoteByLinkTarget(notes, "vectors", "s1").id, "n-a");
  assert.equal(v2.resolveNoteByLinkTarget(notes, "vectors", null).id, "n-b");

  // Rename preserves |alias and skips protected spans + bumps updatedAt
  const res = v2.rewriteWikiLinksForRename(notes, "Vectors", "Vector Spaces", 9999);
  assert.equal(res.replacements, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(res.changedNoteIds)), ["n-src"]);
  assert.equal(notes[3].updatedAt, 9999);
  assert.equal(notes[3].summary, "Link [[Vector Spaces|vec]] and `[[Vectors]]`");
  assert.equal(notes[3].rows[0].notes, "Body [[Vector Spaces]] and $[[Vectors]]$");

  // Reject invalid title characters
  assert.equal(v2.rewriteWikiLinksForRename(notes, "Vector Spaces", "Bad|Title").replacements, 0);
  assert.equal(v2.rewriteWikiLinksForRename(notes, "Vector Spaces", "Bad]Title").replacements, 0);

  // Backlinks skip self & clean snippets
  notes[0].title = "Vector Spaces";
  const bls = v2.computeBacklinks(notes, notes[0]);
  assert.equal(bls.length, 1);
  assert.equal(bls[0].note.id, "n-src");
  assert.equal(bls[0].rowId, "r1");
  assert.ok(bls[0].snippet.includes("Vector Spaces"));
  assert.equal(bls[0].snippet.includes("[["), false);

  // splitTableRow & stripMdForSnippet handle [[Target|Alias]]
  assert.deepEqual(JSON.parse(JSON.stringify(api.splitTableRow("| [[Target|Alias]] | Value |"))), ["[[Target|Alias]]", "Value"]);
  assert.equal(api.stripMdForSnippet("See [[Target|Display]] now"), "See Display now");
  assert.equal(api.DEFAULT_SHORTCUTS.zenMode, "Alt+Z");
});

check("v2 Vault Graph deduplicates reciprocal edges and lays out deterministically with orphans", () => {
  const v2 = api.LN_V2;
  const subjects = [{ id: "s1", name: "Math" }, { id: "s2", name: "CS" }];
  const notes = [
    { id: "n1", subjectId: "s1", title: "A", updatedAt: 1, summary: "[[B]] [[A]] [[B]]", rows: [] },
    { id: "n2", subjectId: "s1", title: "B", updatedAt: 1, summary: "[[A]] [[C]]", rows: [] },
    { id: "n3", subjectId: "s2", title: "C", updatedAt: 1, summary: "", rows: [] },
    { id: "n4", subjectId: "s1", title: "Orphan 1", updatedAt: 1, summary: "", rows: [] },
    { id: "n5", subjectId: "s1", title: "Orphan 2", updatedAt: 1, summary: "", rows: [] },
  ];

  const scoped = v2.buildVaultGraph(notes, subjects, "s1");
  assert.equal(scoped.nodes.length, 4);
  assert.equal(scoped.edges.length, 1);
  assert.equal(scoped.edges[0].bidirectional, true);

  const all = v2.buildVaultGraph(notes, subjects, null);
  assert.equal(all.nodes.length, 5);
  assert.equal(all.edges.length, 2);

  assert.equal(v2.computeForceGraphLayout([], []).length, 0);
  const one = v2.computeForceGraphLayout([all.nodes[0]], []);
  assert.equal(one.length, 1);
  assert.ok(Number.isFinite(one[0].x) && Number.isFinite(one[0].y));

  const run1 = v2.computeForceGraphLayout(all.nodes, all.edges, 960, 620);
  const run2 = v2.computeForceGraphLayout(all.nodes, all.edges, 960, 620);
  assert.deepEqual(
    run1.map((n) => [n.id, n.x, n.y]),
    run2.map((n) => [n.id, n.x, n.y]),
    "Graph layout must be deterministic"
  );
  for (const n of run1) {
    assert.ok(Number.isFinite(n.x) && Number.isFinite(n.y));
    assert.ok(n.x >= 0 && n.x <= run1.width && n.y >= 0 && n.y <= run1.height);
  }
});

check("v2 Activity Log sanitization, monotonic merge, 180d prune, streaks, forecast & undo isolation", () => {
  const v2 = api.LN_V2;
  const bad = JSON.parse('{"__proto__":{"reviews":99},"2026-12-25":{"reviews":3,"edits":-2,"pomodoros":1},"bad":[]}');
  const clean = v2.sanitizeActivityLog(bad);
  assert.deepEqual(JSON.parse(JSON.stringify(clean)), { "2026-12-25": { reviews: 3, edits: 0, pomodoros: 1 } });

  const merged = v2.mergeActivityLogs(
    { "2026-12-25": { reviews: 5, edits: 1, pomodoros: 0 } },
    { "2026-12-25": { reviews: 2, edits: 4, pomodoros: 2 } }
  );
  assert.deepEqual(JSON.parse(JSON.stringify(merged["2026-12-25"])), { reviews: 5, edits: 4, pomodoros: 2 });

  let log = { "2026-01-01": { reviews: 5, edits: 0, pomodoros: 0 } };
  log = v2.recordActivity(log, "2026-12-25", "reviews", 3);
  log = v2.recordActivity(log, "2026-12-24", "pomodoros", 2);
  log = v2.recordActivity(log, "2026-12-23", "edits", 1);
  assert.equal(log["2026-01-01"], undefined, "Entries strictly older than 180d must be pruned");

  const nowMs = new Date(2026, 11, 25, 12, 0, 0).getTime();
  const subjects = [{ id: "s1", name: "Math" }];
  const notes = [
    {
      id: "n1",
      subjectId: "s1",
      title: "Calc",
      rows: [
        { id: "r1", cue: "A", notes: "B", srs: { due: nowMs - 10000, ivl: 10, ef: 2.5, rep: 3 } },
        { id: "r2", cue: "C", notes: "D", srs: { due: nowMs + 2 * 86400000, ivl: 2, ef: 2.5, rep: 1 } },
      ],
    },
  ];
  const stats = v2.computeStudyStats(notes, subjects, log, nowMs, 210);
  assert.equal(stats.heatmapDays.length, 84);
  assert.equal(stats.currentStreak, 3);
  assert.equal(stats.longestStreak, 210, "storedBestStreak > 180 must be preserved");
  assert.equal(stats.reviewsToday, 3);
  assert.equal(stats.totalMastered, 1);
  assert.equal(stats.forecast7Days.length, 7);
  assert.equal(stats.forecast7Days[0].count, 1, "Overdue cards belong in bucket 0");
  assert.equal(stats.forecast7Days[2].count, 1);
  assert.equal(stats.subjectMastery[0].pct, 50);

  // Confirm activityLog lives outside undoable data
  api.setActivityLog({ "2026-12-25": { reviews: 4, edits: 0, pomodoros: 0 } });
  api.setTestData({ subjects, notes, noteOrder: {}, activeNoteId: "n1" });
  assert.equal("activityLog" in api.getTestData(), false);
  assert.equal(api.getActivityLog()["2026-12-25"].reviews, 4);
});

check("v2 Anki TSV directives, code/math preservation, Vietnamese đ slugging, and RFC-4180 quoting", () => {
  const v2 = api.LN_V2;
  const subjects = [{ id: "s1", name: "Đạo hàm & Giải tích" }];
  const notes = [
    {
      id: "n1",
      subjectId: "s1",
      title: "Định lý Rolle",
      rows: [
        {
          id: "r1",
          cue: 'What is "Rolle" with $f(x)$?',
          notes: "See [[Định lý Lagrange|Lagrange]] and `const x = $1$`\n$$\na + b\n$$\n![fig](images/a.png)\n```plot\ny = x^2\n```",
          starred: true,
          question: false,
        },
        {
          id: "r2",
          cue: "Unflagged",
          notes: "Should be skipped when flaggedOnly=true",
          starred: false,
          question: false,
        },
      ],
    },
  ];
  const res = v2.buildAnkiTsv(notes, subjects, { scope: "subject", activeSubjectId: "s1", flaggedOnly: true });
  assert.equal(res.count, 1);
  const lines = res.tsv.split("\n");
  assert.equal(lines[0], "#separator:tab");
  assert.equal(lines[1], "#html:true");
  assert.equal(lines[2], "#tags column:3");
  const cols = lines[3].split("\t");
  assert.equal(cols.length, 3);
  assert.ok(cols[0].startsWith('"') && cols[0].includes('""Rolle""'), "Fields with quotes must be RFC-4180 escaped");
  assert.ok(cols[0].includes("\\(f(x)\\)"), "Inline math must convert to \\(...\\)");
  assert.ok(cols[1].includes("Lagrange") && !cols[1].includes("[["), "Wiki-links must flatten to display text");
  assert.ok(cols[1].includes("<code>const x = $1$</code>"), "Inline code must not be mangled by math regex");
  assert.ok(cols[1].includes("\\[a + b\\]"), "Multiline display math must stay intact on one line");
  assert.ok(cols[1].includes("[fig]") && cols[1].includes("[Plot]"));
  assert.ok(cols[2].includes("dao-ham-giai-tich"), "Vietnamese đ must map to d in tags");
  assert.ok(cols[2].includes("dinh-ly-rolle") && cols[2].includes("key"));
});

// ---------- Check 6e: Code Audit Remediation Regressions ----------
check("Audit regressions: YAML escaping, embedded ### Notes, safeFilename, sanitizeStoreData", () => {
  const tricky = {
    id: "n-yaml",
    subjectId: "s-yaml",
    title: 'Line 1 \\ "quoted"\nLine 2',
    date: "2026-12-25",
    slides: 'Deck "A" \\ B',
    url: "https://example.com/lecture",
    summary: "Core summary.",
    rows: [
      {
        id: "r-y1",
        cue: "Cue 1",
        notes: "Intro line\n\n### Notes\nLiteral nested heading\n\nSecond paragraph",
        starred: false,
        question: false,
        eqNumber: '2."1"',
        srs: null,
      },
    ],
  };
  api.setTestData({
    subjects: [{ id: "s-yaml", name: 'Math "I" \\ Adv', collapsed: false }],
    notes: [tricky],
    noteOrder: {},
    activeNoteId: "n-yaml",
  });
  const md = api.noteToMarkdown(tricky);
  const parsed = api.parseMarkdownToNote(md);
  assert.equal(parsed.title, tricky.title);
  assert.equal(parsed.slides, 'Deck "A" \\ B');
  assert.equal(parsed.subjectName, 'Math "I" \\ Adv');
  assert.equal(parsed.rows.length, 1);
  assert.equal(parsed.rows[0].eqNumber, '2."1"');
  assert.ok(parsed.rows[0].notes.includes("### Notes"), "Embedded ### Notes must survive round-trip");
  assert.ok(parsed.rows[0].notes.includes("Literal nested heading"));

  // Verify safeFilename blocks empty, traversal, and Windows reserved names
  for (const bad of ["", ".", "..", "CON", "NUL.txt", "a/b\\c", "PRN"]) {
    const out = api.safeFilename(bad);
    assert.ok(out && out !== "." && out !== "..", `Unsafe filename returned for ${JSON.stringify(bad)}: ${out}`);
    assert.equal(/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\.|$)/i.test(out), false, `Reserved Windows name leaked for ${JSON.stringify(bad)}: ${out}`);
    assert.equal(/[\\/]/.test(out), false, `Slash leaked for ${JSON.stringify(bad)}: ${out}`);
  }

  // Verify sanitizeStoreData drops null entries, repairs missing ids/rows, & strips __proto__ keys
  const rawStore = JSON.parse(
    '{"subjects":[{"id":"s1","name":"Valid"},null,{"name":"MissingId"}],"notes":[{"id":"n1","subjectId":"s1","title":"Ok","rows":[{"id":"r1","cue":"Q","notes":"A"}]},null,{"id":"n2","rows":"bad"}],"noteOrder":{"__proto__":["x"],"s1":["n1","ghost",123]},"activeNoteId":"missing"}'
  );
  const clean = api.sanitizeStoreData(rawStore);
  assert.equal(clean.subjects.length, 2);
  assert.equal(clean.subjects[0].id, "s1");
  assert.ok(typeof clean.subjects[1].id === "string" && clean.subjects[1].id.length > 0);
  assert.equal(clean.notes.length, 2);
  assert.equal(Array.isArray(clean.notes[1].rows), true);
  assert.equal(clean.notes[1].rows.length, 0);
  assert.deepEqual(JSON.parse(JSON.stringify(clean.noteOrder.s1)), ["n1", "ghost"]);
  assert.equal(Object.prototype.hasOwnProperty.call(clean.noteOrder, "__proto__"), false);
  assert.equal(clean.activeNoteId, "n1");
});

check("Audit regressions: CRLF fences, >181d streak, finite srs.due, Anki formula & # safety", () => {
  const v2 = api.LN_V2;
  const target = { id: "nt", subjectId: "s1", title: "Target", updatedAt: 1, summary: "", rows: [] };
  const notes = [
    target,
    {
      id: "ns",
      subjectId: "s1",
      title: "Source",
      updatedAt: 2,
      summary: "```js\r\n[[Target]]\r\n```\r\n$$\r\n[[Target]]\r\n$$\r\nReal [[Target]]",
      rows: [{ id: "r1", cue: "Q", notes: "```md\r\n[[Target]]\r\n```" }],
    },
  ];
  const bls = v2.computeBacklinks(notes, target);
  assert.equal(bls.length, 1, "Backlinks must skip CRLF fenced code and display math");
  assert.equal(bls[0].snippet.includes("Real Target"), true);

  // Build unbroken 195-day streak ending on 2026-12-25
  const baseDate = new Date(2026, 11, 25, 12, 0, 0);
  const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  let log = {};
  for (let i = 194; i >= 0; i--) {
    const dt = new Date(baseDate);
    dt.setDate(dt.getDate() - i);
    log = v2.recordActivity(log, isoOf(dt), "reviews", 1);
  }
  const streakStats = v2.computeStudyStats(
    [
      {
        id: "n1",
        subjectId: "s1",
        title: "S",
        rows: [
          { id: "r1", cue: "Q", notes: "A", srs: { due: null, ivl: 0, ef: 2.5, rep: 0 } },
          { id: "r2", cue: "Q2", notes: "A2", srs: { due: "", ivl: 0, ef: 2.5, rep: 0 } },
          { id: "r3", cue: "", notes: "NoCue", srs: { due: baseDate.getTime() - 1000, ivl: 1, ef: 2.5, rep: 1 } },
          { id: "r4", cue: "Due", notes: "Card", srs: { due: baseDate.getTime() - 1000, ivl: 1, ef: 2.5, rep: 1 } },
        ],
      },
    ],
    [{ id: "s1", name: "Math" }],
    log,
    baseDate.getTime(),
    0
  );
  assert.equal(streakStats.currentStreak, 195, "Contiguous streak beyond 180d must be preserved");
  assert.equal(streakStats.forecast7Days[0].count, 1, "Only finite due cards with cue & notes count as overdue");

  // Anki TSV safety checks
  const anki = v2.buildAnkiTsv(
    [
      {
        id: "na",
        subjectId: "s1",
        title: "Safety",
        rows: [
          {
            id: "ra1",
            cue: "#1 Newton",
            notes: "=SUM(A1)\n```graph\ny = sin(x)\n```\n[[Note]](extra)",
            starred: false,
            question: false,
          },
        ],
      },
    ],
    [{ id: "s1", name: "Physics" }],
    { scope: "all", flaggedOnly: false }
  );
  const dataLine = anki.tsv.split("\n")[3];
  const cols = dataLine.split("\t");
  assert.ok(cols[0].startsWith("&#35;1 Newton"), `Expected # encoded, got: ${cols[0]}`);
  assert.ok(cols[1].startsWith("&#61;SUM(A1)"), `Expected = encoded, got: ${cols[1]}`);
  assert.ok(cols[1].includes("[Plot]"), "```graph block must flatten to [Plot]");
  assert.ok(cols[1].includes("Note(extra)"), `Wiki-link before (extra) must stay intact, got: ${cols[1]}`);
});

check("Audit static guards: Rust backend security & CSS cascade", () => {
  const libRs = readUtf8("src-tauri/src/lib.rs");
  const css = readUtf8("styles.css");
  const html = readUtf8("index.html");

  for (const token of [
    "OnceLock",
    "symlink_metadata",
    "in_progress_saves",
    "windows_system_root",
    "is_allowed_image_ext",
    "MAX_IMAGE_BYTES",
    "is_windows_reserved_name",
  ]) {
    assert.ok(libRs.includes(token), `Missing Rust security guard: ${token}`);
  }
  const writeIdx = libRs.indexOf("for (_, target, content) in &validated_files");
  const delIdx = libRs.indexOf("for (norm_lower, target) in validated_deletes");
  assert.ok(writeIdx > 0 && delIdx > writeIdx, "save_store must write validated files before deleting obsolete paths");

  assert.ok(css.includes("[hidden] { display: none !important; }"), "Missing universal [hidden] guard");
  const splitIdx = css.indexOf(".split-layout.is-split");
  const printIdx = css.lastIndexOf("@media print");
  assert.ok(splitIdx > 0 && printIdx > splitIdx, "@media print must sit after .split-layout.is-split rules");
  assert.ok(html.includes('http-equiv="Content-Security-Policy"'), "index.html must include CSP meta tag");
});

check("v2 Wiki-link Key Term anchors ([[Note#Key Term]] & [[#Key Term]])", () => {
  const v2 = api.LN_V2;
  assert.deepEqual(
    JSON.parse(JSON.stringify(v2.parseWikiLinkTarget("Vectors#Dot Product"))),
    { subjectName: "", noteTitle: "Vectors", keyTerm: "Dot Product", isSubjectOnly: false }
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(v2.parseWikiLinkTarget("#Eigenvalue"))),
    { subjectName: "", noteTitle: "", keyTerm: "Eigenvalue", isSubjectOnly: false }
  );
  assert.equal(v2.formatKeyTermText("**Dot ==[yellow]Product==**\nSecond line"), "Dot Product");

  const notes = [
    {
      id: "n-vec",
      subjectId: "s1",
      title: "Vectors",
      updatedAt: 200,
      summary: "Jump locally to [[#Magnitude]] or [[Missing Term|none]].",
      rows: [
        { id: "r-dot", cue: "**Dot Product**", notes: "a . b" },
        { id: "r-mag", cue: "==Magnitude==", notes: "sqrt(x^2 + y^2)" },
      ],
    },
    {
      id: "n-cs",
      subjectId: "s1",
      title: "C# Basics",
      updatedAt: 150,
      summary: "Ref [[Vectors#Dot Product]] and [[Vectors#Dot Product|Dot]] and [[Vectors#NoSuchTerm]] and [[#Local]]",
      rows: [{ id: "r-linq", cue: "LINQ", notes: "Query syntax" }],
    },
    {
      id: "n-ref",
      subjectId: "s1",
      title: "Ref Note",
      updatedAt: 100,
      summary: "See [[C# Basics]] and [[C# Basics#LINQ]]",
      rows: [],
    },
  ];

  // Cross-note anchor matches formatted cue
  const rCross = v2.resolveWikiLink(notes, "Vectors#Dot Product", { currentNote: notes[1], preferredSubjectId: "s1" });
  assert.equal(rCross.note.id, "n-vec");
  assert.equal(rCross.row.id, "r-dot");
  assert.equal(rCross.isSameNote, false);

  // Same-note anchor matches inside currentNote
  const rLocal = v2.resolveWikiLink(notes, "#Magnitude", { currentNote: notes[0], preferredSubjectId: "s1" });
  assert.equal(rLocal.note.id, "n-vec");
  assert.equal(rLocal.row.id, "r-mag");
  assert.equal(rLocal.isSameNote, true);

  // Note title with literal '#' and note title with '#' plus anchor
  const rCSharp = v2.resolveWikiLink(notes, "C# Basics", { currentNote: notes[2], preferredSubjectId: "s1" });
  assert.equal(rCSharp.note.id, "n-cs");
  assert.equal(rCSharp.row, null);

  const rCSharpLinq = v2.resolveWikiLink(notes, "C# Basics#LINQ", { currentNote: notes[2], preferredSubjectId: "s1" });
  assert.equal(rCSharpLinq.note.id, "n-cs");
  assert.equal(rCSharpLinq.row.id, "r-linq");

  // Missing Key Term keeps note match with row: null
  const rMiss = v2.resolveWikiLink(notes, "Vectors#NoSuchTerm", { currentNote: notes[1], preferredSubjectId: "s1" });
  assert.equal(rMiss.note.id, "n-vec");
  assert.equal(rMiss.row, null);

  // Backlinks & Vault Graph: cross-note anchors count, same-note anchors do not
  const blVec = v2.computeBacklinks(notes, notes[0]);
  assert.equal(blVec.length, 1);
  assert.equal(blVec[0].note.id, "n-cs");

  const graph = v2.buildVaultGraph(notes, [{ id: "s1", name: "CS" }], "s1");
  assert.equal(graph.edges.length, 2, "Expected n-cs -> n-vec and n-ref -> n-cs (no self loops)");

  // Rename rewrites note#Key Term while leaving same-note #Key Term untouched
  const ren = v2.rewriteWikiLinksForRename(notes, "Vectors", "Vector Spaces", 500);
  assert.equal(ren.replacements, 3);
  assert.ok(notes[1].summary.includes("[[Vector Spaces#Dot Product]]"));
  assert.ok(notes[1].summary.includes("[[Vector Spaces#Dot Product|Dot]]"));
  assert.ok(notes[1].summary.includes("[[#Local]]"));
  assert.ok(notes[0].summary.includes("[[#Magnitude]]"));

  // Anki TSV flattening
  const anki = v2.buildAnkiTsv(
    [
      {
        id: "n-a",
        subjectId: "s1",
        title: "A",
        rows: [
          {
            id: "r1",
            cue: "Q",
            notes: "Cross [[Vector Spaces#Dot Product]], alias [[Vector Spaces#Dot Product|Dot]], local [[#Magnitude]]",
          },
        ],
      },
    ],
    [{ id: "s1", name: "Math" }],
    { scope: "all", flaggedOnly: false }
  );
  const backCol = anki.tsv.split("\n")[3].split("\t")[1];
  assert.ok(backCol.includes("Vector Spaces \u203A Dot Product"), `Expected cross anchor arrow in: ${backCol}`);
  assert.ok(backCol.includes("alias Dot"), `Expected alias flattened in: ${backCol}`);
  assert.ok(backCol.includes("local Magnitude"), `Expected local anchor flattened in: ${backCol}`);

  // Snippet flattening
  assert.equal(api.stripMdForSnippet("See [[Note#Key Term]] and [[#Local]]"), "See Note Key Term and Local");
});

check("v2 3-level Wiki-Links (Subject / Note # Key Term, Subject-only, 4-way rewrites, pure-link filter)", () => {
  const v2 = api.LN_V2;

  // Unicode-safe pure-link cue filter
  assert.equal(v2.formatKeyTermText("[[Cấu trúc dữ liệu/New Note]]"), "");
  assert.equal(v2.formatKeyTermText("★ [[New Note]]"), "");
  assert.equal(v2.formatKeyTermText("!! [[A/B#c]]"), "");
  assert.equal(v2.formatKeyTermText("Ý [[New Note]]"), "Ý New Note");
  assert.equal(v2.formatKeyTermText("Độ phức tạp [[CTDL/Big-O]]"), "Độ phức tạp Big-O");
  assert.equal(v2.formatKeyTermText("Intro to [[Math/]]"), "Intro to Math");

  const subjects = [
    { id: "s-a", name: "A" },
    { id: "s-ctdl", name: "Cấu trúc dữ liệu" },
    { id: "s-ui", name: "UI/UX" },
    { id: "s-ab", name: "A/B" },
    { id: "s-cs", name: "CS" },
  ];
  const notes = [
    {
      id: "n-a-new",
      subjectId: "s-a",
      title: "New Note",
      updatedAt: 500,
      summary: "Cross link [[Cấu trúc dữ liệu/New Note#aaa]] and [[Cấu trúc dữ liệu/New Note]] and [[Cấu trúc dữ liệu/]] and legacy [[New Note]].",
      rows: [
        { id: "r-linkonly", cue: "[[Cấu trúc dữ liệu/New Note]]", notes: "pure link row" },
        { id: "r-a1", cue: "Alpha", notes: "Body" },
      ],
    },
    {
      id: "n-ctdl-new",
      subjectId: "s-ctdl",
      title: "New Note",
      updatedAt: 200,
      summary: "Local [[#aaa]] and [[A/New Note|Note in A]].",
      rows: [
        { id: "r-aaa", cue: "aaa", notes: "Complexity details" },
        { id: "r-tcp", cue: "TCP/IP", notes: "Slash inside cue" },
      ],
    },
    {
      id: "n-a-bc",
      subjectId: "s-a",
      title: "B/C",
      updatedAt: 100,
      summary: "Shadow test note.",
      rows: [],
    },
    {
      id: "n-ui-wire",
      subjectId: "s-ui",
      title: "Wireframes",
      updatedAt: 90,
      summary: "See [[UI/UX/Wireframes#Grid]] and [[CS/C# Basics#Feature #1]] and [[TCP/IP]].",
      rows: [{ id: "r-grid", cue: "Grid", notes: "12 cols" }],
    },
    {
      id: "n-cs-sharp",
      subjectId: "s-cs",
      title: "C# Basics",
      updatedAt: 80,
      summary: "",
      rows: [{ id: "r-f1", cue: "Feature #1", notes: "LINQ" }],
    },
    {
      id: "n-tcp",
      subjectId: "s-cs",
      title: "TCP/IP",
      updatedAt: 70,
      summary: "",
      rows: [],
    },
  ];

  // Disambiguate identically named notes across subjects
  const cross = v2.resolveWikiLink(notes, subjects, "Cấu trúc dữ liệu/New Note#aaa", {
    currentNote: notes[0],
    preferredSubjectId: "s-a",
  });
  assert.equal(cross.kind, "term");
  assert.equal(cross.subject.id, "s-ctdl");
  assert.equal(cross.note.id, "n-ctdl-new");
  assert.equal(cross.row.id, "r-aaa");
  assert.equal(cross.isExplicitSubject, true);

  // Pure-link cue row must NOT match resolveKeyTermRow
  assert.equal(v2.resolveKeyTermRow(notes[0], "[[Cấu trúc dữ liệu/New Note]]"), null);
  assert.equal(v2.resolveKeyTermRow(notes[0], "Cấu trúc dữ liệu/New Note"), null);

  // Subject-only link
  const subOnly = v2.resolveWikiLink(notes, subjects, "Cấu trúc dữ liệu/", {
    currentNote: notes[0],
    preferredSubjectId: "s-a",
  });
  assert.equal(subOnly.kind, "subject");
  assert.equal(subOnly.subject.id, "s-ctdl");
  assert.equal(subOnly.note, null);

  // Non-shadowing prefix: A/B exists, A/B/C still finds A / B/C
  const nonShadow = v2.resolveWikiLink(notes, subjects, "A/B/C", { currentNote: notes[0] });
  assert.equal(nonShadow.subject.id, "s-a");
  assert.equal(nonShadow.note.id, "n-a-bc");

  // Literal '/' in subject name, '#' in note & key term, '/' in key term, legacy TCP/IP
  const uiRes = v2.resolveWikiLink(notes, subjects, "UI/UX/Wireframes#Grid", { currentNote: notes[0] });
  assert.equal(uiRes.subject.id, "s-ui");
  assert.equal(uiRes.note.id, "n-ui-wire");
  assert.equal(uiRes.row.id, "r-grid");

  const csRes = v2.resolveWikiLink(notes, subjects, "CS/C# Basics#Feature #1", { currentNote: notes[0] });
  assert.equal(csRes.note.id, "n-cs-sharp");
  assert.equal(csRes.row.id, "r-f1");

  const slashCue = v2.resolveWikiLink(notes, subjects, "#TCP/IP", { currentNote: notes[1] });
  assert.equal(slashCue.isSameNote, true);
  assert.equal(slashCue.row.id, "r-tcp");

  const legacyTcp = v2.resolveWikiLink(notes, subjects, "TCP/IP", { currentNote: notes[3] });
  assert.equal(legacyTcp.note.id, "n-tcp");
  assert.equal(legacyTcp.isExplicitSubject, false);

  // Degenerate slash inputs
  for (const bad of ["/", "/New Note", "A/#Alpha"]) {
    const r = v2.resolveWikiLink(notes, subjects, bad, { currentNote: notes[0] });
    assert.notEqual(r.kind, "subject", `Degenerate ${bad} must not resolve as subject-only`);
    assert.equal(r.isSameNote, false, `Degenerate ${bad} must not resolve as same-note`);
  }

  // Strict Backlinks: n-ctdl-new gets backlink from n-a-new; n-a-new does NOT get self/false backlink from [[Cấu trúc dữ liệu/]]
  const blCtdl = v2.computeBacklinks(notes, notes[1], subjects);
  assert.deepEqual(JSON.parse(JSON.stringify(blCtdl.map((b) => b.note.id))), ["n-a-new"]);
  const blA = v2.computeBacklinks(notes, notes[0], subjects);
  assert.deepEqual(JSON.parse(JSON.stringify(blA.map((b) => b.note.id))), ["n-ctdl-new"]);

  // Vault Graph resolves against FULL notes+subjects (subject-only creates 0 edges)
  const gAll = v2.buildVaultGraph(notes, subjects, null);
  assert.ok(gAll.edges.some((e) => (e.source === "n-a-new" && e.target === "n-ctdl-new") || (e.source === "n-ctdl-new" && e.target === "n-a-new")));
  const gCtdl = v2.buildVaultGraph(notes, subjects, "s-ctdl");
  assert.equal(gCtdl.nodes.length, 1);
  assert.equal(gCtdl.edges.length, 0);

  // 1) Subject rename rewrite (nowMs: null preserves updatedAt!)
  const prevUpd = notes[0].updatedAt;
  const sr = v2.rewriteWikiLinksForSubjectRename(notes, subjects, "s-ctdl", "CTDL", { nowMs: null });
  subjects[1].name = "CTDL";
  assert.equal(sr.replacements, 4); // summary(3) + pure-link cue(1)
  assert.equal(notes[0].updatedAt, prevUpd, "Passive auto-sync must not bump updatedAt");
  assert.ok(notes[0].summary.includes("[[CTDL/New Note#aaa]]"));
  assert.ok(notes[0].summary.includes("[[CTDL/]]"));

  // 2) Scoped Note rename: rename CTDL/New Note -> CTDL/Trees without touching A/New Note
  const nr = v2.rewriteWikiLinksForRename(notes, "New Note", "Trees", 9999, {
    subjects,
    noteId: "n-ctdl-new",
    updatedAtBeforeEdit: 200,
    bumpUpdatedAt: false,
  });
  notes[1].title = "Trees";
  assert.equal(nr.replacements, 3); // #aaa + bare + cue
  assert.ok(notes[0].summary.includes("[[CTDL/Trees#aaa]]"));
  assert.ok(notes[1].summary.includes("[[A/New Note|Note in A]]"), "Must NOT touch same-named note in subject A");

  // 3) Key Term rename: aaa -> Binary Tree (updates both local [[#aaa]] and cross-note [[CTDL/Trees#aaa]])
  const kr = v2.rewriteWikiLinksForKeyTermRename(notes, subjects, "n-ctdl-new", "r-aaa", "aaa", "Binary Tree", { nowMs: null });
  notes[1].rows[0].cue = "Binary Tree";
  assert.equal(kr.replacements, 2);
  assert.ok(notes[0].summary.includes("[[CTDL/Trees#Binary Tree]]"));
  assert.ok(notes[1].summary.includes("[[#Binary Tree]]"));

  // 4) Note move: move A / New Note -> CS / New Note (updates [[A/New Note|Note in A]] AND legacy [[New Note]])
  const mv = v2.rewriteWikiLinksForNoteMove(notes, subjects, "n-a-new", "s-cs", { nowMs: null });
  notes[0].subjectId = "s-cs";
  assert.equal(mv.replacements, 2);
  assert.ok(notes[1].summary.includes("[[CS/New Note|Note in A]]"));
  assert.ok(notes[0].summary.includes("[[CS/New Note]]"));

  // formatWikiLinkPlainText removes trailing '/' on subject-only links
  assert.equal(v2.formatWikiLinkPlainText("CTDL/", ""), "CTDL");
  assert.equal(api.stripMdForSnippet("Open [[CTDL/]] and [[CTDL/Trees#Binary Tree]]"), "Open CTDL and Trees Binary Tree");
  const anki = v2.buildAnkiTsv(
    [{ id: "nk", subjectId: "s-cs", title: "K", rows: [{ id: "rk", cue: "Q", notes: "See [[CTDL/]] and [[CTDL/Trees#Binary Tree]]" }] }],
    subjects,
    { scope: "all", flaggedOnly: false }
  );
  const back = anki.tsv.split("\n")[3].split("\t")[1];
  assert.ok(back.includes("See CTDL and Trees \u203A Binary Tree"), `Unexpected Anki output: ${back}`);
});

// ---------- Check 7: Clean data/ in Git ----------
check("data/ tracks only data/.gitkeep in git", () => {
  const out = execFileSync("git", ["ls-files", "data/"], { cwd: root, encoding: "utf8" }).trim();
  const files = out ? out.split(/\r?\n/).filter(Boolean) : [];
  assert.deepEqual(files, ["data/.gitkeep"], `Unexpected tracked files in data/: ${files.join(", ")}`);
});

console.log(`\nSummary: ${passed} passed, ${process.exitCode ? "with failures" : "0 failed"}`);
