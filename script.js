// Theme management (Obsidian / Ivory)
const root = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const themeLabel = document.getElementById('theme-label');
const savedTheme = localStorage.getItem('ds-theme');

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  if (themeLabel) {
    themeLabel.textContent = theme === 'ivory' ? 'Ivory' : 'Obsidian';
  }
  localStorage.setItem('ds-theme', theme);
}

if (savedTheme === 'ivory' || savedTheme === 'obsidian') {
  applyTheme(savedTheme);
}

themeToggle?.addEventListener('click', () => {
  const current = root.getAttribute('data-theme') || 'obsidian';
  applyTheme(current === 'obsidian' ? 'ivory' : 'obsidian');
});

// Mobile navigation
const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.getElementById('nav-links');

menuToggle?.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  });
});

// Scroll reveal + education ring animations
const revealItems = document.querySelectorAll('.reveal');
const ringCircumference = 2 * Math.PI * 36; // r = 36

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');

      const rings = entry.target.querySelectorAll('.score-ring');
      rings.forEach((ring) => {
        const pct = Number(ring.dataset.percent || 0);
        const circle = ring.querySelector('.ring-progress');
        if (circle) {
          circle.style.strokeDashoffset = String(ringCircumference * (1 - pct / 100));
        }
      });

      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.14 }
);

revealItems.forEach((item) => revealObserver.observe(item));

// Scroll progress bar, timeline fill & active section highlight
const scrollBar = document.getElementById('scroll-progress-bar');
const timelineSection = document.getElementById('experience');
const timelineFill = document.getElementById('timeline-fill');
const navAnchors = document.querySelectorAll('.nav-links a[data-nav]');
const trackedSections = Array.from(navAnchors)
  .map((a) => document.getElementById(a.dataset.nav))
  .filter(Boolean);

function onScroll() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  if (scrollBar && docHeight > 0) {
    scrollBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
  }

  if (timelineSection && timelineFill) {
    const rect = timelineSection.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = Math.min(1, Math.max(0, (vh * 0.65 - rect.top) / (rect.height * 0.72)));
    timelineFill.style.height = `${Math.round(progress * 100)}%`;
  }

  let activeId = trackedSections[0]?.id;
  for (const section of trackedSections) {
    if (section.getBoundingClientRect().top <= 160) {
      activeId = section.id;
    }
  }
  navAnchors.forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === activeId);
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Cursor glow
const glow = document.querySelector('.cursor-glow');
window.addEventListener('mousemove', (event) => {
  if (window.innerWidth > 720 && glow) {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }
});

// Interactive BI Pipeline Stage Inspector
const stageDetails = {
  extract: {
    badge: '01 · EXTRACT & VALIDATE',
    text: 'Extracting, validating, and optimizing SQL queries across multiple data sources to establish clean analytical datasets.'
  },
  profile: {
    badge: '02 · DATA PROFILING & CLEANSING',
    text: 'Performing structured data profiling, validation, and quality checks to ensure accuracy before reporting.'
  },
  etl: {
    badge: '03 · ETL TRANSFORMATION',
    text: 'Transforming and loading multi-source data using Python, Power Query, and ETL workflows to reduce manual effort.'
  },
  visualize: {
    badge: '04 · POWER BI, DAX & EXCEL',
    text: 'Developing interactive Power BI and Excel dashboards with DAX calculations to track KPIs and business performance.'
  },
  automate: {
    badge: '05 · AUTOMATED REPORTING & INSIGHTS',
    text: 'Automating recurring reporting workflows and presenting actionable insights to stakeholders for data-driven decisions.'
  }
};

const pipelineNodes = document.querySelectorAll('.pipeline-node');
const readoutBadge = document.getElementById('readout-badge');
const readoutText = document.getElementById('readout-text');

function selectStage(node) {
  const key = node.dataset.stage;
  const info = stageDetails[key];
  if (!info) return;

  pipelineNodes.forEach((n) => n.classList.remove('active'));
  node.classList.add('active');
  if (readoutBadge) readoutBadge.textContent = info.badge;
  if (readoutText) readoutText.textContent = info.text;
}

pipelineNodes.forEach((node) => {
  node.addEventListener('click', () => selectStage(node));
  node.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectStage(node);
    }
  });
});

// Technical Skills category filter
const filterBtns = document.querySelectorAll('.filter-btn');
const skillCards = document.querySelectorAll('.skill-card');

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    skillCards.forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !match);
    });
  });
});

// Project Interactive Console Tabs
const consoleTabs = document.querySelectorAll('.console-tab');
const consoleViews = document.querySelectorAll('.console-view');

consoleTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const viewName = tab.dataset.view;
    consoleTabs.forEach((t) => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');

    consoleViews.forEach((view) => {
      view.classList.toggle('active', view.id === `view-${viewName}`);
    });
  });
});

// Copy to clipboard + Toast
const toast = document.getElementById('toast');
let toastTimer;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const value = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      showToast(`Copied to clipboard: ${value}`);
    } catch {
      showToast(value);
    }
  });
});

// Hero ambient data constellation canvas
const canvas = document.getElementById('hero-constellation');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && !prefersReducedMotion) {
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let nodes = [];
  const pointer = { x: -9999, y: -9999 };

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = canvas.width = rect.width;
    height = canvas.height = rect.height;
    const count = Math.min(44, Math.max(20, Math.floor(width / 32)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      r: Math.random() * 1.6 + 1
    }));
  }

  canvas.parentElement.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  });

  canvas.parentElement.addEventListener('mouseleave', () => {
    pointer.x = -9999;
    pointer.y = -9999;
  });

  function drawConstellation() {
    ctx.clearRect(0, 0, width, height);
    const isIvory = root.getAttribute('data-theme') === 'ivory';
    const dotColor = isIvory ? 'rgba(166, 124, 55, 0.35)' : 'rgba(212, 180, 117, 0.40)';
    const lineBase = isIvory ? '166, 124, 55' : '212, 180, 117';

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;

      if (a.x < 0 || a.x > width) a.vx *= -1;
      if (a.y < 0 || a.y > height) a.vy *= -1;

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 135) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${lineBase}, ${(1 - dist / 135) * 0.16})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      const pdx = a.x - pointer.x;
      const pdy = a.y - pointer.y;
      const pdist = Math.hypot(pdx, pdy);
      if (pdist < 160) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.strokeStyle = `rgba(94, 234, 212, ${(1 - pdist / 160) * 0.25})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }
    requestAnimationFrame(drawConstellation);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  drawConstellation();
}

const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
