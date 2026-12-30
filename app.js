/* STACK Meetups Compendium — Client Application */

const state = {
  data: null,
  view: "sessions", // "sessions" | "pointers"
  track: "all",
  dimension: "all", // "all" | "challenge_to_solve" | "solution" | "lessons_learnt" | "key_pointers"
  query: "",
  activeSessionId: null,
};

const DIMENSIONS = [
  { key: "challenge_to_solve", label: "Challenge to Solve", cls: "dim-challenge" },
  { key: "solution", label: "Solution", cls: "dim-solution" },
  { key: "lessons_learnt", label: "Lessons Learnt", cls: "dim-lessons" },
  { key: "key_pointers", label: "Key Pointers", cls: "dim-pointers" },
];

const els = {
  topBar: document.getElementById("top-bar"),
  themeToggle: document.getElementById("theme-toggle"),
  statVideos: document.getElementById("stat-videos"),
  statSharings: document.getElementById("stat-sharings"),
  statHours: document.getElementById("stat-hours"),
  statModel: document.getElementById("stat-model"),
  windowLabel: document.getElementById("window-label"),
  ledgerTracks: document.getElementById("ledger-tracks"),
  tabSessions: document.getElementById("tab-sessions"),
  tabPointers: document.getElementById("tab-pointers"),
  sessionsView: document.getElementById("sessions-view"),
  pointersView: document.getElementById("pointers-view"),
  sessionsGrid: document.getElementById("sessions-grid"),
  pointersList: document.getElementById("pointers-list"),
  searchInput: document.getElementById("search-input"),
  trackFilters: document.getElementById("track-filters"),
  dimensionFilters: document.getElementById("dimension-filters"),
  toggleAllPointers: document.getElementById("toggle-all-pointers"),
  resultStatus: document.getElementById("result-status"),
  emptyState: document.getElementById("empty-state"),
  resetFiltersBtn: document.getElementById("reset-filters-btn"),
  jumpPointersBtn: document.getElementById("jump-pointers-btn"),
  archiveNote: document.getElementById("archive-note"),
  noteCardContent: document.getElementById("note-card-content"),
  dialog: document.getElementById("session-dialog"),
  dialogMeta: document.getElementById("dialog-meta"),
  dialogTitle: document.getElementById("dialog-title"),
  dialogContent: document.getElementById("dialog-content"),
  dialogMdLink: document.getElementById("dialog-md-link"),
  dialogYtLink: document.getElementById("dialog-yt-link"),
  copyMdBtn: document.getElementById("copy-md-btn"),
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function trackClass(track) {
  const key = String(track || "").toLowerCase();
  if (key.includes("ai")) return "track-ai";
  if (key.includes("data")) return "track-data";
  if (key.includes("eng")) return "track-engineering";
  if (key.includes("cyber") || key.includes("sec")) return "track-cybersecurity";
  return "track-default";
}

function timestampToSeconds(ts) {
  const parts = String(ts || "").match(/\d+/g)?.map(Number) || [];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function formatDateReadable(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Intl.DateTimeFormat("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

/* ==========================================================================
   Two-State Color Scheme Toggle (Modern Web Guidance compliant)
   ========================================================================== */

function setupThemeToggle() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  const getSystemScheme = () => (darkQuery.matches ? "dark" : "light");

  const getStored = () => {
    try {
      const v = localStorage.getItem("color-scheme");
      return v === "light" || v === "dark" ? v : null;
    } catch {
      return null;
    }
  };

  const applyScheme = (stored) => {
    meta.content = stored ?? "light dark";
  };

  els.themeToggle.addEventListener("click", () => {
    const stored = getStored();
    const system = getSystemScheme();
    const currentRendered = stored ?? system;
    const target = currentRendered === "dark" ? "light" : "dark";

    if (target === system) {
      try {
        localStorage.removeItem("color-scheme");
      } catch {}
      applyScheme(null);
    } else {
      try {
        localStorage.setItem("color-scheme", target);
      } catch {}
      applyScheme(target);
    }
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "color-scheme") {
      applyScheme(getStored());
    }
  });
}

/* ==========================================================================
   Header Hide-on-Scroll Fallback (where CSS scroll-state queries aren't supported)
   ========================================================================== */

function setupScrollBarFallback() {
  if (CSS.supports("container-type", "scroll-state")) return;
  let lastY = window.scrollY;
  window.addEventListener(
    "scroll",
    () => {
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const y = Math.max(0, Math.min(window.scrollY, maxY));
      if (y === lastY) return;
      els.topBar.classList.toggle("is-hidden", y > lastY && y > els.topBar.offsetHeight);
      lastY = y;
    },
    { passive: true }
  );
}

/* ==========================================================================
   Dialog Light-Dismiss Fallback for Safari (without closedby)
   ========================================================================== */

function setupDialogFallbacks() {
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    els.dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = outside(e, els.dialog);
    });
    els.dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e, els.dialog)) {
        els.dialog.close();
      }
      pressedOutside = false;
    });
  }

  els.dialog.addEventListener("close", () => {
    els.dialog.returnValue = "";
    state.activeSessionId = null;
    if (location.hash.startsWith("#session=")) {
      history.replaceState(null, "", location.pathname + location.search);
    }
  });
}

/* ==========================================================================
   Filtering Helpers
   ========================================================================== */

function matchesTrack(video) {
  if (state.track === "all") return true;
  return String(video.track || "").toLowerCase() === state.track.toLowerCase();
}

function sharingSearchHaystack(video, sh) {
  return [
    video.title,
    video.date,
    video.track,
    sh.title,
    sh.speaker,
    sh.summary,
    ...(sh.challenge_to_solve || []),
    ...(sh.solution || []),
    ...(sh.lessons_learnt || []),
    ...(sh.key_pointers || []),
  ]
    .join(" ")
    .toLowerCase();
}

function videoSearchHaystack(video) {
  return [
    video.title,
    video.date,
    video.track,
    video.filename,
    video.executive_summary,
    ...(video.key_themes || []),
    ...(video.overall_takeaways || []),
    ...(video.sharings || []).map((sh) => sharingSearchHaystack(video, sh)),
  ]
    .join(" ")
    .toLowerCase();
}

function getFilteredVideos() {
  const q = state.query.trim().toLowerCase();
  return (state.data?.videos || []).filter((v) => {
    if (!matchesTrack(v)) return false;
    if (!q) return true;
    return videoSearchHaystack(v).includes(q);
  });
}

function getFilteredSharings() {
  const q = state.query.trim().toLowerCase();
  const out = [];
  for (const video of state.data?.videos || []) {
    if (!matchesTrack(video)) continue;
    for (const sh of video.sharings || []) {
      if (q && !sharingSearchHaystack(video, sh).includes(q)) continue;
      out.push({ video, sharing: sh });
    }
  }
  return out;
}

/* ==========================================================================
   Rendering: Stats, Sessions Grid, Compiled Pointers, Modal Dialog
   ========================================================================== */

function renderStats() {
  const d = state.data;
  els.statVideos.textContent = d.total_videos;
  els.statSharings.textContent = d.total_sharings;
  const totalSeconds = (d.videos || []).reduce((acc, v) => acc + (v.duration_seconds || 0), 0);
  els.statHours.textContent = `${(totalSeconds / 3600).toFixed(1)}h`;
  els.statModel.textContent = d.model || "gemini-helium";
  if (d.window_label) {
    els.windowLabel.textContent = d.window_label.replace("Last 6 Months ", "").replace(/[()]/g, "");
  }

  const counts = {};
  for (const v of d.videos || []) {
    counts[v.track] = (counts[v.track] || 0) + 1;
  }
  els.ledgerTracks.innerHTML = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([track, count]) =>
        `<span class="track-badge ${trackClass(track)}">${escapeHtml(track)} · ${count}</span>`
    )
    .join("");

  if (d.skipped_videos && d.skipped_videos.length > 0) {
    const items = d.skipped_videos
      .map(
        (sv) =>
          `<a href="${escapeHtml(sv.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(sv.title)}</a> (${escapeHtml(sv.date)}) — ${escapeHtml(sv.reason)}`
      )
      .join("; ");
    els.noteCardContent.innerHTML = `<strong>Archive coverage note:</strong> ${d.total_videos} of ${d.total_videos + d.skipped_videos.length} playlist videos from the last 6 months were summarized. Excluded: ${items}.`;
    els.archiveNote.hidden = false;
  }
}

function renderDimensionsHtml(sh, focusDimension = "all") {
  const activeDims =
    focusDimension === "all" ? DIMENSIONS : DIMENSIONS.filter((d) => d.key === focusDimension);

  return `
    <div class="dimensions-grid ${activeDims.length === 1 ? "is-single" : ""}">
      ${activeDims
        .map((dim) => {
          const items = sh[dim.key] || [];
          return `
            <div class="dimension-box ${dim.cls}">
              <h4 class="dimension-title">
                <span class="dimension-dot" aria-hidden="true"></span>
                ${escapeHtml(dim.label)}
              </h4>
              <ul class="dimension-list">
                ${items.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("")}
              </ul>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderSessions() {
  const videos = getFilteredVideos();
  els.resultStatus.textContent = `Showing ${videos.length} of ${state.data.total_videos} meetup sessions`;
  els.emptyState.hidden = videos.length > 0;

  if (videos.length === 0) {
    els.sessionsGrid.innerHTML = "";
    return;
  }

  els.sessionsGrid.innerHTML = videos
    .map((v, idx) => {
      const deferCls = idx >= 3 ? " is-deferred" : "";
      const previewTalks = (v.sharings || []).slice(0, 3);
      const moreCount = Math.max(0, (v.sharings || []).length - previewTalks.length);
      return `
        <div class="session-card-wrap${deferCls}">
          <article class="session-card">
            <div class="card-thumb-wrap">
              <img class="card-thumb" src="${escapeHtml(v.thumbnail)}" alt="" width="480" height="270" loading="${idx < 3 ? "eager" : "lazy"}" decoding="async">
              <span class="card-duration">${escapeHtml(v.duration)}</span>
            </div>
            <div class="card-body">
              <div class="card-meta">
                <span class="track-badge ${trackClass(v.track)}">${escapeHtml(v.track)}</span>
                <time class="card-date" datetime="${escapeHtml(v.date)}">${escapeHtml(formatDateReadable(v.date))}</time>
              </div>
              <h2 class="card-title">${escapeHtml(v.title)}</h2>
              <p class="card-summary">${escapeHtml(v.executive_summary)}</p>

              <div class="card-themes">
                ${(v.key_themes || [])
                  .slice(0, 4)
                  .map((t) => `<span class="theme-tag">${escapeHtml(t)}</span>`)
                  .join("")}
              </div>

              <div class="card-sharings-preview">
                <span class="card-sharings-label">${v.sharings.length} Sharings Inside</span>
                <ol class="card-sharings-list">
                  ${previewTalks.map((s) => `<li>${escapeHtml(s.title)}</li>`).join("")}
                </ol>
                ${moreCount > 0 ? `<p class="card-sharings-more">+ ${moreCount} more sharing${moreCount > 1 ? "s" : ""}…</p>` : ""}
              </div>

              <div class="card-footer">
                <button type="button" class="btn btn-primary btn-sm card-primary-cta" data-open-session="${escapeHtml(v.id)}">
                  Read Summary &amp; Pointers
                </button>
                <div class="card-secondary-links">
                  <a href="${escapeHtml(v.markdown_path)}" class="card-file-link" title="Open ${escapeHtml(v.filename)}">
                    <code>${escapeHtml(v.filename)}</code>
                  </a>
                  <a href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer" class="card-yt-link" aria-label="Watch ${escapeHtml(v.title)} on YouTube">
                    Watch on YouTube &#8599;
                  </a>
                </div>
              </div>
            </div>
          </article>
        </div>
      `;
    })
    .join("");
}

function renderPointers() {
  const rows = getFilteredSharings();
  els.resultStatus.textContent = `Showing ${rows.length} of ${state.data.total_sharings} speaker sharings`;
  els.emptyState.hidden = rows.length > 0;

  if (rows.length === 0) {
    els.pointersList.innerHTML = "";
    return;
  }

  els.pointersList.innerHTML = rows
    .map(({ video, sharing }, idx) => {
      const deferCls = idx >= 6 ? " is-deferred" : "";
      const tsSec = timestampToSeconds(sharing.timestamp);
      const tsUrl = `${video.url}&t=${tsSec}s`;
      const isOpen = idx < 2 || state.dimension !== "all" || state.query.trim().length > 0;
      return `
        <details class="pointer-item${deferCls}"${isOpen ? " open" : ""}>
          <summary class="pointer-summary">
            <div class="pointer-summary-main">
              <div class="pointer-summary-top">
                <span class="track-badge ${trackClass(video.track)}">${escapeHtml(video.track)}</span>
                <span class="card-date">${escapeHtml(video.date)} · ${escapeHtml(sharing.timestamp)}</span>
              </div>
              <span class="pointer-sharing-title">${escapeHtml(sharing.title)}</span>
              <span class="pointer-sharing-speaker">${escapeHtml(sharing.speaker)} — ${escapeHtml(video.title)}</span>
            </div>
          </summary>
          <div class="pointer-content">
            <div class="pointer-context-bar">
              <span>From <strong>${escapeHtml(video.title)}</strong> (${escapeHtml(video.filename)})</span>
              <div class="pointer-links">
                <button type="button" class="text-link" data-open-session="${escapeHtml(video.id)}">Open full session</button>
                <a class="text-link" href="${escapeHtml(video.markdown_path)}">View .md</a>
                <a class="timestamp-pill" href="${escapeHtml(tsUrl)}" target="_blank" rel="noopener noreferrer">Jump to ${escapeHtml(sharing.timestamp)} &#8599;</a>
              </div>
            </div>
            <p class="pointer-blurb">${escapeHtml(sharing.summary)}</p>
            ${renderDimensionsHtml(sharing, state.dimension)}
          </div>
        </details>
      `;
    })
    .join("");

  syncExpandAllButton();
}

function syncExpandAllButton() {
  const items = els.pointersList.querySelectorAll(":scope > details");
  const allOpen = items.length > 0 && Array.prototype.every.call(items, (d) => d.open);
  els.toggleAllPointers.setAttribute("aria-expanded", String(allOpen));
  els.toggleAllPointers.textContent = allOpen ? "Collapse all sharings" : "Expand all sharings";
}

function openSessionModal(videoId) {
  const video = (state.data?.videos || []).find((v) => v.id === videoId || v.date === videoId || v.filename === videoId);
  if (!video) return;

  state.activeSessionId = video.id;
  els.dialogMeta.innerHTML = `
    <span class="track-badge ${trackClass(video.track)}">${escapeHtml(video.track)}</span>
    <span>${escapeHtml(formatDateReadable(video.date))}</span>
    <span>·</span>
    <span>${escapeHtml(video.duration)}</span>
    <span>·</span>
    <span>${escapeHtml(video.filename)}</span>
  `;
  els.dialogTitle.textContent = video.title;
  els.dialogMdLink.href = video.markdown_path;
  els.dialogMdLink.textContent = video.filename;
  els.dialogYtLink.href = video.url;
  els.copyMdBtn.textContent = "Copy Markdown";

  els.dialogContent.innerHTML = `
    <p class="dialog-exec">${escapeHtml(video.executive_summary)}</p>
    <div class="card-themes" style="margin-bottom: 1.25rem;">
      ${(video.key_themes || []).map((t) => `<span class="theme-tag">${escapeHtml(t)}</span>`).join("")}
    </div>
    <section class="dialog-takeaways" aria-label="Overall session takeaways">
      <h2 class="dialog-section-heading">Overall Session Takeaways</h2>
      <ul>
        ${(video.overall_takeaways || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </section>
    <h2 class="dialog-sharings-heading">Session Sharings &amp; Key Pointers (${video.sharings.length})</h2>
    <div>
      ${(video.sharings || [])
        .map((sh, i) => {
          const tsSec = timestampToSeconds(sh.timestamp);
          const tsUrl = `${video.url}&t=${tsSec}s`;
          return `
            <article class="dialog-sharing">
              <div class="dialog-sharing-head">
                <h3 class="dialog-sharing-title">${i + 1}. ${escapeHtml(sh.title)}</h3>
                <a class="timestamp-pill" href="${escapeHtml(tsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(sh.timestamp)} &#8599;</a>
              </div>
              <p class="dialog-sharing-speaker">${escapeHtml(sh.speaker)}</p>
              <p class="dialog-sharing-summary">${escapeHtml(sh.summary)}</p>
              ${renderDimensionsHtml(sh, "all")}
            </article>
          `;
        })
        .join("")}
    </div>
  `;

  if (!els.dialog.open) {
    els.dialog.showModal();
  }
  els.dialog.querySelector(".dialog-body").scrollTop = 0;

  const slug = video.filename.replace(/\.md$/, "");
  if (location.hash !== `#session=${slug}`) {
    history.replaceState(null, "", `#session=${slug}`);
  }
}

/* ==========================================================================
   View Switching & Events
   ========================================================================== */

function setView(viewName) {
  state.view = viewName;
  const isSessions = viewName === "sessions";
  els.tabSessions.classList.toggle("is-active", isSessions);
  els.tabSessions.setAttribute("aria-selected", String(isSessions));
  els.tabPointers.classList.toggle("is-active", !isSessions);
  els.tabPointers.setAttribute("aria-selected", String(!isSessions));
  els.sessionsView.hidden = !isSessions;
  els.pointersView.hidden = isSessions;
  renderActiveView();
}

function renderActiveView() {
  if (!state.data) return;
  if (state.view === "sessions") {
    renderSessions();
  } else {
    renderPointers();
  }
}

function wireEvents() {
  els.tabSessions.addEventListener("click", () => setView("sessions"));
  els.tabPointers.addEventListener("click", () => setView("pointers"));

  els.jumpPointersBtn.addEventListener("click", () => {
    setView("pointers");
    document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
  });

  document.querySelectorAll("[data-nav-view]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      setView(link.dataset.navView);
      document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
    });
  });

  els.trackFilters.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-track]");
    if (!btn) return;
    state.track = btn.dataset.track;
    els.trackFilters.querySelectorAll("[data-track]").forEach((el) => {
      const active = el === btn;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-pressed", String(active));
    });
    renderActiveView();
  });

  els.dimensionFilters.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-dimension]");
    if (!btn) return;
    state.dimension = btn.dataset.dimension;
    els.dimensionFilters.querySelectorAll("[data-dimension]").forEach((el) => {
      const active = el === btn;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-pressed", String(active));
    });
    renderPointers();
  });

  els.searchInput.addEventListener("input", () => {
    state.query = els.searchInput.value;
    renderActiveView();
  });

  els.resetFiltersBtn.addEventListener("click", () => {
    state.track = "all";
    state.dimension = "all";
    state.query = "";
    els.searchInput.value = "";
    els.trackFilters.querySelectorAll("[data-track]").forEach((el) => {
      const active = el.dataset.track === "all";
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-pressed", String(active));
    });
    els.dimensionFilters.querySelectorAll("[data-dimension]").forEach((el) => {
      const active = el.dataset.dimension === "all";
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-pressed", String(active));
    });
    renderActiveView();
  });

  els.toggleAllPointers.addEventListener("click", () => {
    const shouldExpand = els.toggleAllPointers.getAttribute("aria-expanded") !== "true";
    for (const d of els.pointersList.querySelectorAll(":scope > details")) {
      d.open = shouldExpand;
    }
    syncExpandAllButton();
  });

  els.pointersList.addEventListener(
    "toggle",
    (e) => {
      if (e.target.matches(".pointers-accordion > details")) {
        syncExpandAllButton();
      }
    },
    { capture: true }
  );

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-open-session]");
    if (!trigger) return;
    openSessionModal(trigger.dataset.openSession);
  });

  els.copyMdBtn.addEventListener("click", async () => {
    const video = (state.data?.videos || []).find((v) => v.id === state.activeSessionId);
    if (!video) return;
    try {
      const res = await fetch(video.markdown_path);
      const md = await res.text();
      await navigator.clipboard.writeText(md);
      els.copyMdBtn.textContent = "Copied!";
      setTimeout(() => {
        els.copyMdBtn.textContent = "Copy Markdown";
      }, 1800);
    } catch {
      els.copyMdBtn.textContent = "Copy failed";
    }
  });
}

function handleInitialHash() {
  const hash = location.hash || "";
  if (hash === "#pointers" || hash === "#pointers-view") {
    setView("pointers");
    return;
  }
  if (hash.startsWith("#session=")) {
    const slug = decodeURIComponent(hash.slice("#session=".length));
    const match = (state.data?.videos || []).find(
      (v) => v.filename.replace(/\.md$/, "") === slug || v.id === slug || v.date === slug
    );
    if (match) {
      openSessionModal(match.id);
    }
  }
}

async function init() {
  setupThemeToggle();
  setupScrollBarFallback();
  setupDialogFallbacks();
  wireEvents();

  try {
    const res = await fetch("data/summaries.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.data = await res.json();
    renderStats();
    renderActiveView();
    handleInitialHash();
  } catch (err) {
    els.resultStatus.textContent = "Failed to load summaries data.";
    els.sessionsGrid.innerHTML = `<div class="empty-state"><h2>Could not load summaries</h2><p>${escapeHtml(err.message)}</p></div>`;
  }
}

init();
