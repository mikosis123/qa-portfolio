/**
 * Playwright HTML Report Theme - Portfolio Interactions for Mikiyas Sisay
 */

const EMAIL = 'mikiyassisay009@gmail.com';
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initAccordion();
  initFilters();
  initEmailAction();
  initMobileNav();
  initScrollProgress();
  initScrollSpy();
  initReveal();
  initCountUp();
  initTimeline();
  initRunSummary();
  initTypedCommand();
  initCodeCopy();
  initMarquee();
  initNameScramble();
  initSpotlight();
  initTilt();
  initDemo();
  initBugHunt();
  initCommandPalette();
});

const sleep = ms => new Promise(r => setTimeout(r, ms));
const FINE_POINTER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ==========================================================================
   Black & White (Dark / Light) Theme Toggle
   (initial theme is applied by the inline script in <head> to avoid a flash)
   ========================================================================== */
function initTheme() {
  const toggleBtn = document.getElementById('themeToggle');
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  updateThemeIcon(current);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => toggleTheme(toggleBtn));
  }
}

/* Circular reveal from `origin` using the View Transitions API (instant fallback) */
function toggleTheme(origin) {
  const now = document.documentElement.getAttribute('data-theme') || 'light';
  const next = now === 'dark' ? 'light' : 'dark';
  const apply = () => {
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateThemeIcon(next);
  };

  if (!document.startViewTransition || REDUCED_MOTION) {
    apply();
  } else {
    const r = (origin || document.getElementById('themeToggle')).getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(apply);
    vt.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 600, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  }
  showToast(`Switched to ${next} theme`);
}

function updateThemeIcon(theme) {
  const icon = document.getElementById('themeIcon');
  if (!icon) return;
  if (theme === 'dark') {
    icon.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
  } else {
    icon.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
  }
}

/* ==========================================================================
   Accordion Trace Toggles (animated) + Expand all
   ========================================================================== */
function setExpanded(item, expanded) {
  item.classList.toggle('expanded', expanded);
  const btn = item.querySelector('.test-button');
  if (btn) btn.setAttribute('aria-expanded', String(expanded));
}

function initAccordion() {
  // Wrap each trace's content so the grid-row animation can clip it
  document.querySelectorAll('.trace-region').forEach(region => {
    const clip = document.createElement('div');
    clip.className = 'trace-clip';
    while (region.firstChild) clip.appendChild(region.firstChild);
    region.appendChild(clip);
  });

  document.querySelectorAll('.test-button').forEach(button => {
    button.addEventListener('click', () => {
      const item = button.closest('.test-item');
      if (item) setExpanded(item, !item.classList.contains('expanded'));
    });
  });

  const expandAll = document.getElementById('expandAll');
  if (expandAll) {
    expandAll.addEventListener('click', () => {
      const open = expandAll.getAttribute('aria-pressed') !== 'true';
      document.querySelectorAll('.test-item').forEach(item => {
        if (!item.hidden) setExpanded(item, open);
      });
      expandAll.setAttribute('aria-pressed', String(open));
      expandAll.textContent = open ? 'Collapse all' : 'Expand all';
    });
  }
}

/* ==========================================================================
   Filters: category tabs + live search, combined
   (previously each one overwrote the other's results)
   ========================================================================== */
function initFilters() {
  const tabs = document.querySelectorAll('.filter-tab');
  const input = document.getElementById('filterInput');
  const items = [...document.querySelectorAll('.test-item')];
  const suites = document.querySelectorAll('.spec-suite:not(.env-suite)');
  const noResults = document.getElementById('noResults');
  const state = { category: 'all', query: '' };

  // Derive every count from the DOM so they never drift out of sync with content
  const total = items.length;
  document.querySelectorAll('[data-total-passed]').forEach(el => { el.textContent = total; });
  tabs.forEach(tab => {
    const cat = tab.dataset.filter;
    const count = cat === 'all' ? total : items.filter(i => i.dataset.category === cat).length;
    const badge = tab.querySelector('.filter-count');
    if (badge) badge.textContent = count;
  });

  function apply() {
    let shown = 0;
    items.forEach(item => {
      const catOk = state.category === 'all' || item.dataset.category === state.category;
      const textOk = !state.query || item.textContent.toLowerCase().includes(state.query);
      item.hidden = !(catOk && textOk);
      if (!item.hidden) shown++;
    });

    suites.forEach(suite => {
      const visible = suite.querySelectorAll('.test-item:not([hidden])').length;
      suite.hidden = visible === 0;
      const badge = suite.querySelector('.suite-pass-status');
      if (badge) badge.textContent = `${visible} passed`;
    });

    if (noResults) noResults.hidden = shown !== 0;
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.category = tab.dataset.filter;
      apply();
    });
  });

  if (input) {
    input.addEventListener('input', () => {
      state.query = input.value.toLowerCase().trim();
      apply();
    });

    // "/" focuses the filter (like GitHub / Playwright report), Esc clears it
    document.addEventListener('keydown', e => {
      const tag = (e.target.tagName || '').toLowerCase();
      if (e.key === '/' && tag !== 'input' && tag !== 'textarea') {
        e.preventDefault();
        input.focus();
      } else if (e.key === 'Escape' && e.target === input) {
        input.value = '';
        state.query = '';
        apply();
        input.blur();
      }
    });
  }

  // Small API used by the live demo and the command palette
  Filters.set = (category, query) => {
    state.category = category;
    state.query = (query || '').toLowerCase().trim();
    if (input) input.value = query || '';
    tabs.forEach(t => t.classList.toggle('active', t.dataset.filter === category));
    apply();
  };
  Filters.get = () => ({ category: state.category, query: input ? input.value : '' });

  const clear = document.getElementById('clearFilters');
  if (clear) clear.addEventListener('click', () => Filters.set('all', ''));
}

const Filters = { set() {}, get: () => ({ category: 'all', query: '' }) };

/* ==========================================================================
   Mobile navigation
   ========================================================================== */
function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('headerNav');
  if (!toggle || !nav) return;

  const close = () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) close();
  });
}

/* ==========================================================================
   Scroll progress bar + scrollspy
   ========================================================================== */
function initScrollProgress() {
  const bar = document.getElementById('scrollProgress');
  // Native scroll-driven animation handles it where supported (see CSS)
  if (!bar || (window.CSS && CSS.supports('animation-timeline: scroll()'))) return;
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
}

function initScrollSpy() {
  const links = [...document.querySelectorAll('.header-nav a[href^="#"]')];
  const targets = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!('IntersectionObserver' in window) || !targets.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  targets.forEach(t => observer.observe(t));
}

/* ==========================================================================
   Scroll reveal (fade-up) and tick "pop" per suite
   ========================================================================== */
function initReveal() {
  document.querySelectorAll('.spec-suite').forEach(suite => {
    suite.classList.add('reveal');
    suite.querySelectorAll('.tick-icon').forEach((tick, i) => tick.style.setProperty('--i', i));
  });

  const els = document.querySelectorAll('.reveal');
  if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('in'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => observer.observe(el));
}

/* ==========================================================================
   Count-up metrics
   ========================================================================== */
function initCountUp() {
  const nums = document.querySelectorAll('[data-count]');
  if (REDUCED_MOTION || !('IntersectionObserver' in window)) return; // static values already in HTML

  const run = el => {
    const target = Number(el.dataset.count);
    const duration = 1200;
    const start = performance.now();
    const step = now => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        run(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  nums.forEach(el => {
    el.textContent = '0';
    observer.observe(el);
  });
}

/* ==========================================================================
   Career trace timeline: proportional segments, year axis, click-to-open
   ========================================================================== */
function parseMonth(value) {
  if (value === 'present') {
    const now = new Date();
    return now.getFullYear() * 12 + now.getMonth();
  }
  const [y, m] = value.split('-').map(Number);
  return y * 12 + (m - 1);
}

function initTimeline() {
  const segs = [...document.querySelectorAll('.timeline-seg')];
  if (!segs.length) return;

  const ranges = segs.map(s => [parseMonth(s.dataset.start), parseMonth(s.dataset.end) + 1]);
  const min = Math.min(...ranges.map(r => r[0]));
  const max = Math.max(...ranges.map(r => r[1]));
  const span = max - min;

  segs.forEach((seg, i) => {
    const months = ranges[i][1] - ranges[i][0];
    seg.style.flexGrow = months;
    const yrs = months >= 12 ? `${(months / 12).toFixed(1).replace(/\.0$/, '')} yrs` : `${months} mo`;
    seg.title = `${seg.querySelector('.seg-label').textContent} · ${yrs}`;
    seg.setAttribute('aria-label', `${seg.textContent.trim().replace(/\s+/g, ' ')}, ${yrs}. Open details`);

    seg.addEventListener('click', () => {
      const item = document.getElementById(seg.dataset.target);
      if (!item) return;
      // Make sure the item is not filtered away
      const clear = document.getElementById('clearFilters');
      if (item.hidden && clear) clear.click();
      setExpanded(item, true);
      item.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
      item.classList.remove('flash');
      void item.offsetWidth;
      item.classList.add('flash');
    });
  });

  const years = document.getElementById('careerYears');
  if (years) years.textContent = (span / 12).toFixed(1).replace(/\.0$/, '');

  // Year ticks
  const axis = document.getElementById('timelineAxis');
  if (axis) {
    const firstYear = Math.ceil(min / 12);
    const lastYear = Math.floor(max / 12);
    for (let y = firstYear; y <= lastYear; y++) {
      const pct = ((y * 12 - min) / span) * 100;
      if (pct < 3 || pct > 97) continue;
      const tick = document.createElement('span');
      tick.style.left = `${pct}%`;
      tick.textContent = y;
      axis.appendChild(tick);
    }
  }

  // Animate the segments filling in when the timeline is first seen
  if (!REDUCED_MOTION && 'IntersectionObserver' in window) {
    const track = document.querySelector('.timeline-track');
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        segs.forEach((s, i) => {
          s.style.animationDelay = `${i * 0.25}s`;
          s.classList.add('grow');
        });
        obs.disconnect();
      }
    }, { threshold: 0.5 });
    obs.observe(track);
  }
}

/* ==========================================================================
   Run summary: simulated "npx playwright test" run on page load
   ========================================================================== */
function initRunSummary() {
  const bar = document.getElementById('runSummary');
  const passed = document.getElementById('runPassed');
  const duration = document.getElementById('runDuration');
  const progress = document.getElementById('runProgress');
  if (!bar || !passed || REDUCED_MOTION) return;

  const total = Number(passed.textContent) || 0;
  const runMs = 1600;
  const start = performance.now();
  bar.classList.add('running');

  const step = now => {
    const p = Math.min((now - start) / runMs, 1);
    passed.textContent = Math.floor(total * p);
    if (duration) duration.textContent = `(${((now - start) / 1000).toFixed(1)}s)`;
    if (progress) progress.style.transform = `scaleX(${p})`;
    if (p < 1) {
      requestAnimationFrame(step);
    } else {
      passed.textContent = total;
      bar.classList.remove('running');
      bar.classList.add('just-passed');
    }
  };
  if (progress) progress.style.transform = 'scaleX(0)';
  requestAnimationFrame(step);
}

/* ==========================================================================
   Typed terminal command in the hero
   ========================================================================== */
function initTypedCommand() {
  const el = document.getElementById('typedCommand');
  if (!el || REDUCED_MOTION) return;

  const commands = [
    'npx playwright test',
    'npx playwright test --grep @e2e',
    'npx playwright test --project=webkit',
    'npx playwright show-report'
  ];
  let ci = 0;
  let pos = 0;
  let deleting = false;
  el.textContent = '';

  const tick = () => {
    const cmd = commands[ci];
    if (!deleting) {
      pos++;
      el.textContent = cmd.slice(0, pos);
      if (pos === cmd.length) {
        deleting = true;
        return setTimeout(tick, 2000);
      }
      return setTimeout(tick, 45 + Math.random() * 45);
    }
    // Delete back to the shared "npx playwright " prefix for a natural feel
    const keep = 'npx playwright '.length;
    pos--;
    el.textContent = cmd.slice(0, pos);
    if (pos <= keep) {
      deleting = false;
      ci = (ci + 1) % commands.length;
      return setTimeout(tick, 300);
    }
    setTimeout(tick, 25);
  };
  setTimeout(tick, 600);
}

/* ==========================================================================
   Copy buttons on code samples
   ========================================================================== */
function initCodeCopy() {
  document.querySelectorAll('.code-copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = document.getElementById(btn.dataset.copyTarget);
      if (!code || !navigator.clipboard) return;
      navigator.clipboard.writeText(code.textContent).then(() => {
        btn.textContent = 'Copied ✓';
        setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
      });
    });
  });
}

/* ==========================================================================
   Email Action & Toast
   ========================================================================== */
function initEmailAction() {
  document.querySelectorAll('.btn-email-action').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      if (navigator.clipboard) {
        navigator.clipboard.writeText(EMAIL).then(() => {
          showToast(`Copied ${EMAIL} to clipboard!`);
        }).catch(() => {
          window.location.href = `mailto:${EMAIL}`;
        });
      } else {
        window.location.href = `mailto:${EMAIL}`;
      }
    });
  });
}

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }

  toast.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2ead33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> <span></span>`;
  toast.querySelector('span').textContent = message;
  toast.classList.add('show');

  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('show'), 3500);
}

/* ==========================================================================
   Tools marquee: duplicate the list once so translateX(-50%) loops seamlessly
   ========================================================================== */
function initMarquee() {
  const track = document.querySelector('.marquee-track');
  if (!track) return;
  [...track.children].forEach(li => {
    const clone = li.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  });
}

/* ==========================================================================
   Hero name decode / scramble
   ========================================================================== */
function initNameScramble() {
  const el = document.getElementById('heroName');
  if (!el || REDUCED_MOTION) return;

  const final = el.textContent;
  const pool = 'AIKMSY#'; // similar glyph widths -> minimal reflow
  el.style.minHeight = `${el.offsetHeight}px`;
  const start = performance.now();

  const frame = now => {
    const revealed = Math.max(0, Math.floor((now - start - 150) / 55));
    let html = '';
    for (let i = 0; i < final.length; i++) {
      const ch = final[i];
      if (i < revealed || ch === ' ') html += ch;
      else html += `<span class="scramble-char">${pool[Math.floor(Math.random() * pool.length)]}</span>`;
    }
    el.innerHTML = html;
    if (revealed < final.length) {
      setTimeout(() => requestAnimationFrame(frame), 40);
    } else {
      el.textContent = final;
      el.style.minHeight = '';
    }
  };
  requestAnimationFrame(frame);
}

/* ==========================================================================
   Hero cursor spotlight over the dot grid (fine pointers only)
   ========================================================================== */
function initSpotlight() {
  const hero = document.getElementById('hero');
  const spot = hero && hero.querySelector('.hero-spotlight');
  if (!spot || !FINE_POINTER || REDUCED_MOTION) return;

  let raf = 0;
  let x = 0;
  let y = 0;
  hero.addEventListener('pointermove', e => {
    const r = spot.getBoundingClientRect();
    x = e.clientX - r.left;
    y = e.clientY - r.top;
    hero.classList.add('spot-on');
    if (!raf) {
      raf = requestAnimationFrame(() => {
        spot.style.setProperty('--mx', `${x}px`);
        spot.style.setProperty('--my', `${y}px`);
        raf = 0;
      });
    }
  });
  hero.addEventListener('pointerleave', () => hero.classList.remove('spot-on'));
}

/* ==========================================================================
   3D tilt + sheen on the photo and project preview cards
   ========================================================================== */
function initTilt() {
  if (!FINE_POINTER || REDUCED_MOTION) return;
  document.querySelectorAll('.hero-photo-wrap, .trace-preview-card').forEach(el => {
    el.setAttribute('data-tilt', '');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.classList.add('tilting');
      el.style.transform = `perspective(800px) rotateX(${(0.5 - py) * 10}deg) rotateY(${(px - 0.5) * 12}deg) translateY(-3px)`;
      el.style.setProperty('--sx', `${px * 100}%`);
      el.style.setProperty('--sy', `${py * 100}%`);
    });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('tilting');
      el.style.transform = '';
    });
  });
}

/* ==========================================================================
   "Watch me test this page": scripted Playwright-style run with a ghost
   cursor, locator highlight and a live trace panel. Assertions are real
   checks against the DOM, so the panel reports what actually happened.
   ========================================================================== */
const Demo = { start() {}, running: false };

function initDemo() {
  const $ = id => document.getElementById(id);
  const btn = $('runDemo');
  const panel = $('tracePanel');
  const log = $('tpLog');
  const status = $('tpStatus');
  const summary = $('tpSummary');
  const stopBtn = $('tpStop');
  const rerun = $('tpRerun');
  const live = $('tpLive');
  const cursor = $('ghostCursor');
  const hl = $('pwHighlight');
  const hlLabel = $('pwHighlightLabel');
  if (!btn || !panel) return;

  const items = [...document.querySelectorAll('.test-item')];
  const input = document.getElementById('filterInput');
  const visibleCount = () => items.filter(i => !i.hidden).length;
  const crossItem = items.find(i => i.textContent.includes('Cross-Browser'));

  let run = null;
  let target = null;
  let rafId = 0;
  const pos = { x: innerWidth / 2, y: innerHeight / 2 };
  const aim = { x: pos.x, y: pos.y };

  class Cancelled extends Error {}

  const wait = async ms => {
    await sleep(ms);
    if (run && run.cancelled) throw new Cancelled();
  };

  function frame() {
    if (target) {
      const r = target.getBoundingClientRect();
      hl.style.transform = `translate(${r.left - 4}px, ${r.top - 4}px)`;
      hl.style.width = `${r.width + 8}px`;
      hl.style.height = `${r.height + 8}px`;
      hl.classList.toggle('label-below', r.top < 100);
      aim.x = r.left + Math.min(r.width / 2, 70);
      aim.y = r.top + Math.min(r.height / 2, 40);
    }
    pos.x += (aim.x - pos.x) * 0.14;
    pos.y += (aim.y - pos.y) * 0.14;
    cursor.style.transform = `translate(${pos.x - 4}px, ${pos.y - 3}px)`;
    rafId = requestAnimationFrame(frame);
  }

  async function settleScroll() {
    let last = -1;
    let same = 0;
    const t0 = performance.now();
    while (same < 4 && performance.now() - t0 < 1500) {
      await wait(30);
      if (scrollY === last) same++;
      else { same = 0; last = scrollY; }
    }
  }

  async function point(el, loc) {
    target = el;
    hlLabel.textContent = loc;
    hl.classList.add('visible');
    // Centre the target in the area NOT covered by the sticky header or the
    // trace panel (which is a bottom sheet on narrow screens)
    const pr = panel.getBoundingClientRect();
    const coverBottom = pr.left < 10 ? Math.max(0, innerHeight - pr.top) : 0;
    const headerH = 56;
    const visibleH = innerHeight - coverBottom - headerH;
    const r = el.getBoundingClientRect();
    const topGap = Math.max(12, (visibleH - r.height) / 2);
    window.scrollTo({ top: scrollY + r.top - headerH - topGap, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
    await settleScroll();
    if (!REDUCED_MOTION) {
      const t0 = performance.now();
      while (Math.hypot(aim.x - pos.x, aim.y - pos.y) > 3 && performance.now() - t0 < 1200) await wait(16);
    }
    await wait(REDUCED_MOTION ? 60 : 200);
  }

  function ripple() {
    if (REDUCED_MOTION) return;
    const r = document.createElement('span');
    r.className = 'ghost-ripple';
    r.style.left = `${pos.x}px`;
    r.style.top = `${pos.y}px`;
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 600);
  }

  async function click(el, loc) {
    await point(el, loc);
    ripple();
    el.click();
    await wait(REDUCED_MOTION ? 60 : 300);
  }

  async function fill(text, loc) {
    await point(input, loc);
    ripple();
    input.focus({ preventScroll: true });
    input.value = '';
    for (const ch of text) {
      input.value += ch;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await wait(REDUCED_MOTION ? 10 : 90);
    }
  }

  function expect(cond, message) {
    if (!cond) throw new Error(message);
  }

  const steps = [
    {
      code: "await page.goto('/')",
      async run() {
        target = null;
        hl.classList.remove('visible');
        Filters.set('all', '');
        items.forEach(i => setExpanded(i, false));
        window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
        await settleScroll();
        await wait(250);
      }
    },
    {
      code: "await page.getByRole('button', { name: /Projects/ }).click()",
      run: () => click(document.querySelector('.filter-tab[data-filter="projects"]'), "getByRole('button', { name: /Projects/ })")
    },
    {
      code: "await page.getByPlaceholder('Filter tests...').fill('webkit')",
      run: () => fill('webkit', "getByPlaceholder('Filter tests...')")
    },
    {
      code: "await expect(page.locator('.test-item:visible')).toHaveCount(1)",
      async run() {
        await point(items.find(i => !i.hidden) || input, "locator('.test-item:visible')");
        expect(visibleCount() === 1, `Expected: 1  Received: ${visibleCount()}`);
      }
    },
    {
      code: "await page.getByRole('button', { name: /Cross-Browser/ }).click()",
      run: () => click(crossItem.querySelector('.test-button'), "getByRole('button', { name: /Cross-Browser/ })")
    },
    {
      code: "await expect(page.getByText('toHaveScreenshot')).toBeVisible()",
      async run() {
        await wait(350);
        const el = [...crossItem.querySelectorAll('.step-text')].find(s => s.textContent.includes('toHaveScreenshot'));
        await point(el, "getByText('toHaveScreenshot')");
        const r = el.getBoundingClientRect();
        expect(crossItem.classList.contains('expanded') && r.height > 0, 'Expected: visible  Received: hidden');
      }
    },
    {
      code: "await page.getByPlaceholder('Filter tests...').clear()",
      async run() {
        await point(input, "getByPlaceholder('Filter tests...')");
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await wait(200);
      }
    },
    {
      code: "await page.getByRole('button', { name: /All/ }).click()",
      run: () => click(document.querySelector('.filter-tab[data-filter="all"]'), "getByRole('button', { name: /All/ })")
    },
    {
      code: `await expect(page.locator('.test-item:visible')).toHaveCount(${items.length})`,
      async run() {
        await point(document.querySelector('.filter-tabs'), "locator('.test-item:visible')");
        expect(visibleCount() === items.length, `Expected: ${items.length}  Received: ${visibleCount()}`);
      }
    },
    {
      code: "await page.locator('#timeline .seg-qa').hover()",
      async run() {
        await point(document.querySelector('.timeline-seg.seg-qa'), "locator('#timeline .seg-qa')");
        await wait(500);
      }
    }
  ];

  function renderRows() {
    log.innerHTML = '';
    steps.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'tp-row';
      li.innerHTML = '<span class="tp-icon" aria-hidden="true"></span><code></code><span class="tp-ms"></span>';
      li.querySelector('code').textContent = s.code;
      li.dataset.index = i;
      log.appendChild(li);
    });
  }

  function setStatus(kind, text) {
    status.className = `tp-status ${kind}`;
    status.textContent = text;
  }

  function openPanel() {
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('demo-open');
  }

  function closePanel() {
    if (run && !run.done) { run.cancelled = true; return; }
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('demo-open');
    btn.focus({ preventScroll: true });
  }

  async function start() {
    if (run && !run.done) return;
    const saved = {
      filters: Filters.get(),
      expanded: new Set(items.filter(i => i.classList.contains('expanded')))
    };
    run = { cancelled: false, done: false };
    Demo.running = true;
    btn.disabled = true;
    rerun.hidden = true;
    stopBtn.innerHTML = 'Stop <kbd>Esc</kbd>';
    summary.textContent = '';
    summary.className = 'tp-summary';
    renderRows();
    setStatus('running', 'running');
    openPanel();

    const br = btn.getBoundingClientRect();
    pos.x = aim.x = br.left + 20;
    pos.y = aim.y = br.top + 10;
    if (!REDUCED_MOTION) cursor.classList.add('visible');
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(frame);
    await sleep(450); // let the panel slide in and layout settle

    const rows = [...log.children];
    const t0 = performance.now();
    let passed = 0;
    let failedAt = -1;
    let cancelled = false;

    for (let i = 0; i < steps.length; i++) {
      const row = rows[i];
      row.classList.add('running');
      row.scrollIntoView({ block: 'nearest' });
      const s0 = performance.now();
      try {
        if (run.cancelled) throw new Cancelled();
        await steps[i].run();
        const ms = Math.round(performance.now() - s0);
        row.classList.replace('running', 'passed');
        row.querySelector('.tp-ms').textContent = `${ms}ms`;
        live.textContent = `Step ${i + 1} passed`;
        passed++;
      } catch (err) {
        row.classList.remove('running');
        if (err instanceof Cancelled) { cancelled = true; break; }
        row.classList.add('failed');
        const e = document.createElement('span');
        e.className = 'tp-error';
        e.textContent = err.message;
        row.appendChild(e);
        live.textContent = `Step ${i + 1} failed: ${err.message}`;
        failedAt = i;
        break;
      }
    }

    const secs = ((performance.now() - t0) / 1000).toFixed(1);
    const skipped = steps.length - passed - (failedAt >= 0 ? 1 : 0);
    if (cancelled) {
      setStatus('', 'stopped');
      summary.textContent = `Stopped · ${passed} passed, ${skipped} skipped`;
    } else if (failedAt >= 0) {
      setStatus('failed', 'failed');
      summary.className = 'tp-summary failed';
      summary.textContent = `✗ 1 failed · ${passed} passed (${secs}s)`;
    } else {
      setStatus('passed', 'passed');
      summary.className = 'tp-summary passed';
      summary.textContent = `✓ ${passed} passed (${secs}s)`;
    }
    live.textContent = summary.textContent;

    // Tidy up: hide overlays and restore the visitor's filter/accordion state
    target = null;
    hl.classList.remove('visible');
    cursor.classList.remove('visible');
    setTimeout(() => cancelAnimationFrame(rafId), 300);
    Filters.set(saved.filters.category, saved.filters.query);
    items.forEach(i => setExpanded(i, saved.expanded.has(i)));
    if (document.activeElement === input) input.blur();

    run.done = true;
    Demo.running = false;
    btn.disabled = false;
    rerun.hidden = false;
    stopBtn.textContent = 'Close';
    if (cancelled) closePanel();
  }

  Demo.start = start;
  btn.addEventListener('click', start);
  rerun.addEventListener('click', start);
  stopBtn.addEventListener('click', closePanel);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    if (panel.classList.contains('open')) closePanel();
  });
}

/* ==========================================================================
   Bug hunt easter egg
   ========================================================================== */
const BugHunt = { start() {}, reset() {} };

function initBugHunt() {
  const BUGS = {
    typo: 'A typo',
    date: 'A wrong year',
    link: 'A dead link',
    color: 'An off-brand color',
    icon: 'A crooked icon'
  };
  const ORIGINAL = { typo: 'worklfow', date: '2062' };
  const TOTAL = Object.keys(BUGS).length;
  const wrap = document.getElementById('bugHunt');
  const chip = document.getElementById('bugChip');
  const chipText = document.getElementById('bugChipText');
  const closeBtn = document.getElementById('bugChipClose');
  const pop = document.getElementById('bugPop');
  const popList = document.getElementById('bugPopList');
  const win = document.getElementById('bugWin');
  const winClose = document.getElementById('bugWinClose');
  if (!wrap || !chip) return;

  const load = () => {
    try { return JSON.parse(localStorage.getItem('bugsFound')) || []; } catch { return []; }
  };
  let found = load().filter(id => id in BUGS);
  const bugEls = () => [...document.querySelectorAll('[data-bug]')];

  function applyFix(el) {
    el.classList.add('is-fixed');
    if (el.dataset.fix) el.textContent = el.dataset.fix;
    el.removeAttribute('tabindex');
    el.removeAttribute('role');
    el.removeAttribute('aria-label');
  }

  function render() {
    chipText.textContent = found.length === 0
      ? `Can you find the ${TOTAL} bugs?`
      : found.length === TOTAL ? `${TOTAL}/${TOTAL} bugs fixed. Nice eye!` : `Bugs found: ${found.length}/${TOTAL}`;
    popList.innerHTML = '';
    Object.entries(BUGS).forEach(([id, label]) => {
      const li = document.createElement('li');
      li.textContent = `${found.includes(id) ? '✓' : '○'} ${label}`;
      if (found.includes(id)) li.className = 'found';
      popList.appendChild(li);
    });
  }

  function setHunting(on) {
    document.body.classList.toggle('hunting', on);
    bugEls().forEach(el => {
      if (on && !el.classList.contains('is-fixed')) {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', 'Suspicious element: report bug');
      } else if (!on) {
        el.removeAttribute('tabindex');
        el.removeAttribute('role');
        el.removeAttribute('aria-label');
      }
    });
  }

  function togglePop(open) {
    const show = open !== undefined ? open : pop.hidden;
    pop.hidden = !show;
    chip.setAttribute('aria-expanded', String(show));
    if (show) setHunting(true);
  }

  function burst(x, y) {
    if (REDUCED_MOTION) return;
    const b = document.createElement('span');
    b.className = 'bug-burst';
    b.textContent = '🐞✓';
    b.style.left = `${x}px`;
    b.style.top = `${y}px`;
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 950);
  }

  function confetti() {
    if (REDUCED_MOTION) return;
    const colors = ['#2ead33', '#4ade80', '#18191d', '#e0b252', '#82aaff'];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement('span');
      c.className = 'confetti';
      c.style.left = `${Math.random() * 100}vw`;
      c.style.background = colors[i % colors.length];
      c.style.setProperty('--x', `${(Math.random() - 0.5) * 220}px`);
      c.style.setProperty('--r', `${360 + Math.random() * 720}deg`);
      c.style.setProperty('--d', `${1.6 + Math.random() * 1.4}s`);
      c.style.animationDelay = `${Math.random() * 0.4}s`;
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 3600);
    }
  }

  function report(el, x, y) {
    const id = el.dataset.bug;
    if (found.includes(id)) return;
    found.push(id);
    localStorage.setItem('bugsFound', JSON.stringify(found));
    applyFix(el);
    el.classList.add('just-fixed');
    setTimeout(() => el.classList.remove('just-fixed'), 950);
    burst(x, y);
    wrap.classList.add('show');
    chip.classList.remove('bump');
    void chip.offsetWidth;
    chip.classList.add('bump');
    render();
    showToast(`Bug fixed: ${BUGS[id].toLowerCase()} (${found.length}/${TOTAL})`);
    if (found.length === TOTAL) {
      togglePop(false);
      setHunting(false);
      setTimeout(() => {
        confetti();
        if (win && win.showModal && !win.open) win.showModal();
      }, 500);
    }
  }

  // Capture phase so a bug inside an accordion button doesn't toggle it
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-bug]');
    if (!el || el.classList.contains('is-fixed')) return;
    e.preventDefault();
    e.stopPropagation();
    report(el, e.clientX, e.clientY);
  }, true);

  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest && e.target.closest('[data-bug][tabindex]');
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    const r = el.getBoundingClientRect();
    report(el, r.left + r.width / 2, r.top);
  }, true);

  chip.addEventListener('click', () => togglePop());
  closeBtn.addEventListener('click', () => {
    wrap.classList.remove('show');
    togglePop(false);
    setHunting(false);
    localStorage.setItem('bugHuntHidden', '1');
  });
  document.addEventListener('click', e => {
    if (!pop.hidden && !wrap.contains(e.target) && !e.target.closest('[data-bug]')) togglePop(false);
  });
  if (winClose) winClose.addEventListener('click', () => win.close());
  if (win) win.addEventListener('click', e => { if (e.target === win) win.close(); });

  BugHunt.start = () => {
    localStorage.removeItem('bugHuntHidden');
    wrap.classList.add('show');
    togglePop(true);
    chip.focus({ preventScroll: true });
  };
  BugHunt.reset = () => {
    found = [];
    localStorage.removeItem('bugsFound');
    bugEls().forEach(el => {
      el.classList.remove('is-fixed');
      if (ORIGINAL[el.dataset.bug]) el.textContent = ORIGINAL[el.dataset.bug];
    });
    render();
    BugHunt.start();
    showToast(`Bug hunt reset. ${TOTAL} bugs are back.`);
  };

  // Restore saved progress
  bugEls().forEach(el => { if (found.includes(el.dataset.bug)) applyFix(el); });
  render();
  if (!localStorage.getItem('bugHuntHidden')) {
    setTimeout(() => wrap.classList.add('show'), 2500);
  }
}

/* ==========================================================================
   Command palette (Ctrl/Cmd + K)
   ========================================================================== */
function initCommandPalette() {
  const dialog = document.getElementById('cmdk');
  const input = document.getElementById('cmdkInput');
  const list = document.getElementById('cmdkList');
  const trigger = document.getElementById('cmdkOpen');
  if (!dialog || !input || !list || !dialog.showModal) return;

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const kbd = document.getElementById('cmdkKbd');
  if (kbd && isMac) kbd.textContent = '⌘K';

  const go = sel => () => {
    const el = document.querySelector(sel);
    if (el) el.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
  };
  const openUrl = url => () => window.open(url, '_blank', 'noopener');

  const commands = [
    { g: 'Navigate', icon: '⌁', label: 'Go to Career timeline', k: 'trace history path', run: go('#timeline') },
    { g: 'Navigate', icon: '⌁', label: 'Go to Experience', k: 'work jobs perago', run: go('#experience') },
    { g: 'Navigate', icon: '⌁', label: 'Go to Projects', k: 'portfolio suites e2e api', run: go('#projects') },
    { g: 'Navigate', icon: '⌁', label: 'Go to Skills & tooling', k: 'stack tools', run: go('#skills') },
    { g: 'Navigate', icon: '⌁', label: 'Go to Certifications', k: 'istqb training education', run: go('#credentials') },
    { g: 'Navigate', icon: '⌁', label: 'Go to Contact', k: 'hire talk footer', run: go('#contact') },
    { g: 'Actions', icon: '▶', label: 'Run live test demo', k: 'playwright play watch automation', run: () => Demo.start() },
    { g: 'Actions', icon: '🐞', label: 'Start bug hunt', k: 'game easter egg find bugs', run: () => BugHunt.start() },
    { g: 'Actions', icon: '◐', label: 'Toggle dark / light theme', k: 'theme mode appearance', run: () => toggleTheme() },
    { g: 'Actions', icon: '⇕', label: 'Expand / collapse all details', k: 'open accordion', run: () => document.getElementById('expandAll').click() },
    { g: 'Actions', icon: '⧉', label: 'Copy email address', k: 'contact clipboard mail', hint: EMAIL, run: () => {
      if (navigator.clipboard) navigator.clipboard.writeText(EMAIL).then(() => showToast(`Copied ${EMAIL} to clipboard!`)).catch(() => {});
    } },
    { g: 'Actions', icon: '↺', label: 'Reset bug hunt', k: 'restart game', run: () => BugHunt.reset() },
    { g: 'Links', icon: '✉', label: 'Email Mikiyas', k: 'contact mailto hire', run: () => { location.href = `mailto:${EMAIL}`; } },
    { g: 'Links', icon: '▤', label: 'Open CV / Resume', k: 'pdf print resume', run: openUrl('cv.html') },
    { g: 'Links', icon: 'in', label: 'Open LinkedIn', k: 'profile social', run: openUrl('https://www.linkedin.com/in/mikiyas-sisay/') },
    { g: 'Links', icon: '⌥', label: 'Open GitHub', k: 'code repos', run: openUrl('https://github.com/mikosis123') },
    { g: 'Links', icon: '➤', label: 'Open Telegram', k: 'chat message', run: openUrl('https://t.me/Mikiyas_sisay') }
  ];

  // Substring match beats subsequence ("fuzzy") match; label hits beat keyword hits
  function score(q, text) {
    text = text.toLowerCase();
    const idx = text.indexOf(q);
    if (idx >= 0) return 200 - idx;
    let from = 0;
    let last = -2;
    let s = 0;
    for (const ch of q) {
      const f = text.indexOf(ch, from);
      if (f < 0) return 0;
      s += f === last + 1 ? 3 : 1;
      last = f;
      from = f + 1;
    }
    return s;
  }

  let results = [];
  let active = 0;

  function render() {
    const q = input.value.toLowerCase().trim();
    results = q
      ? commands
          .map(c => ({ c, s: Math.max(score(q, c.label) * 2, score(q, `${c.label} ${c.k} ${c.g}`)) }))
          .filter(r => r.s > 0)
          .sort((a, b) => b.s - a.s)
          .map(r => r.c)
      : commands;
    active = Math.min(active, Math.max(results.length - 1, 0));

    list.innerHTML = '';
    if (!results.length) {
      list.innerHTML = '<li class="cmdk-empty" role="presentation">0 commands matched.</li>';
      input.removeAttribute('aria-activedescendant');
      return;
    }
    let group = '';
    results.forEach((c, i) => {
      if (!q && c.g !== group) {
        group = c.g;
        const h = document.createElement('li');
        h.className = 'cmdk-group';
        h.setAttribute('role', 'presentation');
        h.textContent = group;
        list.appendChild(h);
      }
      const li = document.createElement('li');
      li.className = 'cmdk-item';
      li.id = `cmdk-opt-${i}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === active));
      li.innerHTML = '<span class="cmdk-icon" aria-hidden="true"></span><span class="cmdk-label"></span><span class="cmdk-hint"></span>';
      li.querySelector('.cmdk-icon').textContent = c.icon;
      li.querySelector('.cmdk-label').textContent = c.label;
      li.querySelector('.cmdk-hint').textContent = c.hint || (i === active ? '↵' : '');
      li.addEventListener('mousemove', () => { if (active !== i) { active = i; render(); } });
      li.addEventListener('click', () => choose(i));
      list.appendChild(li);
    });
    input.setAttribute('aria-activedescendant', `cmdk-opt-${active}`);
    const el = document.getElementById(`cmdk-opt-${active}`);
    if (el) el.scrollIntoView({ block: 'nearest' });
  }

  function open() {
    if (dialog.open) return;
    input.value = '';
    active = 0;
    render();
    dialog.showModal();
    input.focus();
  }

  function close() {
    if (dialog.open) dialog.close();
  }

  function choose(i) {
    const c = results[i];
    if (!c) return;
    close();
    setTimeout(() => c.run(), 60);
  }

  input.addEventListener('input', () => { active = 0; render(); });
  input.addEventListener('keydown', e => {
    if (!results.length && e.key !== 'Escape') return;
    if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % results.length; render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + results.length) % results.length; render(); }
    else if (e.key === 'Home') { e.preventDefault(); active = 0; render(); }
    else if (e.key === 'End') { e.preventDefault(); active = results.length - 1; render(); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
    else if (e.key === 'Tab') { e.preventDefault(); }
  });
  dialog.addEventListener('click', e => { if (e.target === dialog) close(); });
  if (trigger) trigger.addEventListener('click', open);

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog.open) close(); else open();
    }
  });
}
