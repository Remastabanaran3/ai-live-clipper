/**
 * main.js — Global utilities for AI Live Clipper
 * Loaded on every page. Provides navbar, modals, toasts, helpers, and auth state.
 */

// ─── Navbar Scroll Effect ────────────────────────────────────────────────────

function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
}

// ─── Mobile Nav Toggle ───────────────────────────────────────────────────────

function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const navLinks = document.querySelector('.nav-links');
  if (!toggle || !navLinks) return;

  toggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    // Animate hamburger → X
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', isOpen);
  });

  // Close nav when a link is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', false);
    });
  });
}

// ─── Scroll Animation Observer ───────────────────────────────────────────────

function initScrollAnimations() {
  const elements = document.querySelectorAll('[data-animate]');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(() => {
          el.classList.add('animated');
        }, delay);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.15 });

  elements.forEach(el => observer.observe(el));
}

// ─── Modal Helpers ───────────────────────────────────────────────────────────

/**
 * Open a modal by its ID.
 * @param {string} id - The modal element's ID
 */
function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

/**
 * Close a modal by its ID.
 * @param {string} id - The modal element's ID
 */
function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

function initModalHandlers() {
  // Close on overlay (backdrop) click
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      e.target.classList.remove('active');
      document.body.style.overflow = '';
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.active').forEach(modal => {
        modal.classList.remove('active');
        document.body.style.overflow = '';
      });
    }
  });

  // Close buttons with data-modal-close attribute
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-modal-close]');
    if (btn) {
      const modalId = btn.dataset.modalClose;
      closeModal(modalId);
    }
  });
}

// ─── Toast Notifications ─────────────────────────────────────────────────────

/**
 * Show a floating toast notification.
 * @param {string} message - The message to display
 * @param {'success'|'error'|'warning'|'info'} type - Toast type
 */
function showToast(message, type = 'info') {
  // Inject container if not present
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.style.cssText = [
      'position: fixed',
      'bottom: 24px',
      'right: 24px',
      'z-index: 9999',
      'display: flex',
      'flex-direction: column',
      'gap: 10px',
      'pointer-events: none',
    ].join(';');
    document.body.appendChild(container);
  }

  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
  };

  const colors = {
    success: '#22c55e',
    error: '#ef4444',
    warning: '#f59e0b',
    info: '#6366f1',
  };

  const toast = document.createElement('div');
  toast.style.cssText = [
    'display: flex',
    'align-items: center',
    'gap: 10px',
    'padding: 12px 18px',
    'border-radius: 10px',
    'background: #1e1e2e',
    'border: 1px solid rgba(255,255,255,0.1)',
    'color: #e2e8f0',
    'font-size: 14px',
    'font-family: inherit',
    'box-shadow: 0 8px 24px rgba(0,0,0,0.4)',
    'pointer-events: all',
    'cursor: pointer',
    'max-width: 320px',
    'opacity: 0',
    'transform: translateY(12px)',
    'transition: opacity 0.25s ease, transform 0.25s ease',
  ].join(';');

  const icon = document.createElement('span');
  icon.textContent = icons[type] || icons.info;
  icon.style.cssText = `
    width: 22px; height: 22px; border-radius: 50%;
    background: ${colors[type] || colors.info};
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: bold; flex-shrink: 0; color: #fff;
  `;

  const text = document.createElement('span');
  text.textContent = message;

  toast.appendChild(icon);
  toast.appendChild(text);
  container.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    });
  });

  // Dismiss on click
  toast.addEventListener('click', () => dismissToast(toast));

  // Auto-dismiss after 3s
  const timer = setTimeout(() => dismissToast(toast), 3000);
  toast._timer = timer;

  function dismissToast(el) {
    clearTimeout(el._timer);
    el.style.opacity = '0';
    el.style.transform = 'translateY(12px)';
    setTimeout(() => el.remove(), 300);
  }
}

// ─── Format Helpers ──────────────────────────────────────────────────────────

/**
 * Format a large number with K/M suffix.
 * @param {number} n
 * @returns {string} e.g. 2400000 → "2.4M"
 */
function formatNumber(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
}

/**
 * Format a date string as a relative time in Indonesian.
 * @param {string} dateStr - ISO date string or parseable date
 * @returns {string} e.g. "2 jam lalu", "kemarin", "3 hari lalu"
 */
function formatDate(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'baru saja';
  if (diffMin < 60) return `${diffMin} menit lalu`;
  if (diffHour < 24) return `${diffHour} jam lalu`;
  if (diffDay === 1) return 'kemarin';
  if (diffDay < 7) return `${diffDay} hari lalu`;
  if (diffDay < 30) return `${Math.floor(diffDay / 7)} minggu lalu`;
  if (diffDay < 365) return `${Math.floor(diffDay / 30)} bulan lalu`;
  return `${Math.floor(diffDay / 365)} tahun lalu`;
}

/**
 * Format seconds into mm:ss string.
 * @param {number} seconds
 * @returns {string} e.g. 90 → "1:30"
 */
function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// ─── LocalStorage Helpers ────────────────────────────────────────────────────

/**
 * Get a value from localStorage, parsed as JSON.
 * @param {string} key
 * @param {*} fallback - Returned if key is missing or parse fails
 */
function getStorage(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Save a value to localStorage as JSON.
 * @param {string} key
 * @param {*} value
 */
function setStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('setStorage failed:', e);
  }
}

// ─── Auth State ──────────────────────────────────────────────────────────────

const MOCK_USER = {
  id: '1',
  name: 'Rizky Kurniawan',
  email: 'rizky@example.com',
  avatar: 'RK',
  plan: 'free',
  credits: 85,
};

/**
 * Get the currently logged-in user from localStorage.
 * @returns {object|null}
 */
function getCurrentUser() {
  return getStorage('currentUser', null);
}

/**
 * Check if a user is logged in.
 * @returns {boolean}
 */
function isLoggedIn() {
  return getCurrentUser() !== null;
}

// ─── Firebase Ready Helper ────────────────────────────────────────────────────

/**
 * Returns a Promise that resolves with window.FB once firebase.js has
 * finished initializing. Polls every 50ms for up to 5 seconds.
 * @returns {Promise<object>}
 */
function waitForFB() {
  return new Promise((resolve, reject) => {
    if (window.FB) { resolve(window.FB); return; }
    let attempts = 0;
    const interval = setInterval(() => {
      attempts++;
      if (window.FB) {
        clearInterval(interval);
        resolve(window.FB);
      } else if (attempts > 100) { // 5s timeout
        clearInterval(interval);
        reject(new Error('Firebase SDK did not load in time.'));
      }
    }, 50);
  });
}

// ─── Init ────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileNav();
  initScrollAnimations();
  initModalHandlers();
});

// Expose globals
window.openModal = openModal;
window.closeModal = closeModal;
window.showToast = showToast;
window.formatNumber = formatNumber;
window.formatDate = formatDate;
window.formatDuration = formatDuration;
window.getStorage = getStorage;
window.setStorage = setStorage;
window.getCurrentUser = getCurrentUser;
window.isLoggedIn = isLoggedIn;
window.waitForFB = waitForFB;
