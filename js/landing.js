/**
 * landing.js — Landing page interactions for AI Live Clipper
 * Depends on: main.js (openModal, closeModal, showToast)
 */

// ─── Animated Counter ────────────────────────────────────────────────────────

/**
 * Easing function: easeOutQuart
 * @param {number} t - Progress 0..1
 * @returns {number}
 */
function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

/**
 * Animate a single counter element from 0 to its target value.
 * @param {HTMLElement} el - Element with data-count attribute
 */
function animateCounter(el) {
  if (el.dataset.counted) return; // prevent re-triggering
  el.dataset.counted = 'true';

  const target = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const duration = 2000;
  const startTime = performance.now();

  function formatValue(val) {
    if (target >= 1_000_000) {
      return (val / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
    }
    if (target >= 1_000) {
      return (val / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    // If target is a decimal (e.g. 4.8), show one decimal place
    if (!Number.isInteger(target)) {
      return val.toFixed(1);
    }
    return Math.round(val).toString();
  }

  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeOutQuart(progress);
    const current = eased * target;

    el.textContent = formatValue(current) + suffix;

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = formatValue(target) + suffix;
    }
  }

  requestAnimationFrame(tick);
}

/**
 * Set up IntersectionObserver to trigger counters when visible.
 */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  counters.forEach(el => observer.observe(el));
}

// ─── Stats Section Trigger ───────────────────────────────────────────────────

function initStatsSection() {
  const statsSection = document.querySelector('.stats-section');
  if (!statsSection) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Trigger all counters inside the stats section
        statsSection.querySelectorAll('[data-count]').forEach(animateCounter);
        observer.unobserve(statsSection);
      }
    });
  }, { threshold: 0.2 });

  observer.observe(statsSection);
}

// ─── FAQ Accordion ───────────────────────────────────────────────────────────

function initFAQ() {
  const questions = document.querySelectorAll('.faq-question');
  if (!questions.length) return;

  questions.forEach(question => {
    question.addEventListener('click', () => {
      const item = question.closest('.faq-item');
      if (!item) return;

      const isOpen = item.classList.contains('open');

      // Close all open items
      document.querySelectorAll('.faq-item.open').forEach(openItem => {
        openItem.classList.remove('open');
      });

      // Toggle clicked item (open if it was closed)
      if (!isOpen) {
        item.classList.add('open');
      }
    });
  });
}

// ─── Demo Modal ──────────────────────────────────────────────────────────────

function initDemoModal() {
  const watchDemoBtn = document.getElementById('watchDemoBtn');
  const modalClose = document.getElementById('modalClose');

  if (watchDemoBtn) {
    watchDemoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal('videoModal');
    });
  }

  if (modalClose) {
    modalClose.addEventListener('click', () => {
      closeModal('videoModal');
    });
  }
}

// ─── Smooth Scroll ───────────────────────────────────────────────────────────

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

// ─── Hero CTA Pulse ──────────────────────────────────────────────────────────

function initHeroPulse() {
  const heroBtns = document.querySelectorAll('.hero .btn-primary, .hero-section .btn-primary');
  if (!heroBtns.length) return;

  setTimeout(() => {
    heroBtns.forEach(btn => {
      btn.classList.add('pulse-glow');
    });
  }, 1000);
}

// ─── Init ────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initCounters();
  initStatsSection();
  initFAQ();
  initDemoModal();
  initSmoothScroll();
  initHeroPulse();
});
