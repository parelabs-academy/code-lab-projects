/**
 * FlowAI Landing Page — Main JavaScript
 * Vanilla JS, ES6+, no dependencies
 */

'use strict';

// ============================================================
// 1. UTILITY HELPERS
// ============================================================

/**
 * Query selector shorthand
 * @param {string} selector
 * @param {Document|Element} context
 * @returns {Element|null}
 */
const $ = (selector, context = document) => context.querySelector(selector);

/**
 * Query selector all shorthand
 * @param {string} selector
 * @param {Document|Element} context
 * @returns {NodeList}
 */
const $$ = (selector, context = document) => context.querySelectorAll(selector);

/**
 * Debounce a function
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// ============================================================
// 2. STICKY NAV — add/remove 'scrolled' class on scroll
// ============================================================

function initStickyNav() {
  const header = $('#site-header');
  if (!header) return;

  const THRESHOLD = 20;

  function onScroll() {
    if (window.scrollY > THRESHOLD) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on init
}

// ============================================================
// 3. HAMBURGER MENU — toggle mobile nav
// ============================================================

function initHamburger() {
  const hamburger = $('#hamburger');
  const navLinks  = $('#nav-links');
  if (!hamburger || !navLinks) return;

  function openMenu() {
    navLinks.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    navLinks.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
    isOpen ? closeMenu() : openMenu();
  });

  // Close on nav link click (mobile)
  navLinks.addEventListener('click', (e) => {
    if (e.target.classList.contains('nav-link')) {
      closeMenu();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && hamburger.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      hamburger.focus();
    }
  });

  // Close when clicking outside
  document.addEventListener('click', (e) => {
    const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
    if (isOpen && !hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      closeMenu();
    }
  });
}

// ============================================================
// 4. SMOOTH SCROLL — anchor link handling
// ============================================================

function initSmoothScroll() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const href = link.getAttribute('href');
    if (href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Update URL without jumping
    history.pushState(null, '', href);

    // Move focus to the target for accessibility
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
  });
}

// ============================================================
// 5. SCROLL ANIMATIONS — IntersectionObserver
// ============================================================

function initScrollAnimations() {
  const elements = $$('.animate-on-scroll');
  if (!elements.length) return;

  // Respect prefers-reduced-motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    elements.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // animate once
        }
      });
    },
    {
      root: null,
      rootMargin: '0px 0px -60px 0px', // trigger slightly before fully in view
      threshold: 0.1,
    }
  );

  elements.forEach(el => observer.observe(el));
}

// ============================================================
// 6. FAQ ACCORDION — accessible toggle
// ============================================================

function initFAQ() {
  const faqList = $('.faq-list');
  if (!faqList) return;

  faqList.addEventListener('click', (e) => {
    const btn = e.target.closest('.faq-question');
    if (!btn) return;

    const isExpanded = btn.getAttribute('aria-expanded') === 'true';
    const answerId   = btn.getAttribute('aria-controls');
    const answer     = document.getElementById(answerId);

    if (!answer) return;

    // Toggle current item
    if (isExpanded) {
      btn.setAttribute('aria-expanded', 'false');
      answer.hidden = true;
    } else {
      btn.setAttribute('aria-expanded', 'true');
      answer.hidden = false;
    }
  });

  // Keyboard navigation — arrow keys between items
  faqList.addEventListener('keydown', (e) => {
    const btn = e.target.closest('.faq-question');
    if (!btn) return;

    const items = [...$$('.faq-question', faqList)];
    const idx   = items.indexOf(btn);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(idx + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  });
}

// ============================================================
// 7. BUTTON RIPPLE EFFECT — visual micro-interaction
// ============================================================

function initButtonRipple() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    const ripple = document.createElement('span');
    ripple.classList.add('ripple-effect');

    const rect  = btn.getBoundingClientRect();
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top  = `${e.clientY - rect.top}px`;

    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
}

// ============================================================
// 8. ACTIVE NAV LINK — highlight based on scroll position
// ============================================================

function initActiveNav() {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link[href^="#"]');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const id = entry.target.id;
        navLinks.forEach((link) => {
          const matches = link.getAttribute('href') === `#${id}`;
          link.classList.toggle('active', matches);
          link.setAttribute('aria-current', matches ? 'location' : '');
        });
      });
    },
    {
      rootMargin: `-${72}px 0px -50% 0px`,
      threshold: 0,
    }
  );

  sections.forEach(s => observer.observe(s));
}

// ============================================================
// 9. HERO — trigger page-load animations once fonts are loaded
// ============================================================

function initHeroAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    // Make all hero elements visible immediately
    $$('.animate-fade-in-up').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  // Elements already have CSS animation — just ensure they're rendered
  // after the font is loaded for pixel-perfect first paint
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      document.body.classList.add('fonts-loaded');
    });
  } else {
    document.body.classList.add('fonts-loaded');
  }
}

// ============================================================
// 10. PRICING TOGGLE — optional annual/monthly switch (hooks)
// ============================================================

function initPricingToggle() {
  // Future enhancement: add annual/monthly billing toggle
  // Prices stored as data-monthly and data-annual attributes
  const priceEls = $$('[data-monthly]');
  if (!priceEls.length) return;

  // No-op for now — ready for extension
}

// ============================================================
// 11. KEYBOARD TRAP — prevent focus from leaving open mobile nav
// ============================================================

function trapFocus(element) {
  const focusable = [...element.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )];

  const first = focusable[0];
  const last  = focusable[focusable.length - 1];

  element.addEventListener('keydown', function handler(e) {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  });
}

// ============================================================
// 12. INIT — run everything when DOM is ready
// ============================================================

function init() {
  initStickyNav();
  initHamburger();
  initSmoothScroll();
  initScrollAnimations();
  initFAQ();
  initButtonRipple();
  initActiveNav();
  initHeroAnimations();
  initPricingToggle();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
