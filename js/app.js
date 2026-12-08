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
});

/* ==========================================================================
   Black & White (Dark / Light) Theme Toggle
   (initial theme is applied by the inline script in <head> to avoid a flash)
   ========================================================================== */
function initTheme() {
  const toggleBtn = document.getElementById('themeToggle');
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  updateThemeIcon(current);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const now = document.documentElement.getAttribute('data-theme') || 'light';
      const next = now === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      updateThemeIcon(next);
      showToast(`Switched to ${next} theme`);
    });
  }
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

  const clear = document.getElementById('clearFilters');
  if (clear) {
    clear.addEventListener('click', () => {
      state.category = 'all';
      state.query = '';
      if (input) input.value = '';
      tabs.forEach(t => t.classList.toggle('active', t.dataset.filter === 'all'));
      apply();
    });
  }
}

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
  if (!bar) return;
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
