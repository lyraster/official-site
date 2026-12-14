import { initHeroAstrolabe } from './hero-astrolabe.js?v=20261204-85388d';
import { createI18n, ORBIT_STEPS_I18N } from './i18n.js?v=20261214-21c63b';

const root = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');

let i18n = null;
let orbitCtrl = null;

const syncThemeLabel = () => {
  if (!themeToggle || !i18n) return;
  const isDark = root.getAttribute('data-theme') === 'dark';
  themeToggle.setAttribute('aria-label', i18n.t(isDark ? 'a11y.theme_light' : 'a11y.theme_dark'));
};

const applyTheme = (theme) => {
  const isDark = theme === 'dark';
  root.setAttribute('data-theme', theme);
  if (themeMeta) {
    themeMeta.setAttribute('content', isDark ? '#0d0b15' : '#f6f3fa');
  }
  if (themeToggle) {
    if (i18n) {
      syncThemeLabel();
    } else {
      themeToggle.setAttribute('aria-label', isDark ? '切换浅色模式' : '切换深色模式');
    }
  }
};

i18n = createI18n({
  onChange: (lang) => {
    syncThemeLabel();
    if (orbitCtrl) {
      orbitCtrl.setLocalizedSteps(ORBIT_STEPS_I18N[lang]);
    }
  },
});

const themeMedia = window.matchMedia('(prefers-color-scheme: dark)');
const THEME_KEY = 'lyraster-theme';
const isLyrasterHost =
  location.hostname === 'lyraster.com' || location.hostname.endsWith('.lyraster.com');

const getSystemTheme = () => (themeMedia.matches ? 'dark' : 'light');

const readThemeCookie = () => {
  const m = document.cookie.match(/(?:^|; )lyraster-theme=([^;]*)/);
  return m ? decodeURIComponent(m[1]) : '';
};

const clearThemeOverride = () => {
  try {
    localStorage.removeItem(THEME_KEY);
  } catch (e) {}
  document.cookie = `${THEME_KEY}=; path=/; max-age=0; SameSite=Lax`;
  if (isLyrasterHost) {
    document.cookie = `${THEME_KEY}=; domain=.lyraster.com; path=/; max-age=0; SameSite=Lax`;
  }
};

const saveThemeOverride = (theme, sys) => {
  if (theme === sys) {
    clearThemeOverride();
    return;
  }
  const value = `${theme}:${sys}`;
  if (isLyrasterHost) {
    try {
      localStorage.removeItem(THEME_KEY);
    } catch (e) {}
    document.cookie = `${THEME_KEY}=; path=/; max-age=0; SameSite=Lax`;
    document.cookie = `${THEME_KEY}=${encodeURIComponent(value)}; domain=.lyraster.com; path=/; max-age=31536000; SameSite=Lax`;
  } else {
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch (e) {}
    document.cookie = `${THEME_KEY}=${encodeURIComponent(value)}; path=/; max-age=31536000; SameSite=Lax`;
  }
};

const resolveTheme = () => {
  const sys = getSystemTheme();
  let raw = readThemeCookie();
  if (!raw && !isLyrasterHost) {
    try {
      raw = localStorage.getItem(THEME_KEY) || '';
    } catch (e) {}
  }
  if (!raw) return sys;
  const parts = raw.split(':');
  if (parts.length === 2 && (parts[0] === 'dark' || parts[0] === 'light') && parts[1] === sys && parts[0] !== sys) {
    return parts[0];
  }
  clearThemeOverride();
  return sys;
};

applyTheme(resolveTheme());

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const sys = getSystemTheme();
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    saveThemeOverride(next, sys);
    applyTheme(next);
  });
}

themeMedia.addEventListener?.('change', (e) => {
  clearThemeOverride();
  applyTheme(e.matches ? 'dark' : 'light');
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    applyTheme(resolveTheme());
  }
});

window.addEventListener('storage', (e) => {
  if (e.key === THEME_KEY || e.key === null) {
    applyTheme(resolveTheme());
  }
});

// Hero Frameless Optical Astrolabe & Pluckable Lyre Strings
const heroCanvas = document.getElementById('hero-astrolabe');
const coordNotes = Array.from(document.querySelectorAll('.coord-note'));
let coordRingTimer = null;

const highlightCoord = (idx) => {
  coordNotes.forEach((btn, i) => btn.classList.toggle('is-ringing', i === idx));
  clearTimeout(coordRingTimer);
  coordRingTimer = setTimeout(() => {
    coordNotes.forEach((btn) => btn.classList.remove('is-ringing'));
  }, 1100);
};

const heroAstrolabe = initHeroAstrolabe(heroCanvas, {
  onHoverString: (idx) => highlightCoord(idx),
});

if (heroAstrolabe && coordNotes.length) {
  coordNotes.forEach((btn) => {
    const idx = Number(btn.dataset.string || 0);
    btn.addEventListener('mouseenter', () => heroAstrolabe.pluckString(idx, 0.85));
    btn.addEventListener('click', () => heroAstrolabe.pluckString(idx, 0.96));
  });
}

// Optical Celestial Observatory + Star-Atlas HUD & Meridian Ruler (Lazy-loaded)
const orbitStageEl = document.getElementById('orbit-stage');
const webglEl = document.getElementById('orbit-webgl');
const labelsEl = document.getElementById('orbit-labels');
const drawerEl = document.getElementById('orbit-drawer');
const elStep = document.getElementById('drawer-step');
const elGlyph = document.getElementById('drawer-glyph');
const elCoords = document.getElementById('drawer-coords');
const elTitle = document.getElementById('drawer-title');
const elDesc = document.getElementById('drawer-desc');
const elPrev = document.getElementById('drawer-prev');
const elNext = document.getElementById('drawer-next');
const meridianNodes = Array.from(document.querySelectorAll('.meridian-node'));

// Bespoke 1px optical star-glyph SVGs for the 8 etymology orbit nodes
const NODE_GLYPHS = [
  // 01 Lyric: nested acoustic verse curves
  '<svg viewBox="0 0 36 36" width="34" height="34"><path d="M5 18 Q11 8 18 18 T31 18" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M8 22 Q13 15 18 22 T28 22" fill="none" stroke="currentColor" stroke-width="0.8" opacity="0.55"/><line x1="18" y1="6" x2="18" y2="30" stroke="currentColor" stroke-width="0.7" opacity="0.35"/></svg>',
  // 02 Lyra (Lyre): classical U-frame + 5 harmonic strings
  '<svg viewBox="0 0 36 36" width="34" height="34"><path d="M9 10 C7 22 11 29 18 29 C25 29 29 22 27 10" fill="none" stroke="currentColor" stroke-width="1.1"/><line x1="8" y1="11" x2="28" y2="11" stroke="currentColor" stroke-width="1"/><line x1="13" y1="11" x2="13" y2="27" stroke="currentColor" stroke-width="0.75" opacity="0.7"/><line x1="15.5" y1="11" x2="15.5" y2="28" stroke="currentColor" stroke-width="0.75" opacity="0.7"/><line x1="18" y1="11" x2="18" y2="28.5" stroke="#e4cfa8" stroke-width="0.9"/><line x1="20.5" y1="11" x2="20.5" y2="28" stroke="currentColor" stroke-width="0.75" opacity="0.7"/><line x1="23" y1="11" x2="23" y2="27" stroke="currentColor" stroke-width="0.75" opacity="0.7"/></svg>',
  // 03 Lyra (Constellation): Vega apex + parallelogram
  '<svg viewBox="0 0 36 36" width="34" height="34"><polyline points="11,9 18,14 25,11 23,24 14,27 18,14" fill="none" stroke="currentColor" stroke-width="0.9" opacity="0.72"/><circle cx="11" cy="9" r="2.2" fill="#e4cfa8"/><circle cx="18" cy="14" r="1.3" fill="currentColor"/><circle cx="25" cy="11" r="1.3" fill="currentColor"/><circle cx="23" cy="24" r="1.3" fill="currentColor"/><circle cx="14" cy="27" r="1.3" fill="currentColor"/></svg>',
  // 04 Vega: 4-point optical diffraction star + compass dial
  '<svg viewBox="0 0 36 36" width="34" height="34"><circle cx="18" cy="18" r="12" fill="none" stroke="currentColor" stroke-width="0.8" opacity="0.45"/><path d="M18 4 L20 16 L32 18 L20 20 L18 32 L16 20 L4 18 L16 16 Z" fill="#e4cfa8"/></svg>',
  // 05 Aster (Star): 8-ray compass rose filigree
  '<svg viewBox="0 0 36 36" width="34" height="34"><circle cx="18" cy="18" r="7" fill="none" stroke="currentColor" stroke-width="0.85" opacity="0.55"/><g stroke="currentColor" stroke-width="0.95"><line x1="18" y1="4" x2="18" y2="32"/><line x1="4" y1="18" x2="32" y2="18"/><line x1="9" y1="9" x2="27" y2="27" opacity="0.6"/><line x1="27" y1="9" x2="9" y2="27" opacity="0.6"/></g><circle cx="18" cy="18" r="2" fill="#e4cfa8"/></svg>',
  // 06 Aster (Flower): 12-ray botanical star-petal blossom
  '<svg viewBox="0 0 36 36" width="34" height="34"><g stroke="currentColor" stroke-width="0.9" opacity="0.82"><line x1="18" y1="5" x2="18" y2="13"/><line x1="18" y1="23" x2="18" y2="31"/><line x1="5" y1="18" x2="13" y2="18"/><line x1="23" y1="18" x2="31" y2="18"/><line x1="8.8" y1="8.8" x2="14.5" y2="14.5"/><line x1="21.5" y1="21.5" x2="27.2" y2="27.2"/><line x1="27.2" y1="8.8" x2="21.5" y2="14.5"/><line x1="14.5" y1="21.5" x2="8.8" y2="27.2"/></g><circle cx="18" cy="18" r="3" fill="#e4cfa8"/></svg>',
  // 07 Shion (紫苑): dusk violet pigment swatch ring
  '<svg viewBox="0 0 36 36" width="34" height="34"><circle cx="18" cy="18" r="13" fill="none" stroke="currentColor" stroke-width="0.85" stroke-dasharray="2 3" opacity="0.65"/><circle cx="18" cy="18" r="8" fill="#867ba9" stroke="#d8c8ff" stroke-width="0.9"/></svg>',
  // 08 Shion (詩音): harmonic standing wave closing into loop
  '<svg viewBox="0 0 36 36" width="34" height="34"><path d="M29 18 A11 11 0 1 1 25.5 10" fill="none" stroke="currentColor" stroke-width="1" opacity="0.72"/><polyline points="22,9.5 26,10.2 25.2,6.2" fill="none" stroke="#e4cfa8" stroke-width="1.1"/><path d="M10 18 Q14 12 18 18 T26 18" fill="none" stroke="#e4cfa8" stroke-width="1.1"/></svg>',
];

let isFocused = false;
let isStarHovered = false;
let orbitLoadPromise = null;

const ensureOrbit3D = () => {
  if (orbitCtrl) return Promise.resolve(orbitCtrl);
  if (!webglEl) return Promise.resolve(null);
  if (!orbitLoadPromise) {
    orbitLoadPromise = import('./orbit3d.js?v=20261214-a9c21c')
      .then(({ initOrbit3D }) => {
        orbitCtrl = initOrbit3D({
          container: webglEl,
          labelsLayer: labelsEl,
          drawerEl,
          localizedSteps: ORBIT_STEPS_I18N[i18n.getLang()],
          onHoverChange: (idx) => {
            isStarHovered = idx >= 0;
            const cursorEl = document.getElementById('opt-cursor');
            if (cursorEl) {
              cursorEl.classList.toggle('is-hover', isStarHovered);
              cursorEl.classList.toggle('is-instrument', !isStarHovered);
            }
          },
          onSelect: (idx, item) => {
            isFocused = true;
            meridianNodes.forEach((n, i) => {
              const active = i === idx;
              n.classList.toggle('is-active', active);
              n.setAttribute('aria-selected', active ? 'true' : 'false');
            });
            if (elStep) elStep.textContent = item.step;
            if (elGlyph) elGlyph.innerHTML = NODE_GLYPHS[idx] || '';
            if (elCoords) elCoords.textContent = item.coords;
            if (elTitle) elTitle.textContent = item.title;
            if (elDesc) elDesc.textContent = item.desc;
            if (elPrev) elPrev.textContent = item.prev;
            if (elNext) elNext.textContent = item.next;
            if (drawerEl) drawerEl.classList.add('is-open');
          },
          onOverview: () => {
            isFocused = false;
            meridianNodes.forEach((n) => {
              n.classList.remove('is-active');
              n.setAttribute('aria-selected', 'false');
            });
            if (drawerEl) drawerEl.classList.remove('is-open');
          },
        });
        return orbitCtrl;
      })
      .catch(() => null);
  }
  return orbitLoadPromise;
};

const withOrbit = (fn) => {
  ensureOrbit3D().then((ctrl) => {
    if (ctrl) fn(ctrl);
  });
};

meridianNodes.forEach((node) => {
  node.addEventListener('click', () => {
    const idx = Number(node.dataset.index || 0);
    withOrbit((ctrl) => ctrl.focusNode(idx));
  });
});

document.getElementById('btn-zoom-in')?.addEventListener('click', () => withOrbit((c) => c.zoomIn()));
document.getElementById('btn-zoom-out')?.addEventListener('click', () => withOrbit((c) => c.zoomOut()));
document.getElementById('btn-reset-orbit')?.addEventListener('click', () => withOrbit((c) => c.resetOverview()));
document.getElementById('drawer-close')?.addEventListener('click', () => withOrbit((c) => c.resetOverview()));
document.getElementById('btn-prev-node')?.addEventListener('click', () => withOrbit((c) => c.prevNode()));
document.getElementById('btn-next-node')?.addEventListener('click', () => withOrbit((c) => c.nextNode()));

window.addEventListener('keydown', (e) => {
  if (!orbitCtrl) return;
  if (e.key === 'Escape') {
    orbitCtrl.resetOverview();
  } else if (isFocused && e.key === 'ArrowRight') {
    orbitCtrl.nextNode();
  } else if (isFocused && e.key === 'ArrowLeft') {
    orbitCtrl.prevNode();
  }
});

document.querySelectorAll('a[href="#orbit"]').forEach((link) => {
  link.addEventListener('click', () => { ensureOrbit3D(); }, { passive: true });
});

if (window.location.hash === '#orbit') {
  ensureOrbit3D();
} else if (orbitStageEl && 'IntersectionObserver' in window) {
  const orbitIo = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        orbitIo.disconnect();
        ensureOrbit3D();
      }
    },
    { rootMargin: '360px 0px' }
  );
  orbitIo.observe(orbitStageEl);
} else {
  ensureOrbit3D();
}

// Editorial Split-Word Baseline Reveal & Choreographed Motion
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

const splitDisplayTitle = (el) => {
  if (!el || el.dataset.splitDone) return;
  el.dataset.splitDone = '1';
  const aria = el.textContent.replace(/\s+/g, ' ').trim();
  let idx = 0;
  const walk = (node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        const tokens = child.textContent.match(/\S+|\s+/g) || [];
        for (const tok of tokens) {
          if (/^\s+$/.test(tok)) {
            frag.append(tok);
            continue;
          }
          const outer = document.createElement('span');
          outer.className = 'w';
          outer.setAttribute('aria-hidden', 'true');
          const inner = document.createElement('span');
          inner.textContent = tok;
          inner.style.setProperty('--i', String(idx++));
          outer.append(inner);
          frag.append(outer);
        }
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== 'BR') {
        walk(child);
      }
    }
  };
  walk(el);
  el.setAttribute('aria-label', aria);
};

document.querySelectorAll('.split').forEach(splitDisplayTitle);

// Cascade stagger delays on editorial lists
document.querySelectorAll('.work-ledger, .maker-meta, .wf-facts, .contact-rows').forEach((group) => {
  Array.from(group.children).forEach((child, i) => {
    child.style.setProperty('--d', `${(i * 0.08).toFixed(2)}s`);
  });
});

// Trigger Hero choreography immediately after first paint
const heroEl = document.getElementById('hero');
const triggerHeroIn = () => {
  if (!heroEl) return;
  heroEl.classList.add('is-in');
  heroEl.querySelectorAll('.split, .reveal').forEach((el) => el.classList.add('is-visible'));
};
if (reduced) {
  triggerHeroIn();
} else {
  requestAnimationFrame(() => requestAnimationFrame(triggerHeroIn));
}

// IntersectionObserver for scroll reveals & split headlines outside Hero
const revealTargets = document.querySelectorAll('.reveal, .split');
if ('IntersectionObserver' in window && !reduced) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.04, rootMargin: '0px 0px -10% 0px' }
  );
  revealTargets.forEach((el) => {
    if (!el.closest('#hero')) io.observe(el);
  });
} else {
  revealTargets.forEach((el) => el.classList.add('is-visible'));
}

// Living Adaptive Header + Mobile Astronomical Nav + Scroll Progress + Observatory Chamber + Astrolabe Parallax
const siteHeader = document.getElementById('site-header');
const headerProgress = document.getElementById('header-progress');
const langMenuEl = document.getElementById('lang-menu');
const mobileNavToggle = document.getElementById('mobile-nav-toggle');
const mobileNavPanel = document.getElementById('mobile-nav-panel');
const orbitChamber = document.getElementById('orbit-chamber');
const astrolabeStage = document.getElementById('hero-astrolabe-stage');

const setMobileNavOpen = (open) => {
  if (!mobileNavToggle || !mobileNavPanel) return;
  mobileNavToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  mobileNavToggle.classList.toggle('is-open', open);
  mobileNavPanel.hidden = !open;
  mobileNavPanel.classList.toggle('is-open', open);
  if (open && siteHeader) siteHeader.classList.remove('is-hidden');
};

if (mobileNavToggle && mobileNavPanel) {
  mobileNavToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = mobileNavToggle.getAttribute('aria-expanded') === 'true';
    setMobileNavOpen(!isOpen);
  });
  mobileNavPanel.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => setMobileNavOpen(false));
  });
  document.addEventListener('click', (e) => {
    if (
      mobileNavPanel.classList.contains('is-open') &&
      !mobileNavPanel.contains(e.target) &&
      !mobileNavToggle.contains(e.target)
    ) {
      setMobileNavOpen(false);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNavPanel.classList.contains('is-open')) {
      setMobileNavOpen(false);
      mobileNavToggle.focus();
    }
  });
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

let lastScrollY = window.scrollY;
let scrollTick = false;

const syncScrollState = () => {
  scrollTick = false;
  const y = window.scrollY;
  const vh = window.innerHeight || 900;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  const progress = clamp01(y / maxScroll);

  if (window.innerWidth > 880 && mobileNavPanel?.classList.contains('is-open')) {
    setMobileNavOpen(false);
  }

  if (headerProgress) {
    headerProgress.style.setProperty('--sp', progress.toFixed(4));
  }
  if (siteHeader) {
    siteHeader.classList.toggle('is-solid', y > 28);
    const menuOpen =
      langMenuEl?.classList.contains('is-open') ||
      mobileNavPanel?.classList.contains('is-open');
    if (menuOpen) {
      siteHeader.classList.remove('is-hidden');
    } else if (Math.abs(y - lastScrollY) > 5) {
      siteHeader.classList.toggle('is-hidden', y > lastScrollY && y > vh * 0.82);
      lastScrollY = y;
    }
  }

  if (orbitChamber) {
    const rect = orbitChamber.getBoundingClientRect();
    const isDarkTheme = root.getAttribute('data-theme') === 'dark';
    if (siteHeader) {
      const overDark = !isDarkTheme && rect.top < 68 && rect.bottom > 68;
      siteHeader.classList.toggle('is-over-dark', overDark);
    }
    if (reduced || isDarkTheme || window.innerWidth <= 880) {
      orbitChamber.style.setProperty('--bs', '1');
      orbitChamber.style.setProperty('--br', '0px');
    } else {
      const raw = clamp01(1 - (rect.top - vh * 0.08) / (vh * 0.72));
      const u = easeInOutCubic(raw);
      orbitChamber.style.setProperty('--bs', (0.92 + 0.08 * u).toFixed(4));
      orbitChamber.style.setProperty('--br', `${((1 - u) * 32).toFixed(1)}px`);
    }
  }

  if (astrolabeStage && !reduced && window.innerWidth > 960) {
    const p = clamp01(y / vh);
    astrolabeStage.style.setProperty('--hp-y', `${(-p * 34).toFixed(1)}px`);
    astrolabeStage.style.setProperty('--hp-rot', `${(p * 11).toFixed(2)}deg`);
  }
};

const onScroll = () => {
  if (!scrollTick) {
    scrollTick = true;
    requestAnimationFrame(syncScrollState);
  }
};
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', syncScrollState, { passive: true });
syncScrollState();

// Re-sync header inversion when theme toggles
if (themeToggle) {
  themeToggle.addEventListener('click', () => requestAnimationFrame(syncScrollState));
}

// Active Chapter Nav Highlight (aria-current="true")
const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
if ('IntersectionObserver' in window && navLinks.length) {
  const navIo = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const hash = `#${entry.target.id}`;
        navLinks.forEach((a) => {
          a.setAttribute('aria-current', a.getAttribute('href') === hash ? 'true' : 'false');
        });
      });
    },
    { rootMargin: '-42% 0px -50% 0px' }
  );
  navLinks.forEach((a) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) navIo.observe(target);
  });
}

// Live Greenwich Mean Sidereal Time (GMST / LST) in Header Telemetry
const gmstEl = document.getElementById('gmst-clock');
if (gmstEl) {
  const updateSiderealClock = () => {
    const now = Date.now();
    // Julian Days since J2000.0 (2000-01-01T12:00:00Z = 946728000000 ms)
    const d = (now - 946728000000) / 86400000;
    const gmstHours = (((18.697374558 + 24.06570982441908 * d) % 24) + 24) % 24;
    const h = Math.floor(gmstHours);
    const m = Math.floor((gmstHours - h) * 60);
    const s = Math.floor(((gmstHours - h) * 60 - m) * 60);
    const pad2 = (n) => String(n).padStart(2, '0');
    gmstEl.textContent = `LST ${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  };
  updateSiderealClock();
  setInterval(updateSiderealClock, 1000);
}

// Minimalist Difference-Mode Optical Ring Cursor (Desktop Fine Pointer, Zero Text Labels)
const optCursor = document.getElementById('opt-cursor');
if (optCursor && finePointer && !reduced) {
  let cx = -120;
  let cy = -120;
  let tx = -120;
  let ty = -120;
  let rafId = 0;

  const stepCursor = () => {
    cx += (tx - cx) * 0.22;
    cy += (ty - cy) * 0.22;
    optCursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    if (Math.hypot(tx - cx, ty - cy) > 0.25) {
      rafId = requestAnimationFrame(stepCursor);
    } else {
      rafId = 0;
    }
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      optCursor.classList.add('is-on');
      const interactive = e.target?.closest?.('a, button, .ledger-row:not(.is-quiet), .contact-row');
      const instrument = e.target?.closest?.('#orbit-webgl, #hero-astrolabe');
      const overStar = Boolean(instrument && e.target?.closest?.('#orbit-webgl') && isStarHovered);
      optCursor.classList.toggle('is-hover', Boolean(interactive) || overStar);
      optCursor.classList.toggle('is-instrument', !interactive && !overStar && Boolean(instrument));
      if (!rafId) rafId = requestAnimationFrame(stepCursor);
    },
    { passive: true }
  );

  document.documentElement.addEventListener('pointerleave', () => {
    optCursor.classList.remove('is-on');
  });

  window.addEventListener(
    'pointerdown',
    () => {
      optCursor.classList.add('is-press');
      setTimeout(() => optCursor.classList.remove('is-press'), 180);
    },
    { passive: true }
  );
}

// Optional Work Ledger Visual Preview Hook (activates seamlessly when data-preview="assets/..." is supplied)
const previewFloat = document.getElementById('work-preview-float');
if (previewFloat && finePointer && !reduced) {
  const previewImg = previewFloat.querySelector('img');
  const previewRows = Array.from(document.querySelectorAll('.ledger-row[data-preview]')).filter(
    (row) => row.dataset.preview && row.dataset.preview.trim() !== ''
  );
  if (previewImg && previewRows.length) {
    let activeSrc = '';
    previewRows.forEach((row) => {
      row.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        const src = row.dataset.preview.trim();
        if (!src) return;
        if (activeSrc !== src) {
          activeSrc = src;
          previewImg.src = src;
        }
        previewFloat.classList.add('is-visible');
      });
      row.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const x = Math.min(window.innerWidth - 310, e.clientX + 26);
        const y = Math.max(84, Math.min(window.innerHeight - 210, e.clientY - 96));
        previewFloat.style.transform = `translate3d(${x.toFixed(0)}px, ${y.toFixed(0)}px, 0)`;
      });
      row.addEventListener('pointerleave', () => {
        previewFloat.classList.remove('is-visible');
      });
    });
  }
}
