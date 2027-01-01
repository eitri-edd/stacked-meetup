/* STACK Glass — 2026 Year in Review interactive slideshow controller.
   Uses native CSS scroll-snap as foundation, scrollend with debounced fallback,
   rAF-throttled live marker sync, URL hash deep links, and live summaries.json hydration. */

const $ = id => document.getElementById(id);
const TRACKS = ['Cybersecurity', 'AI', 'Data', 'Engineering', 'Platforms'];

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);

const slug = v => String(v.filename || '').replace(/\.md$/, '');
const trackClass = track => 'track-' + String(track).toLowerCase().replace(/[^a-z]/g, '');
const videoId = v => /^[A-Za-z0-9_-]{11}$/.test(v.id) ? v.id : '';
const thumbnailUrl = v => 'https://i.ytimg.com/vi/' + encodeURIComponent(videoId(v)) + '/hqdefault.jpg';
const readableDate = date => new Intl.DateTimeFormat('en-SG', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
}).format(new Date(date + 'T00:00:00Z'));

const displayTitle = v => {
  const title = String(v.title || '').replace(/^STACK Meetup\s*\[[^\]]+\]\s*[:–-]?\s*/i, '');
  return /^[A-Za-z]{3,9}\s+\d{4}$/.test(title) ? v.track + ' meetup — ' + title : title;
};

const deckState = {
  slides: [],
  settledIndex: 0,
  visualIndex: 0,
  pendingTarget: null,
  pendingStartScroll: null,
  hasInteracted: false,
  rafId: 0,
  debounceTimer: 0,
  archive: null,
  atlasTrack: 'all'
};

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function slideLeftOffset(track, slide) {
  return slide.offsetLeft - track.offsetLeft;
}

function nearestSlideIndex(track, slides) {
  if (!slides.length) return 0;
  const center = track.scrollLeft + track.clientWidth / 2;
  let bestIndex = 0;
  let bestDist = Infinity;
  for (let i = 0; i < slides.length; i++) {
    const slideCenter = slideLeftOffset(track, slides[i]) + slides[i].offsetWidth / 2;
    const dist = Math.abs(slideCenter - center);
    if (dist < bestDist) {
      bestDist = dist;
      bestIndex = i;
    }
  }
  return bestIndex;
}

function formatSlideNumber(index, total) {
  return String(index + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
}

function syncVisualUI(index) {
  const total = deckState.slides.length;
  if (!total) return;
  const clamped = Math.max(0, Math.min(total - 1, index));
  deckState.visualIndex = clamped;
  const slide = deckState.slides[clamped];
  const label = slide.dataset.markerName || slide.dataset.slideTitle || `Slide ${clamped + 1}`;

  $('deck-counter').textContent = formatSlideNumber(clamped, total);
  $('deck-chapter-crumb').textContent = String(clamped + 1).padStart(2, '0') + ' · ' + label;

  const progress = $('deck-progress-fill');
  if (progress) {
    progress.style.transform = `scaleX(${(clamped + 1) / total})`;
  }

  const markersEl = $('deck-markers');
  let activeMarker = null;
  document.querySelectorAll('#deck-markers .deck-marker').forEach((btn, i) => {
    if (i === clamped) {
      btn.setAttribute('aria-current', 'true');
      activeMarker = btn;
    } else {
      btn.removeAttribute('aria-current');
    }
  });

  if (markersEl && activeMarker && typeof markersEl.scrollTo === 'function' && markersEl.scrollWidth > markersEl.clientWidth) {
    const relativeLeft = activeMarker.offsetLeft - markersEl.offsetLeft;
    const targetLeft = relativeLeft - (markersEl.clientWidth - activeMarker.offsetWidth) / 2;
    markersEl.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion() ? 'instant' : 'smooth'
    });
  }

  document.querySelectorAll('#overview-grid .overview-item').forEach((btn, i) => {
    if (i === clamped) btn.setAttribute('aria-current', 'true');
    else btn.removeAttribute('aria-current');
  });
}

function syncNavButtons(index) {
  const total = deckState.slides.length;
  const atStart = index <= 0;
  const atEnd = index >= total - 1;
  const activeEl = document.activeElement;

  const prevDesktop = $('prev-slide');
  const nextDesktop = $('next-slide');
  const prevMobile = $('mobile-prev');
  const nextMobile = $('mobile-next');

  // Redirect focus to the opposite control before disabling a focused button.
  if (atStart && activeEl === prevDesktop && nextDesktop) nextDesktop.focus({ preventScroll: true });
  if (atEnd && activeEl === nextDesktop && prevDesktop) prevDesktop.focus({ preventScroll: true });
  if (atStart && activeEl === prevMobile && nextMobile) nextMobile.focus({ preventScroll: true });
  if (atEnd && activeEl === nextMobile && prevMobile) prevMobile.focus({ preventScroll: true });

  [prevDesktop, prevMobile].forEach(btn => { if (btn) btn.disabled = atStart; });
  [nextDesktop, nextMobile].forEach(btn => { if (btn) btn.disabled = atEnd; });
}

function updateUrlHash(index) {
  const slide = deckState.slides[index];
  if (!slide) return;
  const nextHash = '#' + (slide.dataset.slideId || `slide-${index + 1}`);
  if (location.hash !== nextHash) {
    history.replaceState(null, '', nextHash);
  }
}

function announceSlide(index) {
  const slide = deckState.slides[index];
  const announcer = $('deck-announcer');
  if (!slide || !announcer) return;
  const title = slide.dataset.slideTitle || slide.dataset.markerName || '';
  announcer.textContent = `Slide ${index + 1} of ${deckState.slides.length}${title ? ': ' + title : ''}`;
}

function handleSettledScroll(track) {
  // Ignore stale settle events at the exact scroll position where a new move was requested.
  if (
    deckState.pendingTarget !== null &&
    deckState.pendingStartScroll !== null &&
    Math.abs(track.scrollLeft - deckState.pendingStartScroll) < 2 &&
    nearestSlideIndex(track, deckState.slides) !== deckState.pendingTarget
  ) {
    return;
  }

  const index = nearestSlideIndex(track, deckState.slides);
  const changed = index !== deckState.settledIndex;

  deckState.pendingTarget = null;
  deckState.pendingStartScroll = null;
  deckState.settledIndex = index;

  syncVisualUI(index);
  syncNavButtons(index);
  updateUrlHash(index);

  if (changed && deckState.hasInteracted) {
    announceSlide(index);
  }
}

function scrollToSlide(targetIndex, { instant = false, userInitiated = true } = {}) {
  const track = $('deck-track');
  const total = deckState.slides.length;
  if (!track || !total) return;

  const clamped = Math.max(0, Math.min(total - 1, targetIndex));
  const slide = deckState.slides[clamped];
  const targetLeft = slideLeftOffset(track, slide);

  if (userInitiated) deckState.hasInteracted = true;

  if (Math.abs(track.scrollLeft - targetLeft) < 2) {
    deckState.pendingTarget = null;
    deckState.pendingStartScroll = null;
    const changed = clamped !== deckState.settledIndex;
    deckState.settledIndex = clamped;
    syncVisualUI(clamped);
    syncNavButtons(clamped);
    updateUrlHash(clamped);
    if (changed && userInitiated) announceSlide(clamped);
    return;
  }

  deckState.pendingTarget = clamped;
  deckState.pendingStartScroll = track.scrollLeft;
  syncVisualUI(clamped);

  const useInstant = instant || prefersReducedMotion();
  track.scrollTo({
    left: targetLeft,
    behavior: useInstant ? 'instant' : 'smooth'
  });

  if (useInstant) {
    handleSettledScroll(track);
  }
}

function stepSlide(delta) {
  const base = deckState.pendingTarget !== null ? deckState.pendingTarget : deckState.settledIndex;
  scrollToSlide(base + delta, { userInitiated: true });
}

function slideIndexFromHash(rawHash) {
  const clean = String(rawHash || '').replace(/^#/, '').trim().toLowerCase();
  if (!clean) return -1;
  const byId = deckState.slides.findIndex(s => (s.dataset.slideId || '').toLowerCase() === clean);
  if (byId >= 0) return byId;
  const match = clean.match(/^(?:slide[=-]?)?(\d+)$/);
  if (match) {
    const n = Number(match[1]) - 1;
    if (n >= 0 && n < deckState.slides.length) return n;
  }
  return -1;
}

function buildMarkersAndOverview() {
  const markersEl = $('deck-markers');
  const overviewEl = $('overview-grid');
  if (!markersEl || !overviewEl) return;

  markersEl.innerHTML = deckState.slides.map((slide, i) => {
    const name = slide.dataset.markerName || `Slide ${i + 1}`;
    const full = `Go to slide ${i + 1}: ${slide.dataset.slideTitle || name}`;
    return `<button type="button" class="deck-marker" data-goto="${i}" aria-label="${esc(full)}"${i === 0 ? ' aria-current="true"' : ''}>` +
      `<span class="deck-marker-dot" aria-hidden="true"></span>` +
      `<span class="deck-marker-label">${esc(name)}</span></button>`;
  }).join('');

  overviewEl.innerHTML = deckState.slides.map((slide, i) => {
    const title = slide.dataset.slideTitle || slide.dataset.markerName || `Slide ${i + 1}`;
    const subtitle = slide.querySelector('.slide-subtitle, .cover-lead')?.textContent?.trim() || '';
    const shortSub = subtitle.length > 110 ? subtitle.slice(0, 107) + '…' : subtitle;
    return `<button type="button" class="overview-item" data-overview-goto="${i}"${i === 0 ? ' aria-current="true"' : ''}>` +
      `<span>SLIDE ${String(i + 1).padStart(2, '0')} · ${esc(slide.dataset.markerName || '')}</span>` +
      `<strong>${esc(title)}</strong>` +
      `<small>${esc(shortSub)}</small></button>`;
  }).join('');
}

function renderAtlas(videos, activeTrack) {
  const filtered = activeTrack === 'all' ? videos : videos.filter(v => v.track === activeTrack);
  const grid = $('atlas-grid');
  const count = $('atlas-count');
  if (!grid) return;

  if (count) {
    count.textContent = activeTrack === 'all'
      ? `Showing all ${filtered.length} sessions`
      : `Showing ${filtered.length} ${activeTrack} session${filtered.length === 1 ? '' : 's'}`;
  }

  grid.innerHTML = filtered.map(v => {
    const href = 'index.html#session=' + encodeURIComponent(slug(v));
    return `<a class="atlas-card" href="${esc(href)}">` +
      `<span class="atlas-thumb"><img src="${thumbnailUrl(v)}" alt="" width="176" height="99" loading="lazy" decoding="async"></span>` +
      `<span class="atlas-info">` +
      `<span>${esc(v.track)} · ${esc(readableDate(v.date))}</span>` +
      `<strong>${esc(displayTitle(v))}</strong>` +
      `<span>${esc(v.duration)} · ${(v.sharings || []).length} sharings</span>` +
      `</span></a>`;
  }).join('');
}

function hydrateFromArchive(data) {
  deckState.archive = data;
  const videos = data.videos || [];
  const totalSharings = videos.reduce((sum, v) => sum + (v.sharings?.length || 0), 0);
  const totalHours = (videos.reduce((sum, v) => sum + (v.duration_seconds || 0), 0) / 3600).toFixed(1) + 'h';

  if ($('deck-stat-videos')) $('deck-stat-videos').textContent = String(videos.length);
  if ($('deck-stat-sharings')) $('deck-stat-sharings').textContent = String(totalSharings);
  if ($('deck-stat-hours')) $('deck-stat-hours').textContent = totalHours;
  if ($('cover-window')) {
    $('cover-window').textContent = `${data.window_label || '2026 Archive'} · ${videos.length} sessions · ${totalSharings} sharings · ${totalHours}`;
  }

  const counts = TRACKS.map(t => [t, videos.filter(v => v.track === t).length]);
  const max = Math.max(1, ...counts.map(x => x[1]));
  if ($('deck-track-bars')) {
    $('deck-track-bars').innerHTML = counts.map(([t, n]) =>
      `<div class="distribution-row ${trackClass(t)}"><span>${esc(t)}</span>` +
      `<span class="distribution-track"><span class="distribution-fill" style="width:${(n / max * 100).toFixed(1)}%"></span></span>` +
      `<strong>${n}</strong></div>`
    ).join('');
  }

  const filtersEl = $('atlas-filters');
  if (filtersEl) {
    filtersEl.innerHTML = [['all', videos.length], ...counts].map(([t, n]) =>
      `<button type="button" data-atlas-track="${esc(t)}" aria-pressed="${String(deckState.atlasTrack === t)}">` +
      `${esc(t === 'all' ? 'All' : t)} (${n})</button>`
    ).join('');
  }

  renderAtlas(videos, deckState.atlasTrack);
}

function setupTheme() {
  const toggle = $('theme-toggle');
  const label = $('theme-label');
  if (!toggle || !label) return;
  const sync = () => {
    const dark = document.documentElement.dataset.theme !== 'light';
    label.textContent = dark ? 'Light mode' : 'Dark mode';
    toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  toggle.addEventListener('click', () => {
    const current = document.documentElement.dataset.theme || 'dark';
    document.documentElement.dataset.theme = current === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('stack-glass-theme', document.documentElement.dataset.theme); } catch {}
    sync();
  });
  sync();
}

function setupFullscreen() {
  const btn = $('fullscreen-btn');
  const label = $('fullscreen-label');
  if (!btn) return;
  if (!document.fullscreenEnabled) {
    btn.hidden = true;
    return;
  }
  const sync = () => {
    const active = Boolean(document.fullscreenElement);
    if (label) label.textContent = active ? 'Exit' : 'Fullscreen';
    btn.setAttribute('aria-label', active ? 'Exit fullscreen presentation' : 'Enter fullscreen presentation');
  };
  btn.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {}
  });
  document.addEventListener('fullscreenchange', sync);
  sync();
}

function wireDeckEvents() {
  const track = $('deck-track');
  const overviewDialog = $('overview-dialog');

  // rAF-throttled live marker tracking while user directly scrolls/swipes.
  track.addEventListener('scroll', () => {
    if (deckState.pendingTarget === null && !deckState.rafId) {
      deckState.rafId = requestAnimationFrame(() => {
        deckState.rafId = 0;
        const idx = nearestSlideIndex(track, deckState.slides);
        if (idx !== deckState.visualIndex) {
          deckState.hasInteracted = true;
          syncVisualUI(idx);
        }
      });
    }

    // Debounced scroll settle fallback ONLY when native scrollend is unavailable.
    if (!('onscrollend' in window)) {
      clearTimeout(deckState.debounceTimer);
      deckState.debounceTimer = setTimeout(() => handleSettledScroll(track), 130);
    }
  }, { passive: true });

  if ('onscrollend' in window) {
    track.addEventListener('scrollend', () => handleSettledScroll(track));
  }

  document.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;

    if (btn.dataset.direction === 'previous') {
      stepSlide(-1);
      return;
    }
    if (btn.dataset.direction === 'next') {
      stepSlide(1);
      return;
    }
    if (btn.dataset.goto !== undefined) {
      scrollToSlide(Number(btn.dataset.goto), { userInitiated: true });
      return;
    }
    if (btn.dataset.overviewGoto !== undefined) {
      const idx = Number(btn.dataset.overviewGoto);
      if (overviewDialog?.open) overviewDialog.close();
      scrollToSlide(idx, { userInitiated: true });
      return;
    }
    if (btn.dataset.atlasTrack && deckState.archive) {
      deckState.atlasTrack = btn.dataset.atlasTrack;
      document.querySelectorAll('[data-atlas-track]').forEach(el => {
        el.setAttribute('aria-pressed', String(el.dataset.atlasTrack === deckState.atlasTrack));
      });
      renderAtlas(deckState.archive.videos || [], deckState.atlasTrack);
      return;
    }
  });

  $('overview-btn')?.addEventListener('click', () => {
    if (overviewDialog && !overviewDialog.open) overviewDialog.showModal();
  });
  $('close-overview')?.addEventListener('click', () => {
    if (overviewDialog?.open) overviewDialog.close();
  });
  overviewDialog?.addEventListener('click', event => {
    if (event.target === overviewDialog) overviewDialog.close();
  });

  // Keyboard navigation that respects native controls and form inputs.
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable) return;
    if (overviewDialog?.open) return;

    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault();
      stepSlide(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault();
      stepSlide(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      scrollToSlide(0, { userInitiated: true });
    } else if (event.key === 'End') {
      event.preventDefault();
      scrollToSlide(deckState.slides.length - 1, { userInitiated: true });
    } else if (event.key.toLowerCase() === 'g' && tag !== 'A' && tag !== 'BUTTON') {
      event.preventDefault();
      overviewDialog?.showModal();
    }
  });

  window.addEventListener('hashchange', () => {
    const idx = slideIndexFromHash(location.hash);
    if (idx >= 0 && idx !== deckState.settledIndex) {
      scrollToSlide(idx, { userInitiated: true });
    }
  });

  window.addEventListener('resize', () => {
    const slide = deckState.slides[deckState.settledIndex];
    if (slide) {
      track.scrollTo({ left: slideLeftOffset(track, slide), behavior: 'instant' });
    }
  });
}

async function initDeck() {
  const track = $('deck-track');
  if (!track) return;

  deckState.slides = [...track.querySelectorAll('.slide')];
  buildMarkersAndOverview();
  setupTheme();
  setupFullscreen();
  wireDeckEvents();

  // Initial sync stays silent in live region so page load is not interrupted.
  const initialIndex = slideIndexFromHash(location.hash);
  if (initialIndex > 0) {
    scrollToSlide(initialIndex, { instant: true, userInitiated: false });
  } else {
    syncVisualUI(0);
    syncNavButtons(0);
  }

  try {
    const res = await fetch('data/summaries.json');
    if (!res.ok) throw Error('HTTP ' + res.status);
    const data = await res.json();
    hydrateFromArchive(data);
  } catch (err) {
    const grid = $('atlas-grid');
    if (grid) {
      grid.innerHTML = `<p class="slide-subtitle">Could not load full session thumbnails (${esc(err.message)}). <a href="index.html">Open the full compendium ↗</a></p>`;
    }
  }
}

initDeck();
