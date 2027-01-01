// Dependency-free regression checks for the 2026 Year in Review slideshow:
// verifies links from main, all 23-video citations/sharing indices, ARIA
// carousel structure, and interactive deck script behavior.
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const deckHtml = fs.readFileSync(path.join(root, 'year-in-review.html'), 'utf8');
const deckJs = fs.readFileSync(path.join(root, 'year-in-review.js'), 'utf8');
const archive = JSON.parse(fs.readFileSync(path.join(root, 'data/summaries.json'), 'utf8'));

test('main page links cleanly to the 2026 Year in Review slideshow', () => {
  const matches = indexHtml.match(/href="year-in-review\.html"/g) || [];
  assert.ok(matches.length >= 2, 'Expected header and hero links to year-in-review.html');
  assert.match(indexHtml, /class="nav-featured"[^>]*>2026 Year in Review<\/a>/);
});

test('slideshow markup implements accessible carousel and 10 named slides', () => {
  assert.match(deckHtml, /aria-roledescription="carousel"/);
  const slides = [...deckHtml.matchAll(/<article class="slide"[^>]*data-slide-id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(slides.length, 10);
  assert.deepEqual(slides, [
    'cover',
    'arc',
    'challenges',
    'products-ai',
    'products-platforms',
    'innovations',
    'work',
    'tracks',
    'cybersecurity',
    'archive'
  ]);
  for (let i = 1; i <= 10; i++) {
    assert.match(deckHtml, new RegExp(`aria-label="${i} of 10:`));
  }
  assert.match(deckHtml, /id="deck-announcer"[^>]*role="status"[^>]*aria-live="polite"/);
});

test('every session and sharing citation in year-in-review.html resolves in data/summaries.json', () => {
  const bySlug = new Map(archive.videos.map(v => [v.filename.replace(/\.md$/, ''), v]));
  const links = [...deckHtml.matchAll(/href="index\.html#session=([^"&]+)(?:&amp;sharing=(\d+))?"/g)];
  assert.ok(links.length >= 35, 'Expected rich source citations across slides');

  const citedSlugs = new Set();
  for (const [, slug, sharingIdx] of links) {
    assert.ok(bySlug.has(slug), `Unknown session slug cited in slideshow: ${slug}`);
    citedSlugs.add(slug);
    if (sharingIdx !== undefined) {
      const video = bySlug.get(slug);
      const idx = Number(sharingIdx);
      assert.ok(video.sharings[idx], `Invalid sharing index ${idx} for ${slug}`);
    }
  }

  // Every single one of the 23 videos in summaries.json must be cited in the static slides.
  for (const slug of bySlug.keys()) {
    assert.ok(citedSlugs.has(slug), `Video ${slug} is missing from static slideshow coverage`);
  }
});

test('year-in-review.js hydrates all 23 sessions, filters atlas, and resolves hashes', () => {
  const elements = new Map();
  const makeEl = (extra = {}) => ({
    innerHTML: '',
    textContent: '',
    hidden: false,
    disabled: false,
    open: false,
    scrollLeft: 0,
    clientWidth: 1000,
    offsetLeft: 0,
    offsetWidth: 1000,
    style: {},
    dataset: {},
    showModal() { this.open = true; },
    close() { this.open = false; },
    setAttribute() {},
    removeAttribute() {},
    focus() {},
    scrollTo({ left }) { this.scrollLeft = left; },
    addEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    ...extra
  });

  for (const match of deckHtml.matchAll(/\bid="([^"]+)"/g)) {
    elements.set(match[1], makeEl());
  }

  const fakeSlides = [
    'cover', 'arc', 'challenges', 'products-ai', 'products-platforms',
    'innovations', 'work', 'tracks', 'cybersecurity', 'archive'
  ].map((id, i) => makeEl({
    offsetLeft: i * 1000,
    offsetWidth: 1000,
    dataset: { slideId: id, markerName: id, slideTitle: `Title ${i + 1}` },
    querySelector() { return { textContent: `Summary for ${id}` }; }
  }));

  elements.get('deck-track').querySelectorAll = () => fakeSlides;

  const location = { hash: '' };
  const history = { replaceState(_a, _b, h) { location.hash = h; } };
  const document = {
    activeElement: null,
    fullscreenEnabled: false,
    documentElement: { dataset: { theme: 'dark' } },
    getElementById(id) { return elements.get(id) || null; },
    querySelectorAll() { return []; },
    addEventListener() {}
  };
  const windowObj = {
    matchMedia: () => ({ matches: true }),
    addEventListener() {}
  };

  const ctx = vm.createContext({
    document,
    window: windowObj,
    location,
    history,
    Intl,
    localStorage: { getItem() { return null; }, setItem() {} },
    requestAnimationFrame: fn => { fn(); return 1; },
    setTimeout,
    clearTimeout,
    archive
  });

  const code = deckJs.replace(/\ninitDeck\(\);\s*$/, '') + `
deckState.slides = document.getElementById('deck-track').querySelectorAll('.slide');
globalThis.deckApi = {
  deckState, buildMarkersAndOverview, hydrateFromArchive, renderAtlas,
  scrollToSlide, stepSlide, slideIndexFromHash, formatSlideNumber, esc
};
`;
  vm.runInContext(code, ctx);
  const { deckApi } = ctx;

  deckApi.buildMarkersAndOverview();
  assert.equal((elements.get('deck-markers').innerHTML.match(/class="deck-marker"/g) || []).length, 10);
  assert.equal((elements.get('overview-grid').innerHTML.match(/class="overview-item"/g) || []).length, 10);

  deckApi.hydrateFromArchive(archive);
  assert.equal(elements.get('deck-stat-videos').textContent, '23');
  assert.equal(elements.get('deck-stat-sharings').textContent, '115');
  assert.equal(elements.get('deck-stat-hours').textContent, '32.7h');
  assert.equal((elements.get('atlas-grid').innerHTML.match(/class="atlas-card"/g) || []).length, 23);

  deckApi.renderAtlas(archive.videos, 'Cybersecurity');
  assert.equal((elements.get('atlas-grid').innerHTML.match(/class="atlas-card"/g) || []).length, 7);
  assert.match(elements.get('atlas-count').textContent, /7 Cybersecurity sessions/);

  assert.equal(deckApi.slideIndexFromHash('#innovations'), 5);
  assert.equal(deckApi.slideIndexFromHash('#slide=7'), 6);
  assert.equal(deckApi.slideIndexFromHash('#unknown'), -1);

  deckApi.scrollToSlide(3, { instant: true, userInitiated: true });
  assert.equal(deckApi.deckState.settledIndex, 3);
  assert.equal(elements.get('deck-counter').textContent, '04 / 10');
  assert.equal(location.hash, '#products-ai');
  assert.match(elements.get('deck-announcer').textContent, /Slide 4 of 10/);

  deckApi.stepSlide(1);
  assert.equal(deckApi.deckState.settledIndex, 4);
  assert.equal(location.hash, '#products-platforms');
});
