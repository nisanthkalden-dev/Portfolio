
try {
  if (localStorage.getItem('nisanth-theme') === 'dark') {
    document.documentElement.dataset.mode = 'dark';
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', '#171515');
  }
} catch (e) {}

document.documentElement.classList.add('is-loading');

/* ------------------------------------------------------------------ *
 *  Clock
 * ------------------------------------------------------------------ */
(function initClock() {
  const t = document.getElementById('clockTime');
  const d = document.getElementById('clockDate');
  if (!t || !d) return;
  function paint() {
    const now = new Date();
    t.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
      .toLowerCase().replace(' ', '');
    d.textContent = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  paint();
  setInterval(paint, 15000);
})();

/* ------------------------------------------------------------------ *
 *  Loader
 * ------------------------------------------------------------------ */
(function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;
  const num = document.getElementById('ldCount');
  const pills = Array.prototype.slice.call(loader.querySelectorAll('.ld__pill'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let finished = false;
  let ready = 0.62;
  const FILL = 2000;
  let t0 = null, shown = 0;

  function unlock() {
    document.documentElement.classList.remove('is-loading');
    document.body.classList.add('ready');
    window.__loaderDone = true;
    try { dispatchEvent(new Event('loader:done')); } catch (e) {}
  }
  function remove() {
    if (loader.parentNode) loader.parentNode.removeChild(loader);
  }
  function finish() {
    if (finished) return;
    finished = true;
    loader.classList.add('out');
    setTimeout(unlock, 320);
    setTimeout(remove, 1500);
  }
  function paint(p) {
    loader.style.setProperty('--p', p.toFixed(3));
    pills.forEach(function (el, k) {
      el.classList.toggle('on', p >= k / 6 + 0.02 || p >= 1);
    });
  }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function tick(now) {
    if (t0 === null) t0 = now;
    const want = Math.min(ease(Math.min(1, (now - t0) / FILL)), ready);
    shown += (want - shown) * 0.5;
    if (want - shown < 0.002) shown = want;
    paint(shown);
    if (num) num.textContent = String(Math.round(shown * 100)).padStart(3, '0');
    if (shown < 1) requestAnimationFrame(tick);
    else setTimeout(finish, 500);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ready = Math.max(ready, 0.9); });
  } else {
    ready = 0.85;
  }
  if (document.readyState === 'complete') ready = 1;
  else addEventListener('load', function () { ready = 1; }, { once: true });
  setTimeout(function () { ready = 1; }, 2400);

  // if anything above fails, the page still opens
  setTimeout(function () {
    if (document.getElementById('loader')) {
      remove();
      document.documentElement.classList.remove('is-loading');
      document.body.classList.add('ready');
      window.__loaderDone = true;
      try { dispatchEvent(new Event('loader:done')); } catch (e) {}
    }
  }, 12000);

  if (reduced) {
    if (num) num.textContent = '100';
    paint(1);
    setTimeout(finish, 500);
  } else {
    paint(0);
    requestAnimationFrame(tick);
  }
})();

/* ------------------------------------------------------------------ *
 *  Header: mobile menu + active link
 * ------------------------------------------------------------------ */
function initHeader() {
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('siteNav');
  const brand = document.querySelector('.brand');
  if (!toggle || !nav) return;

  const close = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  const open = () => {
    nav.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
  };

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    nav.classList.contains('is-open') ? close() : open();
  });
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
  if (brand) brand.addEventListener('click', close);
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const sections = [...map.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((a) => a.removeAttribute('aria-current'));
          const link = map.get(entry.target.id);
          if (link) link.setAttribute('aria-current', 'page');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    sections.forEach((s) => io.observe(s));
  }
}

import * as THREE from 'three';

/* ------------------------------------------------------------------ *
 *  Data
 * ------------------------------------------------------------------ */

const PROJECTS = [
  {
    name: 'PL Mens Wear',
    src: 'assets/images/1.jpg',
    category: 'Fashion · E-commerce',
    summary: 'An editorial menswear storefront built around a cinematic campaign image and a calm, product-first layout.',
    description: 'PL Mens Wear is a modern menswear concept designed to feel like a lookbook rather than a catalogue. The full-bleed hero sets the tone, while restrained navigation and generous spacing keep the focus on the clothes and the story behind them.',
    highlights: [
      'Full-bleed editorial hero with a clear brand statement and dual calls to action',
      'Responsive navigation for home, collections, about, location and contact',
      'Product-led sections designed to stay readable and tactile on every screen size'
    ],
    stack: ['HTML', 'CSS', 'JavaScript']
  },
  {
    name: 'BMA Cakes',
    src: 'assets/images/2.jpg',
    category: 'Food · Ordering',
    summary: 'A bold, high-contrast bakery site that brings the menu, gallery, reviews and ordering into one warm experience.',
    description: 'BMA Cakes needed a website that felt as handmade as the cakes. The near-black canvas and warm yellow accents give the brand a confident voice, while the structure makes it easy to browse the menu, see recent work and place an order without hunting for the next step.',
    highlights: [
      'Responsive menu and product showcase with a persistent order call to action',
      'Interactive cart and real-time ordering flow, backed by Firebase',
      'Gallery, reviews and contact sections that keep the whole brand story together'
    ],
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Firebase'],
    links: [
      { label: 'Live site', href: 'https://bma-cakes.vercel.app/' },
      { label: 'Source code', href: 'https://github.com/nisanthkalden-dev/BMA-Cakes' }
    ]
  },
  {
    name: 'Digital Wedding Card',
    src: 'assets/images/3.jpg',
    category: 'Digital invitation',
    summary: 'A single, shareable invitation that carries the feeling of a printed card onto the screen.',
    description: "Made for A & N's wedding in Kanyakumari, this digital card pairs a deep burgundy backdrop with fine line work and restrained typography. Every detail is designed to feel intimate and considered, from the monogram to the date and location.",
    highlights: [
      'A focused, mobile-first invitation that opens beautifully from a shared link',
      'Bespoke line illustration and typographic treatment built entirely in the browser',
      'Lightweight layout with no dependencies, so it loads quickly on any device'
    ],
    stack: ['HTML', 'CSS', 'JavaScript']
  },
  {
    name: 'Developer Portfolio',
    src: 'assets/images/4.jpg',
    category: 'Personal portfolio',
    summary: 'A high-performance portfolio where type, motion and a dark interface do the talking.',
    description: 'Built to feel more like an editorial piece than a template, the portfolio brings together selected work, a personal story and a direct way to get in touch. The interface stays out of the way while the motion gives each section its own rhythm.',
    highlights: [
      'Custom dark UI with a consistent set of colour, type and spacing tokens',
      'Smooth micro-interactions and responsive layouts across mobile and desktop',
      'Direct contact paths and a structure that puts the work first'
    ],
    stack: ['HTML5', 'Modern CSS', 'JavaScript', 'Vercel'],
    links: [
      { label: 'Source code', href: 'https://github.com/nisanthkalden-dev/Portfolio' }
    ]
  },
  {
    name: 'Video Summarization',
    src: 'assets/images/5.jpg',
    category: 'AI · Video',
    summary: 'An AI pipeline that turns long videos into short, readable summaries.',
    description: 'The tool takes a video, extracts the audio and transcribes it with Whisper before applying NLP summarisation to pull out the important points. OpenCV handles the frame-level work, turning an hour of footage into something that can be scanned in minutes.',
    highlights: [
      'End-to-end flow from video input to transcript and condensed summary',
      'Whisper speech-to-text paired with NLTK for extractive summarisation',
      'OpenCV video processing and FFmpeg audio handling under the hood'
    ],
    stack: ['Python', 'Whisper', 'NLTK', 'OpenCV']
  },
  {
    name: 'Whisper Transcription',
    src: 'assets/images/6.jpg',
    category: 'AI · Audio',
    summary: 'A lightweight audio-to-text workflow built on OpenAI Whisper and FFmpeg.',
    description: 'Designed for long recordings, the workflow splits audio into manageable chunks, converts each one to mp3 and sends it through Whisper. The transcribed sections are then stitched back together into a clean, export-ready document.',
    highlights: [
      'Chunked audio pipeline that keeps long recordings manageable',
      'Whisper API transcription with FFmpeg handling format conversion',
      'Clean text output that is ready to edit, search or publish'
    ],
    stack: ['Python', 'OpenAI Whisper', 'FFmpeg']
  }
];

const ROLES = [
  'Full Stack Developer',
  'Frontend Engineer',
  'Backend Developer',
  'UI/UX Enthusiast'
];

const BG = '#F4F1EE';
const TOTAL = PROJECTS.length;

const clamp = (min, max, v) => Math.max(min, Math.min(max, v));
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ *
 *  Smooth scrolling (Lenis)
 * ------------------------------------------------------------------ */
let lenis = null;
if (!REDUCED && typeof window.Lenis !== 'undefined') {
  lenis = new window.Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
    infinite: false
  });

  lenis.on('scroll', () => {
    if (window.ScrollTrigger) ScrollTrigger.update();
  });

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') {
        e.preventDefault();
        lenis.scrollTo(0, { duration: 1.3 });
        return;
      }
      if (targetId) {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          lenis.scrollTo(targetEl, { offset: -60, duration: 1.3 });
        }
      }
    });
  });
}

const section = document.querySelector('.helix');
const stage   = document.querySelector('.stage');
const workEl  = document.querySelector('.work');
const gridEl  = document.querySelector('.grid');
const canvas  = document.querySelector('.gl');
const counter = document.querySelector('.counter');
const cue     = document.querySelector('.scroll-cue');
const note    = document.querySelector('.stage-note');
const lineTop = document.querySelector('.line-top');
const lineBottom = document.querySelector('.line-bottom');

/* ------------------------------------------------------------------ *
 *  Grid markup
 * ------------------------------------------------------------------ */

gridEl.innerHTML = PROJECTS.map((p, i) => `
  <button class="cell" type="button" data-project="${i}" aria-label="View ${p.name} project details">
    <span class="cell-in">
      <span class="cell-img">
        <img src="${p.src}" alt="" loading="lazy" draggable="false">
      </span>
      <span class="cell-cap">
        <span>${p.name}</span>
        <span class="cell-cap__end">${i + 1}/${TOTAL}<span class="cell-arrow" aria-hidden="true">↗</span></span>
      </span>
    </span>
  </button>
`).join('');

/* ------------------------------------------------------------------ *
 *  Project details
 * ------------------------------------------------------------------ */

const projectModal = document.getElementById('projectModal');
const projectModalClose = document.getElementById('projectModalClose');
const projectModalBody = document.getElementById('projectModalBody');
const projectModalPanel = projectModal?.querySelector('.project-modal__panel');
const projectModalImg = document.getElementById('projectModalImg');
const projectModalCategory = document.getElementById('projectModalCategory');
const projectModalIndex = document.getElementById('projectModalIndex');
const projectModalTitle = document.getElementById('projectModalTitle');
const projectModalSummary = document.getElementById('projectModalSummary');
const projectModalDescription = document.getElementById('projectModalDescription');
const projectModalHighlights = document.getElementById('projectModalHighlights');
const projectModalStack = document.getElementById('projectModalStack');
const projectModalLinks = document.getElementById('projectModalLinks');
const projectModalContact = document.getElementById('projectModalContact');
const projectModalNext = document.getElementById('projectModalNext');

let projectTrigger = null;

function fillProjectDetails(index) {
  const project = PROJECTS[index];
  if (!project) return;

  const readableIndex = String(index + 1).padStart(2, '0');
  const nextProject = PROJECTS[(index + 1) % TOTAL];

  projectModal.dataset.project = String(index);
  projectModalImg.src = project.src;
  projectModalImg.alt = `${project.name} project preview`;
  projectModalCategory.textContent = project.category;
  projectModalIndex.textContent = `${readableIndex} / ${String(TOTAL).padStart(2, '0')}`;
  projectModalTitle.textContent = project.name;
  projectModalSummary.textContent = project.summary;
  projectModalDescription.textContent = project.description;

  projectModalHighlights.innerHTML = project.highlights
    .map((item) => `<li>${item}</li>`)
    .join('');

  projectModalStack.innerHTML = project.stack
    .map((item) => `<li>${item}</li>`)
    .join('');

  if (project.links?.length) {
    projectModalLinks.innerHTML = project.links
      .map((link) => `
        <a class="project-modal__link" href="${link.href}" target="_blank" rel="noopener noreferrer">
          ${link.label}<span aria-hidden="true">↗</span>
        </a>
      `)
      .join('');
    projectModalLinks.hidden = false;
  } else {
    projectModalLinks.innerHTML = '';
    projectModalLinks.hidden = true;
  }

  projectModalContact.href =
    `mailto:nisanthkalden2003@gmail.com?subject=${encodeURIComponent(`Project enquiry — ${project.name}`)}`;

  projectModalNext.setAttribute('aria-label', `Next project: ${nextProject.name}`);
}

function resetProjectScroll() {
  requestAnimationFrame(() => {
    if (projectModalBody) projectModalBody.scrollTop = 0;
    if (projectModalPanel) projectModalPanel.scrollTop = 0;
  });
}

function openProject(index, trigger) {
  if (!projectModal || !Number.isInteger(index) || !PROJECTS[index]) return;

  fillProjectDetails(index);
  projectTrigger = trigger instanceof HTMLElement ? trigger : null;

  if (!projectModal.open) {
    if (lenis) lenis.stop();
    document.documentElement.classList.add('project-open');
    projectModal.showModal();
    requestAnimationFrame(() => projectModalClose?.focus({ preventScroll: true }));
  }

  resetProjectScroll();
}

function closeProject() {
  if (projectModal?.open) projectModal.close();
}

if (projectModal) {
  projectModalClose?.addEventListener('click', closeProject);

  projectModal.addEventListener('click', (event) => {
    if (event.target === projectModal) closeProject();
  });

  projectModal.addEventListener('close', () => {
    document.documentElement.classList.remove('project-open');
    if (lenis) lenis.start();

    if (projectTrigger?.isConnected) {
      projectTrigger.focus({ preventScroll: true });
    }
  });

  projectModalNext?.addEventListener('click', () => {
    const current = Number(projectModal.dataset.project || 0);
    fillProjectDetails((current + 1) % TOTAL);
    resetProjectScroll();
  });
}

gridEl.addEventListener('click', (event) => {
  const cell = event.target.closest('.cell');
  if (!cell || !gridEl.contains(cell)) return;
  openProject(Number(cell.dataset.project), cell);
});

/* ------------------------------------------------------------------ *
 *  Split the headline into characters
 * ------------------------------------------------------------------ */

document.querySelectorAll('.word').forEach(word => {
  const text = word.textContent.trim();
  word.setAttribute('aria-label', text);
  word.setAttribute('aria-hidden', 'true');
  word.textContent = '';
  [...text].forEach(ch => {
    const span = document.createElement('span');
    span.className = 'hl-ch';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = ch;
    word.appendChild(span);
  });
});

const chars = [...document.querySelectorAll('.hl-ch')];

/* ------------------------------------------------------------------ *
 *  Layout constants
 * ------------------------------------------------------------------ */

const PIN_VH = w => (w < 768 ? 2.5 : 6);
const camDist = w => (w < 768 ? 28 : w < 1200 ? 24 : 22);
const camFov  = w => (w < 768 ? 58 : w < 1200 ? 54 : 52);

const R = 12;
const TURNS = 2;
const PITCH = 28 / (2 * Math.PI * TURNS);
const BUMP_AT = 2 * Math.PI;
const SEG = Math.sqrt(R * R + PITCH * PITCH);
const LEN = 2 * Math.PI * TURNS * SEG;
const helixY = a => {
  const t = (a - BUMP_AT) / 2;
  return -16 + a * PITCH - 2.5 * Math.exp(-t * t);
};
const dY = a => {
  const t = (a - BUMP_AT) / 2;
  return (-2 * t * 2.5 * Math.exp(-t * t)) / 2;
};

const ASPECT = 568 / 812;
const CARD_W = 5.8;
const CARD_H = ASPECT * CARD_W;
const SPACING = 6.2;
const RIBBON_END = 400 / 600;
const EXTRA = (TOTAL - 9) * SPACING;
const GRID_FROM = ((0.5 * LEN + 55.4 + 10) / (LEN + 55.4)) * RIBBON_END;

const pinLen = () => innerHeight * PIN_VH(innerWidth);
const partLen = () => pinLen() * 0.45 + innerHeight * 0.5;

const progress = { value: 0 };

let stageH = innerHeight;
let gridTop = innerHeight * 374 / 825;
let halfW = 1;
let halfH = 1;
let ppu = 1;
let cw = 1;
let ch = 1;
let inView = true;
let ready = false;
let hovered = null;
let waveT = 0;

/* ------------------------------------------------------------------ *
 *  Hero intro + flip calendar
 * ------------------------------------------------------------------ */

if (!REDUCED) {
  gsap.set('.rv', { y: 26, opacity: 0 });
}

/* flip calendar: one desk-calendar page per role */
(function flipCalendar() {
  const cal = document.getElementById('cal');
  if (!cal) return;

  const bodyEl = cal.querySelector('.cal__body');
  const leaf = cal.querySelector('.cal__leaf');
  const under = cal.querySelector('[data-under]');
  const face = cal.querySelector('.cal__face');
  const measure = cal.querySelector('.cal__measure');
  const rings = cal.querySelector('.cal__rings');
  const n = ROLES.length;
  const HOLD = 2400;
  const FLIP = 1250;
  let i = 0;
  let timer = 0;
  let started = false;

  const paint = (page, k) => {
    page.querySelector('.cal__word').textContent = ROLES[k];
    page.querySelector('.cal__no').textContent =
      String(k + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
  };
  paint(face, 0);
  paint(under, 1);

  // size the page to the longest role, shrink it if the column is too narrow
  function fit() {
    cal.style.fontSize = '';
    const fs = parseFloat(getComputedStyle(cal).fontSize);
    let max = 0;
    ROLES.forEach(w => {
      measure.textContent = w;
      max = Math.max(max, measure.getBoundingClientRect().width);
    });
    const wEm = max / fs + 0.8 + 0.06;             // word + side padding
    bodyEl.style.setProperty('--cal-w', wEm.toFixed(3) + 'em');
    cal.style.setProperty('--cal-w', wEm.toFixed(3) + 'em');
    const h1 = cal.closest('h1');
    const avail = (h1 ? h1.getBoundingClientRect().width : innerWidth) - fs * 0.4;
    const need = wEm * fs;
    if (need > avail && avail > 0) cal.style.fontSize = Math.max(14, (fs * avail / need)).toFixed(2) + 'px';
    // spiral rings + punched holes, spaced roughly every 0.7em
    const count = Math.max(5, Math.round((wEm - 0.64) / 0.7) + 1);
    rings.innerHTML = '<i></i>'.repeat(count);
    cal.querySelectorAll('.cal__holes').forEach(h => { h.innerHTML = '<i></i>'.repeat(count); });
  }
  fit();
  document.fonts?.ready.then(fit);
  addEventListener('resize', () => { clearTimeout(fit._t); fit._t = setTimeout(fit, 120); });

  function flip() {
    if (document.hidden) { timer = setTimeout(flip, 600); return; }
    const next = (i + 1) % n;

    if (REDUCED) {
      i = next;
      paint(face, i);
      paint(under, (i + 1) % n);
      timer = setTimeout(flip, HOLD + 700);
      return;
    }

    const timing = { duration: FLIP, easing: 'cubic-bezier(.5,.05,.2,1)', fill: 'forwards' };

    // the front page fades out the moment the leaf is edge-on
    face.animate([
      { opacity: 1 },
      { opacity: 1, offset: 0.285 },
      { opacity: 0, offset: 0.295 },
      { opacity: 0 }
    ], { duration: FLIP, easing: 'linear', fill: 'forwards' });

    // the underside catches light over the top, then falls into shadow behind the stack
    cal.querySelector('.cal__rear').animate([
      { filter: 'brightness(1)' },
      { filter: 'brightness(1.02)', offset: 0.29 },
      { filter: 'brightness(.96)', offset: 0.45 },
      { filter: 'brightness(.9)' }
    ], { duration: FLIP, easing: 'linear', fill: 'forwards' });

    const turn = leaf.animate([
      { transform: 'translateZ(.004em) rotateX(0deg)' },
      { transform: 'translateZ(.004em) rotateX(352deg)' }
    ], timing);

    face.querySelector('.cal__shade').animate([
      { opacity: 0 },
      { opacity: 0.45, offset: 0.2 },
      { opacity: 0, offset: 0.275 },
      { opacity: 0 }
    ], { duration: FLIP, easing: 'linear', fill: 'forwards' });

    under.querySelector('.cal__shade').animate([
      { opacity: 0.7 },
      { opacity: 0 }
    ], { duration: FLIP * 0.9, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });

    turn.onfinish = () => {
      i = next;
      paint(face, i);                        // the leaf now shows what was underneath…
      leaf.getAnimations({ subtree: true }).forEach(a => a.cancel());
      cal.querySelectorAll('.cal__shade').forEach(sh => sh.getAnimations().forEach(a => a.cancel()));
      paint(under, (i + 1) % n);             // …and the next role waits below
      timer = setTimeout(flip, HOLD);
    };
  }

  const start = () => {
    if (started) return;
    started = true;
    timer = setTimeout(flip, 1400);
  };

  if (document.body.classList.contains('ready')) start();
  else addEventListener('intro:ready', start, { once: true });
})();

/* ------------------------------------------------------------------ *
 *  Light / dark theme + pull cord
 * ------------------------------------------------------------------ */

const $ = (s, r = document) => r.querySelector(s);   // (added for cord; reference uses same $)
const root = document.documentElement;
const reduced = REDUCED;   // alias for reference name `reduced`
const themeMeta = document.querySelector('meta[name="theme-color"]');
const cordToggle = document.getElementById('themeToggle');
const MODE_KEY = 'nisanth-theme';
const CORD_PULL = 30;

const getMode = () => (root.dataset.mode === 'dark' ? 'dark' : 'light');

function applyMode(mode) {
  if (mode === 'dark') root.dataset.mode = 'dark';
  else delete root.dataset.mode;

  if (themeMeta) {
    themeMeta.setAttribute('content', mode === 'dark' ? '#171515' : '#F4F1EE');
  }

  document.getElementById('cordHit')?.setAttribute('aria-checked', String(mode === 'dark'));   // (added; reference sets cordHit aria)

  if (cordToggle) {
    cordToggle.setAttribute('aria-checked', String(mode === 'dark'));
    cordToggle.setAttribute(
      'aria-label',
      mode === 'dark'
        ? 'Switch to light mode (pull the cord)'
        : 'Switch to dark mode (pull the cord)'
    );
  }

  try { localStorage.setItem(MODE_KEY, mode); } catch (e) {}
}

function setMode(mode, animate = true) {
  if (animate && !REDUCED && typeof document.startViewTransition === 'function') {
    document.startViewTransition(() => applyMode(mode));
    return;
  }
  applyMode(mode);
}

const toggleMode = () => setMode(getMode() === 'dark' ? 'light' : 'dark');
window.toggleMode = toggleMode;   // (added for cord)

applyMode(getMode());

if (cordToggle) {
  let dragging = false;
  let startY = 0;
  let pull = 0;
  let moved = false;
  let suppressClick = false;

  const setPull = value => {
    pull = Math.max(0, Math.min(72, value));
    cordToggle.style.setProperty('--pull', pull + 'px');
  };

  cordToggle.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragging = true;
    moved = false;
    startY = e.clientY;
    setPull(0);
    cordToggle.classList.add('is-dragging');
    try { cordToggle.setPointerCapture(e.pointerId); } catch (err) {}
  });

  cordToggle.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dy = e.clientY - startY;
    if (Math.abs(dy) > 3) moved = true;
    setPull(dy);
  });

  const release = e => {
    if (!dragging) return;
    dragging = false;
    cordToggle.classList.remove('is-dragging');

    const triggered = pull > CORD_PULL;
    setPull(0);

    if (triggered) {
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 450);
      toggleMode();
      try { navigator.vibrate?.(12); } catch (err) {}
    }

    try { cordToggle.releasePointerCapture(e.pointerId); } catch (err) {}
  };

  cordToggle.addEventListener('pointerup', release);
  cordToggle.addEventListener('pointercancel', release);

  cordToggle.addEventListener('click', e => {
    if (suppressClick) { suppressClick = false; return; }
    if (e.detail !== 0 && moved) return;
    toggleMode();
  });
}

/* ------------------------------------------------------------------ *
 *  My story
 * ------------------------------------------------------------------ */

// my story: you scroll the chapters naturally. The dot travels the line in step with the page, the year rolls back as each
// chapter reaches the middle of the screen, and (on larger screens) the clock tunnel behind the year turns with your scroll.
(() => {
  const sec = document.querySelector('.story'); if (!sec) return;
  const line = sec.querySelector('.story__line'), list = sec.querySelector('.story__list');
  const chs = [...list.querySelectorAll('.ch')], N = chs.length;
  const cols = [...sec.querySelectorAll('.dg__c')], when = sec.querySelector('.story__when'), count = sec.querySelector('.story__count');
  const dot = sec.querySelector('.story__dot'), rail = sec.querySelector('.story__rail'), cv = sec.querySelector('.story__bg'), ctx = cv.getContext('2d');
  const root = document.documentElement;
  let shownYear = '', shown = -1;
  const setYear = y => { if (y === shownYear) return; shownYear = y; String(y).split('').forEach((d, k) => cols[k] && cols[k].style.setProperty('--d', d)); };
  const show = i => {
    if (i === shown) return; shown = i;
    chs.forEach((c, k) => c.classList.toggle('on', k === i));
    setYear(chs[i].dataset.y); when.textContent = chs[i].dataset.when; count.textContent = String(i + 1).padStart(2, '0');
    sec.classList.toggle('is-now', i === 0);
    sec.dataset.ch = i;                                     // the backdrop light takes this chapter's colour
  };
  // ---- the tunnel ----
  let W = 0, H = 0, dpr = 1, rgb = '26,24,24';
  const size = () => { dpr = Math.min(1.5, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  const readRgb = () => { rgb = (getComputedStyle(root).getPropertyValue('--ink-rgb') || '26,24,24').trim(); };
  new MutationObserver(readRgb).observe(root, { attributes: true, attributeFilter: ['data-mode'] });
  const RINGS = 16, GAP = 340, FOCAL = 520, R = 620, TICKS = 60;
  const dust = Array.from({ length: 70 }, () => ({ a: Math.random() * Math.PI * 2, r: 120 + Math.random() * 760, z: Math.random() * RINGS * GAP, s: .6 + Math.random() * 1.4 }));
  function tunnel(p, t){
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const mob = W < 768, cx = W * .5, cy = H * .55, k = Math.min(W, H) / 900;
    const camZ = p * (N - 1) * GAP * 1.6 + t * 18;          // scrolling carries you deeper into the past; it drifts a little on its own too
    const spin = -p * Math.PI * 1.5 - t * .02;               // the dials wind backwards
    const len = RINGS * GAP;
    ctx.lineCap = 'round';
    for (let i = 0; i < RINGS; i++){
      let z = ((i * GAP - camZ) % len + len) % len + 60;     // distance in front of the camera, recycled
      const s = FOCAL / z * k, fog = Math.min(1, Math.max(0, (z - 260) / 1100)) * Math.max(0, 1 - z / len);   // fades out as it reaches you, so it never sits over the text
      if (fog <= .01) continue;
      const rr = R * s, rot = spin + i * .21;
      // the ring itself
      ctx.strokeStyle = `rgba(${rgb},${(fog * .12).toFixed(3)})`; ctx.lineWidth = Math.max(.5, 1.2 * s);
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      // the clock ticks, long ones on the hours: drawn as two batched paths per dial, not one stroke per tick
      const T = W < 768 ? 36 : TICKS, every = T / 12;
      for (const hour of [false, true]){
        const l = (hour ? 46 : 18) * s;
        ctx.beginPath();
        for (let j = 0; j < T; j++){
          if ((j % every === 0) !== hour) continue;
          const a = rot + j / T * Math.PI * 2, c = Math.cos(a), d = Math.sin(a);
          ctx.moveTo(cx + c * (rr - l), cy + d * (rr - l)); ctx.lineTo(cx + c * rr, cy + d * rr);
        }
        ctx.strokeStyle = `rgba(${rgb},${(fog * (hour ? .3 : .14)).toFixed(3)})`; ctx.lineWidth = Math.max(.5, (hour ? 3 : 1.4) * s); ctx.stroke();
      }
      // a single hand on each dial
      const ha = rot * 3 + i;
      ctx.strokeStyle = `rgba(${rgb},${(fog * .16).toFixed(3)})`; ctx.lineWidth = Math.max(.5, 2 * s);
      if (rr < Math.min(W, H) * .45){ ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * rr * .55, cy + Math.sin(ha) * rr * .55); ctx.stroke(); }
    }
    // dust drifting past
    for (const q of dust){
      const z = ((q.z - camZ * 1.1) % len + len) % len + 40, s = FOCAL / z * k, fog = Math.min(1, Math.max(0, (z - 300) / 900)) * Math.max(0, 1 - z / len);
      const a = q.a + spin * .3;
      ctx.fillStyle = `rgba(${rgb},${(fog * .35).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * q.r * s, cy + Math.sin(a) * q.r * s, Math.max(.4, q.s * s * 2.2), 0, Math.PI * 2); ctx.fill();
    }
  }

  // positions along the line, measured once (and again on resize), never during a scroll
  let firstY = 0, lastY = 0, endY = 0, listTop = 0, chTops = [];
  const measure = () => {
    listTop = list.offsetTop;
    chTops = chs.map(c => c.offsetTop);
    const mark = c => line.offsetTop * 0 + listTop + c.offsetTop + c.firstElementChild.offsetTop + 8;
    firstY = mark(chs[0]); lastY = mark(chs[N - 1]);
    const last = chs[N - 1]; endY = listTop + last.offsetTop + last.offsetHeight - parseFloat(getComputedStyle(last).paddingBottom);
    for (const el of [rail, sec.querySelector('.story__dtrack'), sec.querySelector('.story__ttrack')]){ el.style.setProperty('--r0', firstY + 'px'); el.style.setProperty('--rh', (endY - firstY) + 'px'); }
    if (innerWidth >= 768) size();
  };
  let raf = 0, p = -1, storyInView = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      storyInView = entries[0].isIntersecting;
      if (storyInView) q();
    }, { rootMargin: '200px 0px' }).observe(sec);
  }
  function update(){
    raf = 0;
    if (!storyInView) return;
    const lr = line.getBoundingClientRect(), mid = innerHeight * .5;
    // the dot sits wherever the middle of the screen falls on the line
    const y = Math.min(lastY, Math.max(firstY, mid - lr.top));
    const nextP = (y - firstY) / Math.max(1, lastY - firstY);
    if (Math.abs(nextP - p) < 0.0002) return;
    p = nextP;
    let i = 0; for (let k = 0; k < N; k++) if (lr.top + listTop + chTops[k] < mid + 40) i = k;
    sec.style.setProperty('--p', p.toFixed(4)); sec.style.setProperty('--warm', p.toFixed(3));
    sec.classList.toggle('at-start', p < .002);                // nothing travelled yet: no tail poking above the line
    show(i);
    if (innerWidth >= 768 && !reducedM && !root.classList.contains('lite')) tunnel(p, 0);
  }
  const reducedM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', q, { passive: true });
  addEventListener('resize', () => { measure(); q(); });
  new MutationObserver(() => { readRgb(); q(); }).observe(root, { attributes: true, attributeFilter: ['data-mode'] });
  readRgb(); measure(); show(0); update();
  document.fonts?.ready.then(() => { measure(); q(); });
  addEventListener('load', () => { measure(); q(); });
})();

/* ------------------------------------------------------------------ *
 *  Pinned intro
 * ------------------------------------------------------------------ */

const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
const introBits = [counter, note, cue].filter(Boolean);

function playIntro() {
  if (REDUCED) return;

  intro
    .to('.rv', {
      y: 0,
      opacity: 1,
      duration: 0.9,
      stagger: 0.09,
      ease: 'power3.out'
    }, 0.1)
    .to(chars, {
      yPercent: 0,
      opacity: 1,
      filter: 'blur(0px)',
      duration: 1.1,
      stagger: 0.05
    }, 0.1);

  if (introBits.length) {
    intro.to(introBits, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      stagger: 0.08
    }, 0.5);
  }

  if (counter) {
    intro.to(
      counter.querySelectorAll('.counter__k, .counter__n, .counter__rule, .counter__c'),
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out' },
      0.62
    );
  }
}

if (!REDUCED) {
  gsap.set(chars, { yPercent: 40, opacity: 0, filter: 'blur(12px)' });
  if (introBits.length) gsap.set(introBits, { opacity: 0, y: 8 });
  if (counter) {
    gsap.set(counter.querySelectorAll('.counter__k, .counter__n, .counter__rule, .counter__c'), {
      opacity: 0,
      y: 14
    });
  }
}

/* the loader owns the entrance: the hero plays as its curtain lifts */
let siteStarted = false;

function startSite() {
  if (siteStarted) return;
  siteStarted = true;

  playIntro();
  requestAnimationFrame(() => {
    if (lenis) lenis.resize();
    ScrollTrigger.refresh();
    ready = true;
  });
  document.body.classList.add('ready');   // (added)
  dispatchEvent(new Event('intro:ready'));   // (added; cord waits for this)
}

if (window.__loaderDone || !document.getElementById('loader')) {
  startSite();
} else {
  const loaderSafety = setTimeout(() => {
    const stuck = document.getElementById('loader');
    if (stuck) stuck.remove();
    document.documentElement.classList.remove('is-loading');
    startSite();
  }, 12000);
  window.addEventListener('loader:done', () => {
    clearTimeout(loaderSafety);
    startSite();
  }, { once: true });
}

/* ------------------------------------------------------------------ *
 *  WebGL
 * ------------------------------------------------------------------ */

let renderer, scene, camera;
let ribbonMeshes = [];
const clock = { last: performance.now() };

function makeTexture(project) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 716;
  const ctx = c.getContext('2d');

  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, c.width, c.height);

  const img = new Image();
  img.decoding = 'async';
  img.src = project.src;
  const draw = () => {
    const scale = Math.max(c.width / img.width, c.height / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
    tex.needsUpdate = true;
  };
  img.addEventListener('load', draw, { once: true });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.anisotropy = 4;
  return tex;
}

const ribbonVert = `
  varying vec2 vUv;
  varying float vFacing;

  void main() {
    vUv = uv;
    vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
    vFacing = dot(normalize(vec3(wp.x, 0.0, wp.z)), normalize(cameraPosition - wp));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ribbonFrag = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vFacing;

  void main() {
    if (uOpacity <= 0.001) discard;
    vec2 uv = vFacing >= 0.0 ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec4 tex = texture2D(uMap, uv);
    gl_FragColor = vec4(tex.rgb, tex.a * uOpacity);
    #include <colorspace_fragment>
  }
`;

const gridFrag = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform vec2 uSize;
  uniform float uRadius;
  varying vec2 vUv;

  void main() {
    if (uOpacity <= 0.001) discard;
    vec2 p = (vUv - 0.5) * uSize;
    vec2 b = uSize * 0.5 - uRadius;
    float d = length(max(abs(p) - b, 0.0)) - uRadius;
    if (d > 0.0) discard;
    vec4 tex = texture2D(uMap, vUv);
    gl_FragColor = vec4(tex.rgb, tex.a * uOpacity);
    #include <colorspace_fragment>
  }
`;

const gridVert = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

function initThree() {
  renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setClearAlpha(0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(camFov(innerWidth), innerWidth / innerHeight, 0.1, 200);
  camera.position.set(0, 0, camDist(innerWidth));
  camera.lookAt(0, 0, 0);

  PROJECTS.forEach(project => {
    const texture = makeTexture(project);
    const geometry = new THREE.PlaneGeometry(1, 1, 116, 1);

    const uv = geometry.attributes.uv;
    for (let row = 0; row < 2; row++) {
      for (let k = 0; k <= 116; k++) {
        const idx = row * 117 + k;
        uv.setXY(idx, 1 - k / 116, row === 0 ? 0 : 1);
      }
    }
    uv.needsUpdate = true;

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: texture },
        uOpacity: { value: 1 }
      },
      vertexShader: ribbonVert,
      fragmentShader: ribbonFrag,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    mesh.userData = {
      hover: 1,
      target: 1,
      texture,
      pos: 0,
      visible: false
    };
    scene.add(mesh);
    ribbonMeshes.push(mesh);
  });

  canvas.style.opacity = '1';

  canvas.addEventListener('click', () => {
    const index = hovered ? ribbonMeshes.indexOf(hovered) : -1;
    if (index < 0) return;
    openProject(index, gridEl.querySelector(`.cell[data-project="${index}"]`));
  });

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisibility);

  const io = new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
  }, { rootMargin: '100% 0px' });
  io.observe(section);

  gsap.ticker.add(tick);
  renderer.render(scene, camera);
}

/* ------------------------------------------------------------------ *
 *  Ribbon geometry
 * ------------------------------------------------------------------ */

const _T = new THREE.Vector3();

function updateRibbon(mesh, pos, r, ribbonOpacity) {
  const attr = mesh.geometry.attributes.position;

  const start = pos + CARD_W / 2 - CARD_W / 2;
  const midAngle = (start + CARD_W / 2) / SEG;
  const mid = new THREE.Vector3(
    R * Math.cos(midAngle),
    helixY(midAngle),
    R * Math.sin(midAngle)
  );

  for (let k = 0; k <= 116; k++) {
    const t = k / 116;
    const a = (start + t * CARD_W) / SEG;

    const cx = R * Math.cos(a);
    const cy = helixY(a);
    const cz = R * Math.sin(a);

    // Tangent
    _T.set(-R * Math.sin(a), PITCH - dY(a), R * Math.cos(a)).normalize();

    // Normal, tilted toward the camera
    let nx = _T.y * Math.sin(a);
    let ny = _T.z * Math.cos(a) - _T.x * Math.sin(a);
    let nz = -_T.y * Math.cos(a);
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    ny += 0.6;
    const nl2 = Math.hypot(nx, ny, nz) || 1;
    nx /= nl2; ny /= nl2; nz /= nl2;

    const half = CARD_H / 2;

    // Bottom row (0), top row (117)
    attr.setXYZ(k,
      cx - mid.x - nx * half,
      cy - mid.y - ny * half,
      cz - mid.z - nz * half
    );
    attr.setXYZ(117 + k,
      cx - mid.x + nx * half,
      cy - mid.y + ny * half,
      cz - mid.z + nz * half
    );
  }

  attr.needsUpdate = true;
  mesh.position.copy(mid);
  mesh.scale.setScalar(mesh.userData.hover);
  mesh.visible = ribbonOpacity > 0.001 && r < 1 && pos > 0 && pos < LEN;
  mesh.material.uniforms.uOpacity.value = ribbonOpacity;
}

/* ------------------------------------------------------------------ *
 *  Grid cards
 * ------------------------------------------------------------------ */

let gridCards = [];
const _entry = new THREE.Vector3();
const _slot = new THREE.Vector3();

function buildGridCards() {
  gridCards.forEach(card => {
    scene.remove(card.mesh);
    card.mesh.geometry.dispose();
    card.mesh.material.dispose();
  });
  gridCards = [];

  const rects = [...document.querySelectorAll('.cell-img')].map(el => el.getBoundingClientRect());
  const stageRect = stage.getBoundingClientRect();
  const fov = camFov(innerWidth);
  const dist = camDist(innerWidth);
  ppu = innerHeight / (2 * Math.tan(fov * Math.PI / 360) * dist);
  halfH = Math.tan(fov * Math.PI / 360) * dist;
  halfW = (innerWidth / innerHeight) * halfH;

  // Use the measured image box of the first cell, all cells share it.
  const first = rects[0];
  if (!first) return;
  cw = first.width / ppu;
  ch = first.height / ppu;

  rects.forEach((rect, i) => {
    const texture = ribbonMeshes[i].userData.texture;
    const geometry = new THREE.PlaneGeometry(cw, ch, 20, 12);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: texture },
        uOpacity: { value: 0 },
        uSize: { value: new THREE.Vector2(cw, ch) },
        uRadius: { value: 4 / ppu }
      },
      vertexShader: gridVert,
      fragmentShader: gridFrag,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.visible = false;
    mesh.renderOrder = 2;
    scene.add(mesh);

    // Measure inside the stage so the slots line up once the stage is pinned.
    const slot = new THREE.Vector3(
      (rect.left + rect.width / 2 - innerWidth / 2) / ppu,
      (innerHeight / 2 - (rect.top - stageRect.top + rect.height / 2)) / ppu,
      0
    );

    gridCards.push({
      mesh,
      slot,
      geometry,
      material,
      amt: 0,
      lastAmt: -1,
      wasFlying: false
    });
  });
}

function entryFor(i, slot) {
  const col = i % 3;
  const row = Math.floor(i / 3);

  if (col === 0) {
    _entry.set(-halfW - 2 * cw, slot.y, 0);
  } else if (col === 2) {
    _entry.set(halfW + 2 * cw, slot.y, 0);
  } else if (row === 0) {
    _entry.set(slot.x, halfH + 2 * ch, 0);
  } else {
    _entry.set(slot.x, slot.y - 2 * halfH, 0);
  }
  return _entry;
}

let lastLines = '', lastDom = '', lastCanvasPE = '';
function updateGrid(dt, p) {
  const g = clamp(0, 1, (p - GRID_FROM) / (1 - GRID_FROM));
  const lines = clamp(0, 1, (g - 0.5) / 0.35);
  const dom = clamp(0, 1, (g - 0.9) / 0.1);

  const linesStr = lines.toFixed(3);
  const domStr = dom.toFixed(3);
  if (linesStr !== lastLines) {
    lastLines = linesStr;
    workEl.style.setProperty('--line-amt', linesStr);
  }
  if (domStr !== lastDom) {
    lastDom = domStr;
    workEl.style.setProperty('--dom', domStr);
  }

  waveT += 1.08 * dt;

  gridCards.forEach((card, i) => {
    const n = clamp(0, 1, (g - 0.08 * i) / 0.4);
    const e = 1 - Math.pow(1 - n, 3);
    const flying = n > 0 && n < 1;

    const entry = entryFor(i, card.slot);
    card.mesh.position.lerpVectors(entry, card.slot, e);
    card.mesh.scale.setScalar(1);
    card.mesh.visible = g > 0.0001 && dom < 0.999;
    card.material.uniforms.uOpacity.value = 1 - dom;

    if (flying) {
      card.amt = Math.min(1, card.amt + 1.8 * dt);
      card.wasFlying = true;
    } else if (card.wasFlying) {
      card.amt = Math.max(0, card.amt - 0.72 * dt);
    }

    if (card.amt > 0.0005) {
      const pos = card.geometry.attributes.position;
      const col = i % 3;

      for (let v = 0; v < pos.count; v++) {
        const x = pos.getX(v);
        const y = pos.getY(v);
        const down = (ch / 2 - y) / ch;
        const across = (x + cw / 2) / cw;
        const s = col === 1 ? down : (across + down) / 2;
        const z = card.amt * s * Math.sin(s * Math.PI * 0.9 - 2 * waveT) * cw * 0.12;
        pos.setZ(v, z);
      }
      pos.needsUpdate = true;
      card.lastAmt = card.amt;
    } else if (card.lastAmt !== 0) {
      const pos = card.geometry.attributes.position;
      for (let v = 0; v < pos.count; v++) pos.setZ(v, 0);
      pos.needsUpdate = true;
      card.lastAmt = 0;
      card.amt = 0;
    }
  });

  const nextPE = p < RIBBON_END && dom < 0.999 ? 'auto' : 'none';
  if (nextPE !== lastCanvasPE) {
    lastCanvasPE = nextPE;
    canvas.style.pointerEvents = nextPE;
  }

  if (dom >= 0.999 && hovered) {
    hovered.userData.target = 1;
    hovered = null;
    canvas.style.cursor = '';
  }
}

/* ------------------------------------------------------------------ *
 *  Pointer / hover
 * ------------------------------------------------------------------ */

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(10, 10);

function onPointerMove(e) {
  pointer.x = (e.clientX / innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / innerHeight) * 2 + 1;
}

function updateHover(dt) {
  if (!camera || progress.value >= RIBBON_END) return;

  raycaster.setFromCamera(pointer, camera);
  const candidates = ribbonMeshes.filter(m => m.visible);
  const hits = candidates.length ? raycaster.intersectObjects(candidates, false) : [];
  const next = hits.length ? hits[0].object : null;

  if (next !== hovered) {
    if (hovered) hovered.userData.target = 1;
    hovered = next;
    if (hovered) hovered.userData.target = 1.12;
    canvas.style.cursor = hovered ? 'pointer' : '';
  }

  const k = 1 - Math.pow(0.001, dt);
  ribbonMeshes.forEach(mesh => {
    mesh.userData.hover += (mesh.userData.target - mesh.userData.hover) * k;
  });
}

/* ------------------------------------------------------------------ *
 *  Scroll engine
 * ------------------------------------------------------------------ */

let pinTrigger = null;
let partTrigger = null;

function layout() {
  if (REDUCED) {
    stage.style.height = 'auto';
    workEl.style.position = 'relative';
    workEl.style.top = 'auto';
    workEl.style.marginTop = '0';
    section.style.height = 'auto';
    gridEl.style.setProperty('--line-amt', '1');
    gridEl.style.setProperty('--dom', '1');
    workEl.style.setProperty('--line-amt', '1');
    workEl.style.setProperty('--dom', '1');
    canvas.style.display = 'none';
    return;
  }

  const vh = innerHeight;
  const vw = innerWidth;

  gridTop = vw < 768 ? vh * 0.3 : vh * 374 / 825;
  stage.style.setProperty('--grid-top', gridTop + 'px');
  workEl.style.setProperty('--grid-top', gridTop + 'px');

  const workH = workEl.offsetHeight;
  stageH = Math.max(vh, gridTop + workH + vw * 50 / 1440);
  stage.style.setProperty('--stage-h', stageH + 'px');

  section.style.height = (pinLen() + stageH) + 'px';

  if (renderer) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.fov = camFov(vw);
    camera.position.z = camDist(vw);
    camera.updateProjectionMatrix();
  }

  if (ScrollTrigger) ScrollTrigger.refresh();

  if (renderer) buildGridCards();
}

function buildScroll() {
  if (REDUCED) return;

  pinTrigger = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: () => '+=' + pinLen(),
    pin: stage,
    pinSpacing: false,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: self => { progress.value = self.progress; }
  });

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  tl.to(lineTop, { x: () => innerWidth, duration: 1 }, 0)
    .to(lineBottom, { x: () => -innerWidth, duration: 1 }, 0);

  if (counter) {
    // immediateRender off: the loader intro owns the initial reveal, this tween
    // only clears the index out of the way once the stage starts moving.
    tl.fromTo(counter, { opacity: 1 }, { opacity: 0, duration: 0.12, immediateRender: false }, 0);
  }
  if (cue) tl.to(cue, { opacity: 0, duration: 0.15 }, 0);
  if (note) tl.to(note, { opacity: 0, duration: 0.3 }, 0);

  partTrigger = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: () => '+=' + partLen(),
    scrub: 0.6,
    animation: tl,
    invalidateOnRefresh: true
  });
}

/* ------------------------------------------------------------------ *
 *  Tick
 * ------------------------------------------------------------------ */

function tick(time, deltaTime) {
  if (!ready || !renderer || !inView || document.hidden) return;

  const dt = Math.min(deltaTime / 1000, 0.05);
  const p = progress.value;

  updateHover(dt);

  const r = Math.min(1, p / RIBBON_END);
  const lead = r * (LEN + 55.4 + EXTRA) - 55.4 - EXTRA + 25;
  const ribbonOpacity = p < 0.004 ? 0 : 1;

  ribbonMeshes.forEach((mesh, i) => {
    const pos = lead + SPACING * i;
    mesh.userData.pos = pos;
    updateRibbon(mesh, pos, r, ribbonOpacity);
  });

  updateGrid(dt, p);

  renderer.render(scene, camera);
}

/* ------------------------------------------------------------------ *
 *  Resize
 * ------------------------------------------------------------------ */

let resizeQueued = false;
function onResize() {
  if (resizeQueued) return;
  resizeQueued = true;
  requestAnimationFrame(() => {
    resizeQueued = false;
    layout();
  });
}

function onVisibility() {
  if (!document.hidden) clock.last = performance.now();
}

/* ------------------------------------------------------------------ *
 *  Boot
 * ------------------------------------------------------------------ */

if (!REDUCED) {
  initThree();
  buildScroll();
}
layout();

if (!REDUCED) {
  // Paint once with the initial progress.
  progress.value = pinTrigger ? pinTrigger.progress : 0;
}

/* ---------- Pull cord: verlet rope you can grab, swing and pull ----------
   The rope hangs from above the top edge. Pulling it past the switch's spring travel
   clicks the switch (toggles the mode) the way a ceiling pull-cord does; letting go
   lets the spring snap the cord back up and the rope settles under gravity. */
(function pullCord(){
  const wrap = $('#cord'), cv = $('.cord__cv', wrap), hit = $('#cordHit');
  const ctx = cv.getContext('2d');
  const N = 26;                         // segments
  const G = 4600;                       // gravity, px/s² (tuned so a ~30 cm cord swings at a lifelike ~1.2 s period)
  const STEP = 1 / 120;                 // fixed physics step
  const ITER = 16;                      // constraint passes
  let dpr = 1, W = 300, H = 500;
  let L = 220, EXT_MAX = 46, HIDDEN = 70, seg = 10, ax = 200, thick = 3.2, knobS = 1;
  let pts = [];                         // {x,y,px,py,w}
  let ext = 0, extV = 0, armed = true;
  let grab = -1, grabOff = { x:0, y:0 }, target = null, ptr = null, ptrPrev = null;
  let downAt = 0, downPos = null, moved = 0;
  let acc = 0, lastT = 0, t = 0;
  let dropped = false, live = false;

  function layout(){
    const rem = parseFloat(getComputedStyle(root).fontSize) || 16;
    const vw = innerWidth, vh = innerHeight;
    let offset;                          // anchor distance from the viewport's right edge
    if (vw >= 1024){ offset = 4.25 * rem; L = Math.min(270, Math.max(190, vh * .3)); EXT_MAX = 72; thick = 3.7; knobS = 1.3; }
    else if (vw >= 640){ offset = 5.9 * rem; L = Math.min(220, Math.max(160, vh * .2)); EXT_MAX = 62; thick = 3.4; knobS = 1.2; }
    else { offset = 5.7 * rem; L = 70; EXT_MAX = 54; thick = 3.1; knobS = 1.1; }
    HIDDEN = EXT_MAX + 18;
    W = Math.min(vw, 340);
    H = Math.round(L + EXT_MAX + 170);
    wrap.style.height = H + 'px';
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    // small screens: hang just left of the local-time badge
    const ck = document.querySelector('.hdr .clock, .site-head .clock-chip');
    if (ck && ck.offsetWidth){
      // desktop: hang right beside the local-time badge; small screens: near the right edge (over the badge is fine)
      offset = vw >= 1200 ? Math.max(1.2 * rem, vw - ck.getBoundingClientRect().right - 1.4 * rem) : 2.4 * rem;
    }
    const newAx = W - offset;
    const total = L + HIDDEN;
    seg = total / N;
    if (!pts.length){
      for (let i = 0; i <= N; i++){
        const x = newAx, y = -HIDDEN + i * seg;
        pts.push({ x, y, px: x, py: y, w: i === 0 ? 0 : i === N ? .28 : 1 });
      }
    } else {
      const dx = newAx - ax;
      for (const p of pts){ p.x += dx; p.px += dx; }
    }
    ax = newAx;
  }

  /* ----- physics ----- */
  function step(dt){
    if (!dropped) return;
    t += dt;
    // switch spring (anchor travel) — free when nobody is pulling
    if (grab < 0){
      const K = 760, C = 21;
      extV += (-K * ext - C * extV) * dt;
      ext += extV * dt;
    }
    if (ext > EXT_MAX * .8 && armed && live){ armed = false; toggleMode(); try { navigator.vibrate?.(12); } catch (e) {} }
    if (ext < EXT_MAX * .22) armed = true;

    const a = pts[0];
    a.x = a.px = ax; a.y = a.py = -HIDDEN + ext;

    const wind = reduced ? 0 : (Math.sin(t * .63) * 16 + Math.sin(t * 1.71 + 1.3) * 7);
    const damp = grab >= 0 ? .992 : .9875;
    for (let i = 1; i <= N; i++){
      if (i === grab) continue;
      const p = pts[i];
      const vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp;
      p.px = p.x; p.py = p.y;
      p.x += vx + wind * dt * dt * (i / N);
      p.y += vy + G * dt * dt;
    }
    if (grab >= 0 && target){
      const g = pts[grab];
      g.px = g.x; g.py = g.y;
      g.x = target.x; g.y = target.y;
    }
    for (let k = 0; k < ITER; k++){
      for (let i = 0; i < N; i++){
        const p1 = pts[i], p2 = pts[i + 1];
        const w1 = (i === grab) ? 0 : p1.w, w2 = (i + 1 === grab) ? 0 : p2.w;
        const sw = w1 + w2; if (!sw) continue;
        const dx = p2.x - p1.x, dy = p2.y - p1.y;
        const d = Math.hypot(dx, dy) || 1e-6;
        const diff = (d - seg) / d / sw;
        p1.x += dx * diff * w1; p1.y += dy * diff * w1;
        p2.x -= dx * diff * w2; p2.y -= dy * diff * w2;
      }
    }
    // keep the knob inside the drawing area
    for (let i = 1; i <= N; i++){
      const p = pts[i];
      if (p.x < 14){ p.x = 14; } else if (p.x > W - 14){ p.x = W - 14; }
      if (p.y > H - 46){ p.y = H - 46; }
    }
  }

  // while dragging: the pointer sets the grabbed point; the switch spring gives way
  function updateDrag(){
    if (grab < 0 || !ptr) return;
    let tx = ptr.x - grabOff.x, ty = ptr.y - grabOff.y;
    const bx = ax, by = -HIDDEN;
    const reach = grab * seg;                         // rope length from switch to grabbed point
    let dx = tx - bx, dy = ty - by, d = Math.hypot(dx, dy) || 1e-6;
    let need = d - reach;
    if (need > EXT_MAX){                              // past the end stop: heavy rubbery resistance
      const over = need - EXT_MAX;
      const allowed = reach + EXT_MAX + over * .14 / (1 + over / 160);
      tx = bx + dx / d * allowed; ty = by + dy / d * allowed;
      need = EXT_MAX;
    }
    const targetExt = Math.max(0, need);
    const prevExt = ext;
    ext += (targetExt - ext) * .55;
    extV = (ext - prevExt) * 60;
    target = { x: Math.max(14, Math.min(W - 14, tx)), y: Math.min(H - 46, ty) };
  }

  /* ----- input ----- */
  const local = e => { const r = wrap.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function startDrag(e_, i_){ wake(); return startDrag_(e_, i_); }
  function startDrag_(e, idx){
    grab = idx;
    const p = local(e), g = pts[idx];
    grabOff = { x: p.x - g.x, y: p.y - g.y };
    ptr = ptrPrev = p; target = { x: g.x, y: g.y };
    downAt = performance.now(); downPos = p; moved = 0;
    wrap.classList.add('dragging');
    addEventListener('pointermove', onMove, { passive: false });
    addEventListener('pointerup', endDrag);
    addEventListener('pointercancel', endDrag);
  }
  function onMove(e){
    if (grab < 0) return;
    e.preventDefault();
    ptrPrev = ptr; ptr = local(e);
    moved = Math.max(moved, Math.hypot(ptr.x - downPos.x, ptr.y - downPos.y));
  }
  function endDrag(){
    if (grab < 0) return;
    const g = pts[grab];
    // fling: carry the hand's last velocity into the rope
    if (ptr && ptrPrev){
      const vx = (ptr.x - ptrPrev.x), vy = (ptr.y - ptrPrev.y);
      g.px = g.x - vx * .5; g.py = g.y - vy * .5;
    }
    const tap = moved < 6 && performance.now() - downAt < 300;
    grab = -1; target = null; ptr = ptrPrev = null;
    wrap.classList.remove('dragging');
    removeEventListener('pointermove', onMove);
    removeEventListener('pointerup', endDrag);
    removeEventListener('pointercancel', endDrag);
    if (tap) tug();
  }
  // a quick tug (tap, click or keyboard) yanks the cord just past the click point
  function tug(){ wake(); extV = EXT_MAX * 44; pts[N].px = pts[N].x + 1.5; }

  hit.addEventListener('pointerdown', e => {
    if (!dropped) return;
    e.preventDefault();
    try { hit.setPointerCapture(e.pointerId); } catch (_) {}
    startDrag(e, N);
  });
  hit.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); tug(); } });
  hit.addEventListener('click', e => e.preventDefault());

  // desktop: the rope itself can be grabbed anywhere along its length
  document.addEventListener('pointerdown', e => {
    if (!dropped || e.pointerType !== 'mouse' || e.button !== 0 || grab >= 0 || e.target === hit) return;
    const p = local(e);
    if (p.x < 0 || p.y < 0 || p.x > W || p.y > H) return;
    let best = -1, bd = 11;
    for (let i = 2; i <= N; i++){
      if (pts[i].y < 0) continue;
      const d = Math.hypot(pts[i].x - p.x, pts[i].y - p.y);
      if (d < bd){ bd = d; best = i; }
    }
    if (best > 0){ e.preventDefault(); startDrag(e, best); }
  });
  // brushing past the rope with the mouse nudges it
  addEventListener('pointermove', e => {
    if (grab >= 0 || e.pointerType !== 'mouse') return;
    const p = local(e);
    if (p.x < -20 || p.y < -20 || p.x > W + 20 || p.y > H + 20){ brush.last = null; return; }
    if (brush.last){
      wake();
      const vx = p.x - brush.last.x, vy = p.y - brush.last.y;
      for (let i = 2; i <= N; i++){
        const q = pts[i], d = Math.hypot(q.x - p.x, q.y - p.y);
        if (d < 16){ const f = (1 - d / 16) * .35; q.x += vx * f; q.y += vy * f * .5; }
      }
    }
    brush.last = p;
  }, { passive: true });
  const brush = { last: null };

  /* ----- drawing ----- */
  function pathThrough(c, ps){
    c.beginPath();
    c.moveTo(ps[0].x, ps[0].y);
    for (let i = 1; i < ps.length - 1; i++){
      const mx = (ps[i].x + ps[i + 1].x) / 2, my = (ps[i].y + ps[i + 1].y) / 2;
      c.quadraticCurveTo(ps[i].x, ps[i].y, mx, my);
    }
    const l = ps[ps.length - 1]; c.lineTo(l.x, l.y);
  }
  // sample the smoothed rope densely for the braid texture
  function samples(ps, spacing){
    const out = [];
    let carry = 0;
    for (let i = 0; i < ps.length - 1; i++){
      const a = ps[i], b = ps[i + 1];
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1e-6;
      let s = carry;
      while (s < len){ out.push({ x: a.x + dx * s / len, y: a.y + dy * s / len, tx: dx / len, ty: dy / len }); s += spacing; }
      carry = s - len;
    }
    return out;
  }
  function knobPath(c){
    c.beginPath();
    c.moveTo(-3.1, 6.2);
    c.bezierCurveTo(-3.6, 10.5, -9.6, 13.5, -9.6, 22.5);
    c.bezierCurveTo(-9.6, 30.5, -5.4, 35, 0, 35);
    c.bezierCurveTo(5.4, 35, 9.6, 30.5, 9.6, 22.5);
    c.bezierCurveTo(9.6, 13.5, 3.6, 10.5, 3.1, 6.2);
    c.closePath();
  }
  function drawKnob(c, x, y, ang, shadowOnly){
    c.save();
    c.translate(x, y); c.rotate(ang - Math.PI / 2); c.scale(knobS, knobS);
    if (shadowOnly){
      knobPath(c); c.fill();
      c.fillRect(-3.4, -.5, 6.8, 7.5);
      c.restore(); return;
    }
    // brass ferrule where the cord is crimped
    const fg = c.createLinearGradient(-3.6, 0, 3.6, 0);
    fg.addColorStop(0, '#5b4a2c'); fg.addColorStop(.3, '#e8d59e'); fg.addColorStop(.55, '#b0924f'); fg.addColorStop(1, '#4a3a1f');
    c.fillStyle = fg;
    c.beginPath(); c.roundRect ? c.roundRect(-3.5, -.6, 7, 7.6, 1.2) : c.rect(-3.5, -.6, 7, 7.6); c.fill();
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-3.5, 2.6, 7, .7); c.fillRect(-3.5, 4.4, 7, .6);
    // turned walnut body
    knobPath(c);
    const bg = c.createLinearGradient(-9.6, 0, 9.6, 0);
    bg.addColorStop(0, '#24150c'); bg.addColorStop(.22, '#6b3f22'); bg.addColorStop(.4, '#a8693d');
    bg.addColorStop(.58, '#7c4828'); bg.addColorStop(.85, '#3b2213'); bg.addColorStop(1, '#1d110a');
    c.fillStyle = bg; c.fill();
    c.save(); knobPath(c); c.clip();
    // grain
    c.strokeStyle = 'rgba(30,14,6,.28)'; c.lineWidth = .55;
    for (let k = -3; k <= 3; k++){
      c.beginPath(); c.moveTo(k * 2.4 - .6, 8); c.bezierCurveTo(k * 2.9 + 1, 16, k * 2.2 - 1, 26, k * 1.6, 35); c.stroke();
    }
    // soft top-left key light + bottom occlusion
    const hl = c.createRadialGradient(-3.6, 17, .5, -3.6, 17, 9);
    hl.addColorStop(0, 'rgba(255,226,190,.42)'); hl.addColorStop(1, 'rgba(255,226,190,0)');
    c.fillStyle = hl; c.fillRect(-10, 6, 20, 30);
    const bo = c.createLinearGradient(0, 24, 0, 35.5);
    bo.addColorStop(0, 'rgba(0,0,0,0)'); bo.addColorStop(1, 'rgba(0,0,0,.35)');
    c.fillStyle = bo; c.fillRect(-10, 6, 20, 30);
    c.restore();
    // crisp specular streak
    c.fillStyle = 'rgba(255,240,220,.38)';
    c.beginPath(); c.ellipse(-4.4, 20.5, 1.1, 5.2, -.08, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  function draw(){
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    const ps = pts;
    const last = ps[N], prev = ps[N - 1];
    const ang = Math.atan2(last.y - prev.y, last.x - prev.x);

    // cast shadow on the wall behind
    const sa = parseFloat(getComputedStyle(root).getPropertyValue('--cord-shadow')) || .2;
    c.save();
    c.translate(7, 11);
    if ('filter' in c) c.filter = 'blur(3px)';
    c.strokeStyle = `rgba(0,0,0,${sa * .8})`; c.lineWidth = thick + 1; c.lineCap = 'round';
    pathThrough(c, ps); c.stroke();
    c.fillStyle = `rgba(0,0,0,${sa})`;
    drawKnob(c, last.x, last.y, ang, true);
    c.restore();

    // braided cotton cord: dark edge, body, light side, twist
    c.lineCap = 'round'; c.lineJoin = 'round';
    pathThrough(c, ps);
    c.strokeStyle = '#6f6455'; c.lineWidth = thick + 1.3; c.stroke();
    c.strokeStyle = '#d6ccba'; c.lineWidth = thick; c.stroke();
    const sm = samples(ps, thick * 1.05);
    c.lineWidth = Math.max(.6, thick * .24);
    c.strokeStyle = 'rgba(96,82,64,.55)';
    c.beginPath();
    for (const q of sm){
      if (q.y < -2) continue;
      const nx = -q.ty, ny = q.tx, h = thick * .5;
      c.moveTo(q.x - nx * h - q.tx * h * .7, q.y - ny * h - q.ty * h * .7);
      c.lineTo(q.x + nx * h + q.tx * h * .7, q.y + ny * h + q.ty * h * .7);
    }
    c.stroke();
    // highlight along the lit side
    c.save();
    c.translate(-thick * .2, -thick * .05);
    pathThrough(c, ps);
    c.strokeStyle = 'rgba(255,252,244,.55)'; c.lineWidth = thick * .28; c.stroke();
    c.restore();

    drawKnob(c, last.x, last.y, ang, false);

    // keep the hit target on the knob
    const kx = last.x + Math.cos(ang) * 20 * knobS, ky = last.y + Math.sin(ang) * 20 * knobS;
    hit.style.transform = `translate(${kx}px, ${ky}px)`;
  }

  // the rope sleeps once it hangs still, so it costs nothing while you scroll; touching, pulling or resizing wakes it
  let sleeping = false, still = 0;
  let touchedAt = 0;
  function wake(){ still = 0; touchedAt = performance.now(); if (!sleeping) return; sleeping = false; lastT = 0; acc = 0; requestAnimationFrame(loop); }
  window.__cordWake = wake;
  function loop(now){
    if (!lastT) lastT = now;
    let dt = Math.min((now - lastT) / 1000, 1 / 20); lastT = now;
    updateDrag();
    acc += dt;
    while (acc >= STEP){ step(STEP); acc -= STEP; }
    // left alone, the swing calms a little faster so the rope comes to rest (and stops costing anything) sooner
    if (dropped && live && grab < 0 && now - touchedAt > 2500) for (const q of pts){ q.px += (q.x - q.px) * .06; q.py += (q.y - q.py) * .06; }
    draw();
    let motion = Math.abs(extV) + Math.abs(ext);
    for (const q of pts) motion = Math.max(motion, Math.abs(q.x - q.px) + Math.abs(q.y - q.py));
    if (dropped && live && grab < 0 && motion < .06){ if (++still > 30){ for (const q of pts){ q.px = q.x; q.py = q.y; } sleeping = true; return; } } else still = 0;
    requestAnimationFrame(loop);
  }

  layout();
  // start pulled up out of view; it drops in once the intro has finished
  // folded up above the switch, out of view: it drops and swings into place after the intro
  pts.forEach((p, i) => { p.y = p.py = -HIDDEN - i * seg * .98; p.x = p.px = ax + Math.sin(i * .5) * 1.5; });
  const drop = () => {
    dropped = true;
    for (const p of pts){ p.px = p.x - .45; }       // a slight sideways swing as it falls
    setTimeout(() => { live = true; }, 900);
  };
  if (document.body.classList.contains('ready')) drop();
  else addEventListener('intro:ready', () => setTimeout(drop, 650), { once: true });
  addEventListener('resize', () => { wake(); clearTimeout(layout._t); layout._t = setTimeout(() => { layout(); wake(); }, 100); });
  new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ['data-mode'] });
  requestAnimationFrame(loop);
})();

// hero portrait: the colour copy is revealed in a circle under the mouse cursor
(function portraitReveal() {
  const pic = document.querySelector('.hero__pic');
  const color = pic && pic.querySelector('.hero__pic-color');
  if (!pic || !color) return;

  let mx = 0, my = 0, queued = false;
  const paint = () => {
    queued = false;
    pic.style.setProperty('--mx', mx + 'px');
    pic.style.setProperty('--my', my + 'px');
  };
  const aim = (e) => {
    if (e.pointerType === 'touch') return;
    const r = pic.getBoundingClientRect();
    mx = e.clientX - r.left;
    my = e.clientY - r.top;
    pic.classList.add('is-revealing');
    if (!queued) { queued = true; requestAnimationFrame(paint); }
  };
  const hide = () => pic.classList.remove('is-revealing');

  pic.addEventListener('pointermove', aim, { passive: true });
  pic.addEventListener('pointerleave', hide, { passive: true });
  pic.addEventListener('pointercancel', hide, { passive: true });
})();

if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', initHeader, { once: true }); } else { initHeader(); }

