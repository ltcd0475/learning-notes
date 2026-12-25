(function () {
  "use strict";

  const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const ACTIVITY_KINDS = new Set(["reviews", "edits", "pomodoros"]);
  const MAX_ACTIVITY_DAYS = 180;
  const GOLDEN_ANGLE = 2.399963229728653;

  function stripSentinels(text) {
    return String(text || "").replace(/[\u0000-\u0002]/g, "");
  }

  function maskProtectedSpans(text) {
    const src = stripSentinels(text);
    const spans = [];
    const stash = (match) => {
      const idx = spans.length;
      spans.push(match);
      return `\u0002P${idx}\u0002`;
    };

    let masked = src;
    // Fenced code blocks: ``` or ~~~ (including CRLF and unclosed trailing fence)
    masked = masked.replace(/(^|\r?\n)[ \t]*(```|~~~)[^\r\n]*\r?\n[\s\S]*?(?:\r?\n[ \t]*\2[ \t]*(?=\r?\n|$)|$)/g, (m, lead) => {
      return lead + stash(m.slice(lead.length));
    });
    // Display math $$...$$
    masked = masked.replace(/\$\$[\s\S]*?\$\$/g, stash);
    // Inline code `...`
    masked = masked.replace(/`[^`\n]+`/g, stash);
    // Inline math $...$
    masked = masked.replace(/(?<!\\)\$(?!\s)(?:\\.|[^$\\])+?(?<!\s)\$/g, stash);

    return {
      masked,
      restore(s) {
        return String(s || "").replace(/\u0002P(\d+)\u0002/g, (_, idx) => spans[Number(idx)] ?? "");
      },
    };
  }

  function normalizeTitleKey(title) {
    return String(title || "").trim().replace(/\s+/g, " ").toLowerCase();
  }

  function parseWikiLinkTarget(rawTarget) {
    const s = String(rawTarget || "").trim();
    if (!s || s === "/") return { subjectName: "", noteTitle: "", keyTerm: "", isSubjectOnly: false };
    // Split '#' before '/' so anchors like [[#TCP/IP]] stay intact
    if (s.startsWith("#")) {
      return { subjectName: "", noteTitle: "", keyTerm: s.slice(1).trim(), isSubjectOnly: false };
    }
    if (s.endsWith("/") && !s.includes("#")) {
      const sub = s.slice(0, -1).trim();
      if (!sub) return { subjectName: "", noteTitle: "", keyTerm: "", isSubjectOnly: false };
      return { subjectName: sub, noteTitle: "", keyTerm: "", isSubjectOnly: true };
    }
    const hashIdx = s.indexOf("#");
    let left = hashIdx >= 0 ? s.slice(0, hashIdx).trim() : s;
    const keyTerm = hashIdx >= 0 ? s.slice(hashIdx + 1).trim() : "";
    let subjectName = "";
    let noteTitle = left;
    if (left.startsWith("/")) {
      noteTitle = left.slice(1).trim();
    } else if (left.includes("/")) {
      const slashIdx = left.indexOf("/");
      subjectName = left.slice(0, slashIdx).trim();
      noteTitle = left.slice(slashIdx + 1).trim();
    }
    return { subjectName, noteTitle, keyTerm, isSubjectOnly: false };
  }

  function formatWikiLinkPlainText(target, alias = "", sep = " \u203A ") {
    const a = String(alias || "").trim();
    if (a) return a;
    const p = parseWikiLinkTarget(target);
    if (p.isSubjectOnly) return p.subjectName;
    if (!p.noteTitle && p.keyTerm) return p.keyTerm;
    if (p.noteTitle && p.keyTerm) return `${p.noteTitle}${sep}${p.keyTerm}`;
    if (p.noteTitle) return p.noteTitle;
    return String(target || "").trim();
  }

  function resolveSubjectByName(subjects, name) {
    const key = normalizeTitleKey(name);
    if (!key || !Array.isArray(subjects)) return null;
    return subjects.find((s) => s && normalizeTitleKey(s.name) === key) || null;
  }

  function formatKeyTermText(cue) {
    const lines = String(cue || "").split(/\r?\n/);
    let line = "";
    for (const l of lines) {
      if (l.trim()) {
        line = l.trim();
        break;
      }
    }
    if (!line) return "";
    // Exclude pure-link cue cells while staying Unicode-safe for Vietnamese letters
    const wikiRe = /\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]/g;
    if (wikiRe.test(line)) {
      const remainder = line
        .replace(/\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]/g, " ")
        .replace(/(?:!!|\?\?|\u2605)/g, " ");
      if (!/[\p{L}\p{N}]/u.test(remainder)) return "";
    }
    line = line.replace(/\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]/g, (_, target, alias) => {
      const a = String(alias || "").trim();
      if (a) return a;
      const parsed = parseWikiLinkTarget(target);
      return parsed.keyTerm || parsed.noteTitle || parsed.subjectName || "";
    });
    line = line.replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1");
    line = line.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
    line = line.replace(/==(?:\[(?:yellow|green|blue|pink|purple|red|orange)\])?([\s\S]*?)==/gi, "$1");
    line = line.replace(/^#+\s*/, "");
    line = line.replace(/(\*\*|__|[*`~])/g, "");
    line = line.replace(/[\[\]|#\r\n]+/g, " ");
    return line.replace(/\s+/g, " ").trim();
  }

  function resolveKeyTermRow(note, keyTermQuery) {
    if (!note || !Array.isArray(note.rows)) return null;
    const qClean = normalizeTitleKey(formatKeyTermText(keyTermQuery));
    const qRaw = normalizeTitleKey(keyTermQuery);
    if (!qClean && !qRaw) return null;
    for (const r of note.rows) {
      if (!r) continue;
      const cClean = normalizeTitleKey(formatKeyTermText(r.cue));
      if (!cClean) continue;
      const cRaw = normalizeTitleKey(r.cue);
      if ((qClean && cClean === qClean) || (qRaw && cRaw === qRaw)) {
        return r;
      }
    }
    return null;
  }

  function extractWikiLinks(text) {
    const { masked } = maskProtectedSpans(text);
    const out = [];
    const re = /\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]/g;
    let m;
    while ((m = re.exec(masked)) !== null) {
      const target = String(m[1] || "").trim();
      if (!target) continue;
      const alias = String(m[2] || "").trim();
      const { subjectName, noteTitle, keyTerm, isSubjectOnly } = parseWikiLinkTarget(target);
      out.push({ raw: m[0], target, alias, subjectName, noteTitle, keyTerm, isSubjectOnly, index: m.index });
    }
    return out;
  }

  function compareNotesDeterministic(a, b) {
    const dt = (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0);
    if (dt !== 0) return dt;
    return String(a.id || "").localeCompare(String(b.id || ""));
  }

  function resolveNoteByLinkTarget(notes, targetTitle, preferredSubjectId = null) {
    const key = normalizeTitleKey(targetTitle);
    if (!key || !Array.isArray(notes)) return null;
    const matches = notes.filter((n) => n && normalizeTitleKey(n.title) === key);
    if (matches.length === 0) return null;
    if (preferredSubjectId) {
      const sameSub = matches.filter((n) => n.subjectId === preferredSubjectId);
      if (sameSub.length > 0) {
        sameSub.sort(compareNotesDeterministic);
        return sameSub[0];
      }
    }
    matches.sort(compareNotesDeterministic);
    return matches[0];
  }

  function resolveNoteAndRowInPool(pool, pathAndAnchor, preferredSubjectId = null) {
    const str = String(pathAndAnchor || "").trim();
    if (!str) return { note: null, row: null, noteTitle: "", keyTerm: "" };
    // Exact full title match first (handles literal '#' and '/' in note titles like 'C# Basics' or 'TCP/IP')
    const exactFull = resolveNoteByLinkTarget(pool, str, preferredSubjectId);
    if (exactFull) {
      return { note: exactFull, row: null, noteTitle: exactFull.title || str, keyTerm: "" };
    }
    if (str.includes("#")) {
      // Match longest existing note title prefix before '#' (handles 'C# Basics#Feature #1')
      const hashPositions = [];
      for (let i = 0; i < str.length; i++) {
        if (str[i] === "#") hashPositions.push(i);
      }
      for (let k = hashPositions.length - 1; k >= 0; k--) {
        const pos = hashPositions[k];
        const prefix = str.slice(0, pos).trim();
        const suffix = str.slice(pos + 1).trim();
        if (!prefix) continue;
        const found = resolveNoteByLinkTarget(pool, prefix, preferredSubjectId);
        if (found) {
          const row = suffix ? resolveKeyTermRow(found, suffix) : null;
          return { note: found, row, noteTitle: found.title || prefix, keyTerm: suffix };
        }
      }
      // Missing note fallback: split at first '#'
      const firstHash = hashPositions[0];
      return {
        note: null,
        row: null,
        noteTitle: str.slice(0, firstHash).trim(),
        keyTerm: str.slice(firstHash + 1).trim(),
      };
    }
    return { note: null, row: null, noteTitle: str, keyTerm: "" };
  }

  function resolveWikiLink(notes, subjectsArg, rawTargetArg, optionsArg) {
    // Backwards-compatible 3-arg signature: resolveWikiLink(notes, rawTarget, options)
    let subjects = subjectsArg;
    let rawTarget = rawTargetArg;
    let options = optionsArg;
    if (typeof subjectsArg === "string") {
      subjects = [];
      rawTarget = subjectsArg;
      options = rawTargetArg || {};
    }
    const safeNotes = Array.isArray(notes) ? notes : [];
    const safeSubjects = Array.isArray(subjects) ? subjects.filter(Boolean) : [];
    const { currentNote = null, preferredSubjectId = null } = options || {};
    const raw = String(rawTarget || "").trim();
    const emptyRes = {
      kind: "empty",
      subject: null,
      note: null,
      row: null,
      subjectName: "",
      noteTitle: "",
      keyTerm: "",
      isSameNote: false,
      isExplicitSubject: false,
    };
    if (!raw || raw === "/") return emptyRes;

    // 1. Same-note Key Term anchor (split '#' before '/')
    if (raw.startsWith("#")) {
      const keyTerm = raw.slice(1).trim();
      if (!keyTerm) return emptyRes;
      const curSub = currentNote ? safeSubjects.find((s) => s.id === currentNote.subjectId) || null : null;
      const row = currentNote ? resolveKeyTermRow(currentNote, keyTerm) : null;
      return {
        kind: "term",
        subject: curSub,
        note: currentNote || null,
        row,
        subjectName: "",
        noteTitle: "",
        keyTerm,
        isSameNote: true,
        isExplicitSubject: false,
      };
    }

    // 2. Subject-only link [[Subject/]]
    if (raw.endsWith("/") && !raw.includes("#")) {
      const subName = raw.slice(0, -1).trim();
      if (!subName) return emptyRes;
      const sub = resolveSubjectByName(safeSubjects, subName);
      return {
        kind: "subject",
        subject: sub,
        note: null,
        row: null,
        subjectName: sub ? sub.name : subName,
        noteTitle: "",
        keyTerm: "",
        isSameNote: false,
        isExplicitSubject: true,
      };
    }

    // 3. Known-subject prefix matches (longest-first, trying all matching prefixes so A/B never shadows A / B/C)
    const slashMatches = [];
    for (let i = 0; i < raw.length; i++) {
      if (raw[i] !== "/") continue;
      const prefix = raw.slice(0, i).trim();
      if (!prefix) continue;
      const sub = resolveSubjectByName(safeSubjects, prefix);
      if (sub) {
        slashMatches.push({ sub, rest: raw.slice(i + 1).trim(), slashIdx: i });
      }
    }
    slashMatches.sort((a, b) => b.slashIdx - a.slashIdx);

    let firstKnownFallback = null;
    for (const cand of slashMatches) {
      if (!cand.rest || cand.rest.startsWith("#")) continue;
      const subPool = safeNotes.filter((n) => n && n.subjectId === cand.sub.id);
      const hit = resolveNoteAndRowInPool(subPool, cand.rest, cand.sub.id);
      if (!firstKnownFallback) firstKnownFallback = { sub: cand.sub, hit };
      if (hit.note) {
        return {
          kind: hit.keyTerm ? "term" : "note",
          subject: cand.sub,
          note: hit.note,
          row: hit.row,
          subjectName: cand.sub.name,
          noteTitle: hit.noteTitle,
          keyTerm: hit.keyTerm,
          isSameNote: false,
          isExplicitSubject: true,
        };
      }
    }
    if (firstKnownFallback) {
      const { sub, hit } = firstKnownFallback;
      return {
        kind: hit.keyTerm ? "term" : "note",
        subject: sub,
        note: null,
        row: null,
        subjectName: sub.name,
        noteTitle: hit.noteTitle,
        keyTerm: hit.keyTerm,
        isSameNote: false,
        isExplicitSubject: true,
      };
    }

    // 4. Before treating unknown 'X/Y' as a missing subject, try resolving as full note title (e.g. legacy [[TCP/IP]])
    const legacyHit = resolveNoteAndRowInPool(safeNotes, raw, preferredSubjectId);
    if (legacyHit.note) {
      const sub = safeSubjects.find((s) => s.id === legacyHit.note.subjectId) || null;
      return {
        kind: legacyHit.keyTerm ? "term" : "note",
        subject: sub,
        note: legacyHit.note,
        row: legacyHit.row,
        subjectName: sub ? sub.name : "",
        noteTitle: legacyHit.noteTitle,
        keyTerm: legacyHit.keyTerm,
        isSameNote: false,
        isExplicitSubject: false,
      };
    }

    // 5. Missing target fallback
    const p = parseWikiLinkTarget(raw);
    if (!p.subjectName && !p.noteTitle && !p.keyTerm) return emptyRes;
    return {
      kind: p.isSubjectOnly ? "subject" : (p.keyTerm ? "term" : "note"),
      subject: null,
      note: null,
      row: null,
      subjectName: p.subjectName,
      noteTitle: p.noteTitle,
      keyTerm: p.keyTerm,
      isSameNote: false,
      isExplicitSubject: Boolean(p.subjectName),
    };
  }

  function rewriteWikiLinks(notes, subjects, transformFn, options = {}) {
    if (!Array.isArray(notes) || typeof transformFn !== "function") {
      return { changedNoteIds: [], replacements: 0 };
    }
    const preNotes = Array.isArray(options.preNotes) ? options.preNotes : notes;
    const preSubjects = Array.isArray(options.preSubjects) ? options.preSubjects : (Array.isArray(subjects) ? subjects : []);
    const bumpNowMs = typeof options.nowMs === "number" && Number.isFinite(options.nowMs) ? options.nowMs : null;
    const preNoteById = new Map(preNotes.filter(Boolean).map((n) => [n.id, n]));

    const changedSet = new Set();
    let replacements = 0;

    const rewriteField = (text, sourceNote, field, row) => {
      if (typeof text !== "string" || !text.includes("[[")) return { text, count: 0 };
      const preSource = preNoteById.get(sourceNote.id) || sourceNote;
      const { masked, restore } = maskProtectedSpans(text);
      let count = 0;
      const updated = masked.replace(/\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]/g, (full, rawTarget, rawAlias) => {
        const targetStr = String(rawTarget || "").trim();
        if (!targetStr) return full;
        const alias = String(rawAlias || "").trim();
        const parsed = parseWikiLinkTarget(targetStr);
        const resolved = resolveWikiLink(preNotes, preSubjects, targetStr, {
          currentNote: preSource,
          preferredSubjectId: preSource.subjectId,
        });
        const nextTarget = transformFn({
          rawTarget: targetStr,
          alias,
          parsed,
          resolved,
          sourceNote,
          field,
          row,
        });
        if (typeof nextTarget !== "string" || !nextTarget || nextTarget === targetStr) return full;
        count += 1;
        return alias ? `[[${nextTarget}|${alias}]]` : `[[${nextTarget}]]`;
      });
      return { text: count > 0 ? restore(updated) : text, count };
    };

    for (const note of notes) {
      if (!note) continue;
      let noteChanged = false;
      const sumRes = rewriteField(note.summary, note, "summary", null);
      if (sumRes.count > 0) {
        note.summary = sumRes.text;
        replacements += sumRes.count;
        noteChanged = true;
      }
      if (Array.isArray(note.rows)) {
        for (const row of note.rows) {
          if (!row) continue;
          const cueRes = rewriteField(row.cue, note, "cue", row);
          if (cueRes.count > 0) {
            row.cue = cueRes.text;
            replacements += cueRes.count;
            noteChanged = true;
          }
          const notesRes = rewriteField(row.notes, note, "notes", row);
          if (notesRes.count > 0) {
            row.notes = notesRes.text;
            replacements += notesRes.count;
            noteChanged = true;
          }
        }
      }
      if (noteChanged) {
        if (bumpNowMs !== null) note.updatedAt = bumpNowMs;
        changedSet.add(note.id);
      }
    }

    return { changedNoteIds: Array.from(changedSet), replacements };
  }

  function rewriteWikiLinksForSubjectRename(notes, subjects, subjectId, newSubjectName, options = {}) {
    const newClean = String(newSubjectName || "").trim();
    if (
      !subjectId ||
      !newClean ||
      /[\[\]|\r\n]/.test(newClean) ||
      newClean.startsWith("/") ||
      newClean.endsWith("/")
    ) {
      return { changedNoteIds: [], replacements: 0 };
    }
    const safeSubjects = Array.isArray(subjects) ? subjects : [];
    const targetSub = safeSubjects.find((s) => s && s.id === subjectId);
    if (!targetSub) return { changedNoteIds: [], replacements: 0 };
    if (normalizeTitleKey(targetSub.name) === normalizeTitleKey(newClean)) {
      return { changedNoteIds: [], replacements: 0 };
    }
    return rewriteWikiLinks(
      notes,
      safeSubjects,
      ({ resolved }) => {
        if (!resolved.isExplicitSubject || !resolved.subject || resolved.subject.id !== subjectId) return null;
        if (resolved.kind === "subject") return `${newClean}/`;
        if (!resolved.noteTitle) return null;
        return `${newClean}/${resolved.noteTitle}${resolved.keyTerm ? `#${resolved.keyTerm}` : ""}`;
      },
      options
    );
  }

  function rewriteWikiLinksForNoteMove(notes, subjects, noteId, targetSubjectId, options = {}) {
    const preNotes = Array.isArray(options.preNotes) ? options.preNotes : (Array.isArray(notes) ? notes : []);
    const preSubjects = Array.isArray(options.preSubjects) ? options.preSubjects : (Array.isArray(subjects) ? subjects : []);
    const movedNote = preNotes.find((n) => n && n.id === noteId);
    const targetSub = preSubjects.find((s) => s && s.id === targetSubjectId);
    if (!movedNote || !targetSub || movedNote.subjectId === targetSubjectId) {
      return { changedNoteIds: [], replacements: 0 };
    }
    const titleKey = normalizeTitleKey(movedNote.title);
    if (!titleKey) return { changedNoteIds: [], replacements: 0 };
    const srcDupCount = preNotes.filter((n) => n && n.subjectId === movedNote.subjectId && normalizeTitleKey(n.title) === titleKey).length;
    const dstCollision = preNotes.some((n) => n && n.id !== noteId && n.subjectId === targetSubjectId && normalizeTitleKey(n.title) === titleKey);
    if (srcDupCount > 1 || dstCollision) {
      return { changedNoteIds: [], replacements: 0 };
    }
    return rewriteWikiLinks(
      notes,
      subjects,
      ({ resolved }) => {
        if (resolved.kind === "subject" || resolved.isSameNote || !resolved.note || resolved.note.id !== noteId) {
          return null;
        }
        return `${targetSub.name}/${movedNote.title}${resolved.keyTerm ? `#${resolved.keyTerm}` : ""}`;
      },
      options
    );
  }

  function rewriteWikiLinksForRename(notes, oldTitle, newTitle, nowMs = Date.now(), options = {}) {
    const oldClean = String(oldTitle || "").trim();
    const newClean = String(newTitle || "").trim();
    const oldKey = normalizeTitleKey(oldClean);
    const newKey = normalizeTitleKey(newClean);
    if (!oldKey || !newKey || oldKey === newKey || /[\]|\r\n]/.test(newClean) || !Array.isArray(notes)) {
      return { changedNoteIds: [], replacements: 0 };
    }

    // Scoped 3-level mode when noteId + subjects are provided
    if (options && options.noteId && Array.isArray(options.subjects)) {
      const targetNote = notes.find((n) => n && n.id === options.noteId);
      if (!targetNote) return { changedNoteIds: [], replacements: 0 };
      const hasSameSubCollision = notes.some((n) => {
        if (!n || n.id === targetNote.id || n.subjectId !== targetNote.subjectId) return false;
        const k = normalizeTitleKey(n.title);
        return k === oldKey || k === newKey;
      });
      if (hasSameSubCollision) return { changedNoteIds: [], replacements: 0 };
      const preNotes = notes.map((n) =>
        n && n.id === targetNote.id
          ? {
              ...n,
              title: oldClean,
              updatedAt:
                typeof options.updatedAtBeforeEdit === "number" && Number.isFinite(options.updatedAtBeforeEdit)
                  ? options.updatedAtBeforeEdit
                  : n.updatedAt,
            }
          : n
      );
      return rewriteWikiLinks(
        notes,
        options.subjects,
        ({ resolved }) => {
          if (resolved.kind === "subject" || resolved.isSameNote || !resolved.note || resolved.note.id !== options.noteId) {
            return null;
          }
          const prefix = resolved.isExplicitSubject && resolved.subjectName ? `${resolved.subjectName}/` : "";
          return `${prefix}${newClean}${resolved.keyTerm ? `#${resolved.keyTerm}` : ""}`;
        },
        {
          preNotes,
          preSubjects: options.subjects,
          nowMs: options.bumpUpdatedAt ? nowMs : null,
        }
      );
    }

    // Legacy 4-arg compatibility
    return rewriteWikiLinks(
      notes,
      Array.isArray(options?.subjects) ? options.subjects : [],
      ({ rawTarget, parsed }) => {
        if (!parsed.noteTitle) return null;
        if (normalizeTitleKey(rawTarget) === oldKey) return newClean;
        if (parsed.keyTerm && normalizeTitleKey(parsed.noteTitle) === oldKey) {
          return `${newClean}#${parsed.keyTerm}`;
        }
        if (rawTarget.indexOf("#") !== rawTarget.lastIndexOf("#")) {
          const lastHash = rawTarget.lastIndexOf("#");
          const prefix = rawTarget.slice(0, lastHash).trim();
          const suffix = rawTarget.slice(lastHash + 1).trim();
          if (prefix && normalizeTitleKey(prefix) === oldKey) {
            return suffix ? `${newClean}#${suffix}` : newClean;
          }
        }
        return null;
      },
      { nowMs }
    );
  }

  function rewriteWikiLinksForKeyTermRename(notes, subjects, noteId, rowId, oldCue, newCue, options = {}) {
    const oldClean = formatKeyTermText(oldCue);
    const newClean = formatKeyTermText(newCue);
    const oldKey = normalizeTitleKey(oldClean);
    const newKey = normalizeTitleKey(newClean);
    if (!noteId || !rowId || !oldKey || !newKey || oldKey === newKey || /[\[\]|\r\n]/.test(newClean) || !Array.isArray(notes)) {
      return { changedNoteIds: [], replacements: 0 };
    }
    const targetNote = notes.find((n) => n && n.id === noteId);
    if (!targetNote || !Array.isArray(targetNote.rows)) {
      return { changedNoteIds: [], replacements: 0 };
    }
    const hasCollision = targetNote.rows.some((r) => {
      if (!r || r.id === rowId) return false;
      const k = normalizeTitleKey(formatKeyTermText(r.cue));
      return k === oldKey || k === newKey;
    });
    if (hasCollision) return { changedNoteIds: [], replacements: 0 };

    const preNotes = notes.map((n) => {
      if (!n || n.id !== noteId) return n;
      return {
        ...n,
        rows: n.rows.map((r) => (r && r.id === rowId ? { ...r, cue: oldCue } : r)),
      };
    });

    return rewriteWikiLinks(
      notes,
      subjects,
      ({ resolved, sourceNote, field, row }) => {
        if (sourceNote.id === noteId && field === "cue" && row && row.id === rowId) return null;
        if (resolved.kind === "subject" || !resolved.note || resolved.note.id !== noteId) return null;
        if (!resolved.row || resolved.row.id !== rowId || !resolved.keyTerm) return null;
        if (resolved.isSameNote) return `#${newClean}`;
        if (resolved.isExplicitSubject && resolved.subjectName) {
          return `${resolved.subjectName}/${resolved.noteTitle}#${newClean}`;
        }
        return `${resolved.noteTitle}#${newClean}`;
      },
      {
        preNotes,
        preSubjects: subjects,
        nowMs: options.nowMs ?? null,
      }
    );
  }

  function cleanBacklinkSnippet(line) {
    let s = String(line || "");
    s = s.replace(/\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]/g, (_, target, alias) => {
      return formatWikiLinkPlainText(target, alias);
    });
    s = s.replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1");
    s = s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
    s = s.replace(/==(?:\[(?:yellow|green|blue|pink|purple|red|orange)\])?([\s\S]*?)==/gi, "$1");
    s = s.replace(/[`*_~#>]+/g, " ");
    s = s.replace(/\s+/g, " ").trim();
    if (s.length > 110) s = s.slice(0, 109).trimEnd() + "\u2026";
    return s;
  }

  function findMatchingLine(text, notes, subjects, sourceNote, targetNoteId) {
    const { masked, restore } = maskProtectedSpans(text);
    const matchesAny = (segment) => {
      const links = extractWikiLinks(segment);
      return links.some((lnk) => {
        const res = resolveWikiLink(notes, subjects, lnk.target, {
          currentNote: sourceNote,
          preferredSubjectId: sourceNote.subjectId,
        });
        return res.kind !== "subject" && res.note && res.note.id === targetNoteId;
      });
    };
    const lines = masked.split(/\r?\n/);
    for (const line of lines) {
      if (matchesAny(line)) {
        return cleanBacklinkSnippet(restore(line));
      }
    }
    if (matchesAny(masked)) {
      return cleanBacklinkSnippet(restore(masked));
    }
    return null;
  }

  function computeBacklinks(notes, targetNote, subjects = []) {
    if (!targetNote || !Array.isArray(notes)) return [];
    const safeSubjects = Array.isArray(subjects) ? subjects : [];

    const results = [];
    for (const n of notes) {
      if (!n || n.id === targetNote.id) continue;
      let hit = null;

      if (Array.isArray(n.rows)) {
        for (const row of n.rows) {
          if (!row) continue;
          if (row.cue && row.cue.includes("[[")) {
            const snippet = findMatchingLine(row.cue, notes, safeSubjects, n, targetNote.id);
            if (snippet !== null) {
              hit = { note: n, rowId: row.id || null, snippet };
              break;
            }
          }
          if (row.notes && row.notes.includes("[[")) {
            const snippet = findMatchingLine(row.notes, notes, safeSubjects, n, targetNote.id);
            if (snippet !== null) {
              hit = { note: n, rowId: row.id || null, snippet };
              break;
            }
          }
        }
      }

      if (!hit && n.summary && n.summary.includes("[[")) {
        const snippet = findMatchingLine(n.summary, notes, safeSubjects, n, targetNote.id);
        if (snippet !== null) {
          hit = { note: n, rowId: null, snippet };
        }
      }

      if (hit) results.push(hit);
    }

    return results;
  }

  function buildVaultGraph(notes, subjects, scopeSubjectId = null) {
    const safeNotes = Array.isArray(notes) ? notes : [];
    const safeSubjects = Array.isArray(subjects) ? subjects : [];
    const pool = scopeSubjectId
      ? safeNotes.filter((n) => n && n.subjectId === scopeSubjectId)
      : safeNotes.filter(Boolean);

    const subjectIdx = new Map(safeSubjects.map((s, i) => [s.id, i]));
    const nodeMap = new Map();
    const nodes = pool.map((n) => {
      const node = {
        id: n.id,
        title: n.title || "",
        subjectId: n.subjectId,
        colorIndex: subjectIdx.has(n.subjectId) ? subjectIdx.get(n.subjectId) : 0,
        degree: 0,
      };
      nodeMap.set(node.id, node);
      return node;
    });

    const directedSet = new Set();
    const edgeMap = new Map();

    for (const n of pool) {
      const texts = [];
      if (n.summary) texts.push(n.summary);
      if (Array.isArray(n.rows)) {
        for (const r of n.rows) {
          if (!r) continue;
          if (r.cue) texts.push(r.cue);
          if (r.notes) texts.push(r.notes);
        }
      }
      if (texts.length === 0) continue;

      const seenTargets = new Set();
      for (const chunk of texts) {
        if (!chunk.includes("[[")) continue;
        for (const lnk of extractWikiLinks(chunk)) {
          // Resolve against FULL safeNotes + safeSubjects first, then filter to visible nodeMap
          const resolved = resolveWikiLink(safeNotes, safeSubjects, lnk.target, {
            currentNote: n,
            preferredSubjectId: n.subjectId,
          });
          if (resolved.kind === "subject") continue;
          const targetNote = resolved.note;
          if (!targetNote || targetNote.id === n.id || !nodeMap.has(targetNote.id)) continue;
          if (seenTargets.has(targetNote.id)) continue;
          seenTargets.add(targetNote.id);

          const dirKey = `${n.id}\0${targetNote.id}`;
          const revKey = `${targetNote.id}\0${n.id}`;
          directedSet.add(dirKey);

          const pair = n.id < targetNote.id ? [n.id, targetNote.id] : [targetNote.id, n.id];
          const canonKey = `${pair[0]}\0${pair[1]}`;

          if (edgeMap.has(canonKey)) {
            if (directedSet.has(revKey)) {
              edgeMap.get(canonKey).bidirectional = true;
            }
          } else {
            edgeMap.set(canonKey, {
              source: n.id,
              target: targetNote.id,
              bidirectional: false,
            });
            const srcNode = nodeMap.get(n.id);
            const dstNode = nodeMap.get(targetNote.id);
            if (srcNode) srcNode.degree += 1;
            if (dstNode) dstNode.degree += 1;
          }
        }
      }
    }

    return { nodes, edges: Array.from(edgeMap.values()) };
  }

  function layoutGrid(list, startY, width, padX = 110, colGap = 190, rowGap = 64) {
    const count = list.length;
    if (count === 0) return { items: [], bottomY: startY };
    const cols = Math.max(1, Math.min(count, Math.max(2, Math.floor((width - padX * 2) / colGap) + 1)));
    const rows = Math.ceil(count / cols);
    const usedW = (cols - 1) * colGap;
    const startX = (width - usedW) / 2;
    const items = list.map((node, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      return {
        ...node,
        x: Math.round(startX + c * colGap),
        y: Math.round(startY + r * rowGap),
      };
    });
    return { items, bottomY: startY + (rows - 1) * rowGap };
  }

  function computeForceGraphLayout(nodes, edges, width = 960, height = 620) {
    const safeNodes = Array.isArray(nodes) ? nodes : [];
    const safeEdges = Array.isArray(edges) ? edges : [];
    const baseW = Math.max(320, Number(width) || 960);
    const baseH = Math.max(240, Number(height) || 620);

    if (safeNodes.length === 0) {
      const empty = [];
      empty.width = baseW;
      empty.height = baseH;
      return empty;
    }

    if (safeNodes.length === 1) {
      const single = [{ ...safeNodes[0], x: Math.round(baseW / 2), y: Math.round(baseH / 2) }];
      single.width = baseW;
      single.height = baseH;
      return single;
    }

    const total = safeNodes.length;
    const W = total > 24 ? Math.max(baseW, Math.ceil(Math.sqrt(total) * 210)) : baseW;
    const H = total > 24 ? Math.max(baseH, Math.ceil(Math.sqrt(total) * 145)) : baseH;

    const connected = safeNodes.filter((n) => (n.degree || 0) > 0);
    const orphans = safeNodes.filter((n) => (n.degree || 0) === 0);

    // If every node is isolated, arrange all cleanly in a centered grid.
    if (connected.length === 0) {
      const colGap = 190;
      const rowGap = 68;
      const cols = Math.max(1, Math.min(orphans.length, Math.max(2, Math.floor((W - 180) / colGap) + 1)));
      const rows = Math.ceil(orphans.length / cols);
      const gridH = (rows - 1) * rowGap;
      const finalH = Math.max(baseH, gridH + 140);
      const startY = Math.round((finalH - gridH) / 2);
      const res = layoutGrid(orphans, startY, W, 96, colGap, rowGap).items;
      res.width = W;
      res.height = finalH;
      return res;
    }

    const padX = 96;
    const padY = 64;
    const connectedBottom = orphans.length > 0 ? Math.max(280, Math.round(H * 0.68)) : H - padY;
    const centerX = W / 2;
    const centerY = padY + (connectedBottom - padY) / 2;
    const radiusX = Math.max(80, Math.min(W * 0.36, connected.length * 36));
    const radiusY = Math.max(60, Math.min((connectedBottom - padY) * 0.42, connected.length * 24));

    const pos = connected.map((n, i) => {
      const frac = Math.sqrt((i + 0.5) / connected.length);
      const angle = i * GOLDEN_ANGLE;
      return {
        node: n,
        x: centerX + Math.cos(angle) * radiusX * frac,
        y: centerY + Math.sin(angle) * radiusY * frac,
        dx: 0,
        dy: 0,
      };
    });

    const idxById = new Map(pos.map((p, i) => [p.node.id, i]));
    const activeEdges = [];
    for (const e of safeEdges) {
      if (!e) continue;
      const si = idxById.get(e.source);
      const ti = idxById.get(e.target);
      if (si !== undefined && ti !== undefined && si !== ti) {
        activeEdges.push([si, ti]);
      }
    }

    const area = Math.max(1, (W - padX * 2) * (connectedBottom - padY));
    const k = Math.sqrt((area * 0.65) / Math.max(1, connected.length));
    const iterations = connected.length > 250 ? 35 : 80;
    const minSepX = 150;
    const minSepY = 46;

    for (let iter = 0; iter < iterations; iter += 1) {
      const temp = Math.max(4, W * 0.12 * (1 - iter / iterations));
      for (let i = 0; i < pos.length; i += 1) {
        pos[i].dx = 0;
        pos[i].dy = 0;
      }

      // Pairwise repulsion + approximate pill separation
      for (let i = 0; i < pos.length; i += 1) {
        for (let j = i + 1; j < pos.length; j += 1) {
          let vx = pos[i].x - pos[j].x;
          let vy = pos[i].y - pos[j].y;
          if (Math.abs(vx) < 0.01 && Math.abs(vy) < 0.01) {
            vx = ((i + 1) % 3 - 1) || 0.5;
            vy = ((j + 1) % 3 - 1) || -0.5;
          }
          const dist = Math.hypot(vx, vy) || 0.01;
          const force = (k * k) / dist;
          let fx = (vx / dist) * force;
          let fy = (vy / dist) * force;

          // Extra gentle push when variable-width pills would overlap
          const overlapX = minSepX - Math.abs(vx);
          const overlapY = minSepY - Math.abs(vy);
          if (overlapX > 0 && overlapY > 0) {
            fx += (vx >= 0 ? 1 : -1) * overlapX * 0.45;
            fy += (vy >= 0 ? 1 : -1) * overlapY * 0.9;
          }

          pos[i].dx += fx;
          pos[i].dy += fy;
          pos[j].dx -= fx;
          pos[j].dy -= fy;
        }
      }

      // Edge spring attraction
      for (const [si, ti] of activeEdges) {
        const vx = pos[ti].x - pos[si].x;
        const vy = pos[ti].y - pos[si].y;
        const dist = Math.hypot(vx, vy) || 0.01;
        const force = (dist * dist) / Math.max(1, k);
        const fx = (vx / dist) * force;
        const fy = (vy / dist) * force;
        pos[si].dx += fx;
        pos[si].dy += fy;
        pos[ti].dx -= fx;
        pos[ti].dy -= fy;
      }

      // Gentle gravity + clamped displacement
      for (let i = 0; i < pos.length; i += 1) {
        pos[i].dx += (centerX - pos[i].x) * 0.05;
        pos[i].dy += (centerY - pos[i].y) * 0.05;

        const disp = Math.hypot(pos[i].dx, pos[i].dy) || 0.01;
        const step = Math.min(disp, temp);
        const nx = pos[i].x + (pos[i].dx / disp) * step;
        const ny = pos[i].y + (pos[i].dy / disp) * step;

        pos[i].x = Number.isFinite(nx) ? Math.max(padX, Math.min(W - padX, nx)) : centerX;
        pos[i].y = Number.isFinite(ny) ? Math.max(padY, Math.min(connectedBottom, ny)) : centerY;
      }
    }

    const connectedItems = pos.map((p) => ({
      ...p.node,
      x: Math.round(p.x),
      y: Math.round(p.y),
    }));

    let allItems = connectedItems;
    let finalH = baseH;
    if (orphans.length > 0) {
      const orphanStartY = connectedBottom + 78;
      const grid = layoutGrid(orphans, orphanStartY, W, padX, 190, 62);
      allItems = connectedItems.concat(grid.items);
      finalH = Math.max(H, grid.bottomY + 64);
    } else {
      finalH = Math.max(baseH, H);
    }

    allItems.width = W;
    allItems.height = finalH;
    return allItems;
  }

  function toNonNegInt(val) {
    const n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.floor(n);
  }

  function sanitizeActivityLog(raw) {
    const out = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    const keys = Object.keys(raw);
    for (const dateKey of keys) {
      if (!ISO_DATE_RE.test(dateKey)) continue;
      if (dateKey === "__proto__" || dateKey === "constructor" || dateKey === "prototype") continue;
      const entry = raw[dateKey];
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
      const reviews = toNonNegInt(entry.reviews);
      const edits = toNonNegInt(entry.edits);
      const pomodoros = toNonNegInt(entry.pomodoros);
      if (reviews > 0 || edits > 0 || pomodoros > 0) {
        out[dateKey] = { reviews, edits, pomodoros };
      }
    }
    return out;
  }

  function mergeActivityLogs(a, b) {
    const sa = sanitizeActivityLog(a);
    const sb = sanitizeActivityLog(b);
    const dates = new Set([...Object.keys(sa), ...Object.keys(sb)]);
    const out = {};
    for (const d of dates) {
      const ea = sa[d] || { reviews: 0, edits: 0, pomodoros: 0 };
      const eb = sb[d] || { reviews: 0, edits: 0, pomodoros: 0 };
      out[d] = {
        reviews: Math.max(ea.reviews, eb.reviews),
        edits: Math.max(ea.edits, eb.edits),
        pomodoros: Math.max(ea.pomodoros, eb.pomodoros),
      };
    }
    return out;
  }

  function toIsoLocal(ms) {
    const d = new Date(Number.isFinite(ms) ? ms : Date.now());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function addLocalDays(isoDate, deltaDays) {
    if (!ISO_DATE_RE.test(String(isoDate || ""))) return toIsoLocal(Date.now());
    const [y, m, d] = isoDate.split("-").map(Number);
    const next = new Date(y, m - 1, d + (Number(deltaDays) || 0));
    const yy = next.getFullYear();
    const mm = String(next.getMonth() + 1).padStart(2, "0");
    const dd = String(next.getDate()).padStart(2, "0");
    return `${yy}-${mm}-${dd}`;
  }

  function recordActivity(activityLog, isoDate, kind, delta = 1) {
    const next = sanitizeActivityLog(activityLog);
    if (!ISO_DATE_RE.test(String(isoDate || "")) || !ACTIVITY_KINDS.has(kind)) {
      return next;
    }
    const inc = Number(delta);
    if (!Number.isFinite(inc) || inc <= 0) return next;

    const prev = next[isoDate] || { reviews: 0, edits: 0, pomodoros: 0 };
    next[isoDate] = {
      ...prev,
      [kind]: prev[kind] + Math.floor(inc),
    };

    const cutoff = addLocalDays(isoDate, -MAX_ACTIVITY_DAYS);
    // Preserve active contiguous streak even beyond 180 days so currentStreak/bestStreak are never capped
    let streakStart = isoDate;
    let cursor = addLocalDays(isoDate, -1);
    while (activityTotal(next[cursor]) > 0) {
      streakStart = cursor;
      cursor = addLocalDays(cursor, -1);
    }
    const effectiveCutoff = streakStart < cutoff ? streakStart : cutoff;
    for (const k of Object.keys(next)) {
      if (k < effectiveCutoff) delete next[k];
    }
    return next;
  }

  function activityTotal(entry) {
    if (!entry) return 0;
    return (entry.reviews || 0) + (entry.edits || 0) + (entry.pomodoros || 0) * 2;
  }

  function activityLevel(total) {
    if (total <= 0) return 0;
    if (total <= 2) return 1;
    if (total <= 5) return 2;
    if (total <= 10) return 3;
    return 4;
  }

  function computeStudyStats(notes, subjects, activityLog, nowMs = Date.now(), storedBestStreak = 0) {
    const safeNotes = Array.isArray(notes) ? notes : [];
    const safeSubjects = Array.isArray(subjects) ? subjects : [];
    const log = sanitizeActivityLog(activityLog);
    const todayIso = toIsoLocal(nowMs);
    const [ty, tm, td] = todayIso.split("-").map(Number);

    const heatmapDays = [];
    for (let offset = -83; offset <= 0; offset += 1) {
      const date = addLocalDays(todayIso, offset);
      const entry = log[date] || { reviews: 0, edits: 0, pomodoros: 0 };
      const total = activityTotal(entry);
      heatmapDays.push({
        date,
        total,
        reviews: entry.reviews,
        edits: entry.edits,
        pomodoros: entry.pomodoros,
        level: activityLevel(total),
      });
    }

    let currentStreak = 0;
    let cursor = activityTotal(log[todayIso]) > 0 ? todayIso : addLocalDays(todayIso, -1);
    while (activityTotal(log[cursor]) > 0) {
      currentStreak += 1;
      cursor = addLocalDays(cursor, -1);
      if (currentStreak > 10000) break;
    }

    const activeDates = Object.keys(log)
      .filter((d) => activityTotal(log[d]) > 0)
      .sort();
    let computedLongest = 0;
    let run = 0;
    let prevDate = null;
    for (const d of activeDates) {
      if (prevDate && addLocalDays(prevDate, 1) === d) {
        run += 1;
      } else {
        run = 1;
      }
      if (run > computedLongest) computedLongest = run;
      prevDate = d;
    }
    const longestStreak = Math.max(computedLongest, toNonNegInt(storedBestStreak), currentStreak);

    const reviewsToday = (log[todayIso] && log[todayIso].reviews) || 0;

    const endOfDays = [];
    for (let offset = 0; offset < 7; offset += 1) {
      endOfDays.push(new Date(ty, tm - 1, td + offset, 23, 59, 59, 999).getTime());
    }
    const forecastCounts = [0, 0, 0, 0, 0, 0, 0];

    let totalMastered = 0;
    const bySubject = new Map(
      safeSubjects.map((s) => [
        s.id,
        { id: s.id, name: s.name || "", total: 0, mastered: 0, learning: 0, fresh: 0, pct: 0 },
      ])
    );

    for (const note of safeNotes) {
      if (!note || !Array.isArray(note.rows)) continue;
      const bucket = bySubject.get(note.subjectId) || null;
      for (const row of note.rows) {
        if (!row) continue;
        const cueStr = String(row.cue || "").trim();
        const notesStr = String(row.notes || "").trim();
        const hasContent = Boolean(cueStr || notesStr);
        const hasCard = Boolean(cueStr && notesStr);
        const srs = row.srs && typeof row.srs === "object" ? row.srs : null;
        const ivl = srs && typeof srs.ivl === "number" ? srs.ivl : NaN;
        const isMastered = hasCard && Number.isFinite(ivl) && ivl >= 7;

        if (isMastered) totalMastered += 1;

        if (hasCard && srs && typeof srs.due === "number" && Number.isFinite(srs.due)) {
          const due = srs.due;
          if (due <= endOfDays[0]) {
            forecastCounts[0] += 1;
          } else {
            for (let i = 1; i < 7; i += 1) {
              if (due > endOfDays[i - 1] && due <= endOfDays[i]) {
                forecastCounts[i] += 1;
                break;
              }
            }
          }
        }

        if (bucket && hasContent) {
          bucket.total += 1;
          if (isMastered) bucket.mastered += 1;
          else if (srs) bucket.learning += 1;
          else bucket.fresh += 1;
        }
      }
    }

    const forecast7Days = forecastCounts.map((count, offset) => ({
      date: addLocalDays(todayIso, offset),
      offset,
      count,
    }));

    const subjectMastery = Array.from(bySubject.values()).map((s) => ({
      ...s,
      pct: s.total > 0 ? Math.round((s.mastered / s.total) * 100) : 0,
    }));

    return {
      todayIso,
      heatmapDays,
      currentStreak,
      longestStreak,
      reviewsToday,
      totalMastered,
      forecast7Days,
      subjectMastery,
    };
  }

  function escapeHtmlText(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function convertMarkdownToAnkiHtml(md) {
    const src = stripSentinels(md);
    const tokens = [];
    const stash = (html) => {
      const idx = tokens.length;
      tokens.push(html);
      return `\u0002A${idx}\u0002`;
    };

    let text = src;

    // 1. Fenced code / plot / graph blocks (CRLF safe)
    text = text.replace(/(^|\r?\n)[ \t]*(```|~~~)([^\r\n]*)\r?\n([\s\S]*?)(?:\r?\n[ \t]*\2[ \t]*(?=\r?\n|$)|$)/g, (m, lead, fence, info, body) => {
      const lang = String(info || "").trim().toLowerCase();
      if (lang === "plot" || lang === "graph") {
        return lead + stash("[Plot]");
      }
      const cleanBody = escapeHtmlText(body).replace(/\t/g, "  ").replace(/\r?\n/g, "<br>");
      return lead + stash(`<pre><code>${cleanBody}</code></pre>`);
    });

    // 2. Display math $$...$$ -> \[...\] (single-line safe)
    text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, inner) => {
      const cleanInner = escapeHtmlText(inner).replace(/\t/g, " ").replace(/\r?\n/g, " ").trim();
      return stash(`\\[${cleanInner}\\]`);
    });

    // 3. Inline code `...`
    text = text.replace(/`([^`\n]+)`/g, (_, inner) => {
      return stash(`<code>${escapeHtmlText(inner).replace(/\t/g, "  ")}</code>`);
    });

    // 4. Inline math $...$ -> \(...\)
    text = text.replace(/(?<!\\)\$(?!\s)((?:\\.|[^$\\])+?)(?<!\s)\$/g, (_, inner) => {
      const cleanInner = escapeHtmlText(inner).replace(/\t/g, " ").trim();
      return stash(`\\(${cleanInner}\\)`);
    });

    // 5. Images, wiki-links (BEFORE markdown links so [[Note]](extra) stays intact), and links
    text = text.replace(/!\[([^\]]*)\]\([^)]+\)/g, (_, alt) => {
      const label = String(alt || "").trim();
      return `[${label || "image"}]`;
    });
    text = text.replace(/\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]/g, (_, target, alias) => {
      return formatWikiLinkPlainText(target, alias);
    });
    text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

    // 6. Escape HTML outside protected tokens
    text = escapeHtmlText(text);

    // 7. Inline formatting
    text = text.replace(/==(?:\[(?:yellow|green|blue|pink|purple|red|orange)\])?([\s\S]*?)==/gi, "<mark>$1</mark>");
    text = text.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
    text = text.replace(/\*([^*\n]+)\*/g, "<i>$1</i>");

    // 8. Flatten tabs & newlines before restoring tokens
    text = text.replace(/\t/g, " ").replace(/\r?\n/g, "<br>");

    // 9. Restore protected tokens
    text = text.replace(/\u0002A(\d+)\u0002/g, (_, idx) => tokens[Number(idx)] ?? "");

    // Final safety guarantee: zero raw tabs/newlines, and neutralize leading # / formula characters
    let out = text.replace(/[\t\r\n]+/g, " ");
    out = out.replace(/^([#=+\-@])/, (ch) => `&#${ch.charCodeAt(0)};`);
    return out;
  }

  function slugAnkiTag(str) {
    return String(str || "")
      .replace(/[đĐ]/g, "d")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function escapeTsvField(str) {
    const clean = String(str || "").replace(/[\t\r\n]+/g, " ");
    if (clean.includes('"')) {
      return `"${clean.replace(/"/g, '""')}"`;
    }
    return clean;
  }

  function buildAnkiTsv(notes, subjects, options = {}) {
    const safeNotes = Array.isArray(notes) ? notes : [];
    const safeSubjects = Array.isArray(subjects) ? subjects : [];
    const scope = options.scope || "all";
    const flaggedOnly = Boolean(options.flaggedOnly);
    const subjectNameById = new Map(safeSubjects.map((s) => [s.id, s.name || ""]));

    let targetNotes = safeNotes;
    if (scope === "note") {
      targetNotes = safeNotes.filter((n) => n && n.id === options.activeNoteId);
    } else if (scope === "subject") {
      targetNotes = safeNotes.filter((n) => n && n.subjectId === options.activeSubjectId);
    }

    const lines = [];
    for (const note of targetNotes) {
      if (!note || !Array.isArray(note.rows)) continue;
      const subSlug = slugAnkiTag(subjectNameById.get(note.subjectId) || "");
      const noteSlug = slugAnkiTag(note.title || "");

      for (const row of note.rows) {
        if (!row) continue;
        const cueRaw = String(row.cue || "").trim();
        const notesRaw = String(row.notes || "").trim();
        if (!cueRaw || !notesRaw) continue;
        if (flaggedOnly && !row.starred && !row.question) continue;

        const front = escapeTsvField(convertMarkdownToAnkiHtml(cueRaw));
        const back = escapeTsvField(convertMarkdownToAnkiHtml(notesRaw));
        const tags = ["learning-notes"];
        if (subSlug) tags.push(subSlug);
        if (noteSlug) tags.push(noteSlug);
        if (row.starred) tags.push("key");
        if (row.question) tags.push("review");

        lines.push(`${front}\t${back}\t${tags.join(" ")}`);
      }
    }

    if (lines.length === 0) {
      return { tsv: "", count: 0 };
    }

    const headers = ["#separator:tab", "#html:true", "#tags column:3"];
    return { tsv: headers.concat(lines).join("\n"), count: lines.length };
  }

  globalThis.LN_V2 = Object.freeze({
    maskProtectedSpans,
    normalizeTitleKey,
    parseWikiLinkTarget,
    formatWikiLinkPlainText,
    resolveSubjectByName,
    formatKeyTermText,
    resolveKeyTermRow,
    extractWikiLinks,
    resolveNoteByLinkTarget,
    resolveWikiLink,
    rewriteWikiLinks,
    rewriteWikiLinksForSubjectRename,
    rewriteWikiLinksForNoteMove,
    rewriteWikiLinksForRename,
    rewriteWikiLinksForKeyTermRename,
    computeBacklinks,
    buildVaultGraph,
    computeForceGraphLayout,
    sanitizeActivityLog,
    mergeActivityLogs,
    toIsoLocal,
    addLocalDays,
    recordActivity,
    computeStudyStats,
    convertMarkdownToAnkiHtml,
    slugAnkiTag,
    escapeTsvField,
    buildAnkiTsv,
  });
})();
