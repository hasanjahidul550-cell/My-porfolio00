/* ═════════════════════════════════════════════════════════════
   SCRIPT.JS — Portfolio Website
   Author: YourName | 2026
   ═════════════════════════════════════════════════════════════ */

'use strict';

/* ────────────────────────────────────────────────────────────
   CACHED DOM REFERENCES
   ──────────────────────────────────────────────────────────── */
const scrollProgressBar = document.getElementById('scroll-progress');
const navbar            = document.getElementById('navbar');
const hamburger         = document.getElementById('hamburger');
const mobileOverlay     = document.getElementById('mobile-overlay');
const mobileLinks       = document.querySelectorAll('.mobile-link');
const navLinks          = document.querySelectorAll('.nav-link');
const sections          = document.querySelectorAll('section[id]');
const typewriterEl      = document.getElementById('typewriter');
const statNums          = document.querySelectorAll('.stat-num[data-target]');
const revealEls         = document.querySelectorAll('.reveal');
const filterBtns        = document.querySelectorAll('.filter-btn');
const projectCards      = document.querySelectorAll('.project-card');
const contactForm       = document.getElementById('contact-form');
const formStatus        = document.getElementById('form-status');
const formSubmitBtn     = document.getElementById('form-submit');
const backToTopBtn      = document.getElementById('back-to-top');
const canvas            = document.getElementById('particles-canvas');
const heroSection       = document.querySelector('.hero');
const heroStats         = document.querySelector('.hero-stats');

/* ────────────────────────────────────────────────────────────
   1. SCROLL PROGRESS BAR
   ──────────────────────────────────────────────────────────── */
function updateScrollProgress() {
  const scrolled   = window.scrollY;
  const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
  const percentage = docHeight > 0 ? (scrolled / docHeight) * 100 : 0;
  scrollProgressBar.style.width = percentage + '%';
}

/* ────────────────────────────────────────────────────────────
   2. NAVBAR — SHRINK ON SCROLL + ACTIVE LINK HIGHLIGHT
   ──────────────────────────────────────────────────────────── */
function updateNavbar() {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}

function updateActiveLink() {
  let currentId = '';

  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 120) {
      currentId = section.id;
    }
  });

  navLinks.forEach(link => {
    const isActive = link.getAttribute('href') === '#' + currentId;
    link.classList.toggle('active', isActive);
    link.setAttribute('aria-current', isActive ? 'page' : 'false');
  });
}

/* ────────────────────────────────────────────────────────────
   3. HAMBURGER MOBILE MENU
   ──────────────────────────────────────────────────────────── */
function toggleMenu(open) {
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
  mobileOverlay.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

hamburger.addEventListener('click', () => {
  toggleMenu(!mobileOverlay.classList.contains('open'));
});

// Close on link click
mobileLinks.forEach(link => {
  link.addEventListener('click', () => toggleMenu(false));
});

// Close on backdrop click (clicking overlay but not its children)
mobileOverlay.addEventListener('click', e => {
  if (e.target === mobileOverlay) toggleMenu(false);
});

// Close on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && mobileOverlay.classList.contains('open')) {
    toggleMenu(false);
  }
});

/* ────────────────────────────────────────────────────────────
   4. TYPEWRITER EFFECT
   ──────────────────────────────────────────────────────────── */
const WORDS   = ['Beautifully.', 'Professionally.', 'Responsively.', 'With AI.'];
let wordIdx   = 0;
let charIdx   = 0;
let deleting  = false;

function runTypewriter() {
  const word    = WORDS[wordIdx];
  const display = deleting
    ? word.substring(0, charIdx - 1)
    : word.substring(0, charIdx + 1);

  typewriterEl.textContent = display;
  deleting ? charIdx-- : charIdx++;

  let delay = deleting ? 55 : 95;

  if (!deleting && charIdx === word.length) {
    delay    = 1800;           // pause at full word
    deleting = true;
  } else if (deleting && charIdx === 0) {
    deleting = false;
    wordIdx  = (wordIdx + 1) % WORDS.length;
    delay    = 380;            // pause before next word
  }

  setTimeout(runTypewriter, delay);
}

// Kick off typewriter after short delay so page renders first
setTimeout(runTypewriter, 600);

/* ────────────────────────────────────────────────────────────
   5. COUNTER ANIMATION (hero stats)
   ──────────────────────────────────────────────────────────── */
let countersRan = false;

function animateCounters() {
  if (countersRan) return;
  countersRan = true;

  statNums.forEach(el => {
    const target   = +el.dataset.target;
    const duration = 1600;   // ms
    const fps      = 60;
    const steps    = (duration / 1000) * fps;
    const step     = target / steps;
    let   current  = 0;
    let   frame    = 0;

    const tick = () => {
      frame++;
      // Ease-out: slow down near the end
      const progress = frame / steps;
      const eased    = 1 - Math.pow(1 - progress, 3);
      current        = Math.min(Math.round(eased * target), target);
      el.textContent = current;
      if (current < target) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  });
}

/* Trigger counters when stats strip enters view */
if (heroStats) {
  const counterObserver = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      animateCounters();
      counterObserver.disconnect();
    }
  }, { threshold: 0.6 });

  counterObserver.observe(heroStats);
}

/* ────────────────────────────────────────────────────────────
   6. SCROLL REVEAL
   ──────────────────────────────────────────────────────────── */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold:   0.1,
  rootMargin: '0px 0px -36px 0px'
});

revealEls.forEach(el => revealObserver.observe(el));

/* ────────────────────────────────────────────────────────────
   7. PROJECT FILTER
   ──────────────────────────────────────────────────────────── */
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update button states
    filterBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    const filter = btn.dataset.filter;

    projectCards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;

      if (match) {
        card.classList.remove('hidden');
        // Trigger entrance animation
        card.classList.remove('filter-in');
        void card.offsetWidth;             // reflow to restart animation
        card.classList.add('filter-in');
      } else {
        card.classList.add('hidden');
        card.classList.remove('filter-in');
      }
    });
  });
});

/* ────────────────────────────────────────────────────────────
   8. CONTACT FORM
   ──────────────────────────────────────────────────────────── */
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();

    const originalText = formSubmitBtn.textContent;

    // Loading state
    formSubmitBtn.textContent = 'Sending…';
    formSubmitBtn.disabled    = true;
    formStatus.textContent    = '';
    formStatus.style.color    = '';

    // Simulate async send (replace with real fetch/API call)
    setTimeout(() => {
      const success = true; // swap with real response check

      if (success) {
        formSubmitBtn.textContent         = '✓ Message Sent!';
        formSubmitBtn.style.background    = 'linear-gradient(135deg, #059669, #10b981)';
        formSubmitBtn.style.boxShadow     = '0 0 28px rgba(5,150,105,0.38)';
        formStatus.textContent            = 'Thanks! I\'ll get back to you within 24 hours.';
        formStatus.style.color            = '#4ade80';
        contactForm.reset();

        setTimeout(() => {
          formSubmitBtn.textContent      = originalText;
          formSubmitBtn.style.background = '';
          formSubmitBtn.style.boxShadow  = '';
          formSubmitBtn.disabled         = false;
          formStatus.textContent         = '';
        }, 4000);

      } else {
        formSubmitBtn.textContent = originalText;
        formSubmitBtn.disabled    = false;
        formStatus.textContent    = 'Something went wrong. Please try again.';
        formStatus.style.color    = '#f87171';
      }
    }, 1200);
  });
}

/* ────────────────────────────────────────────────────────────
   9. BACK TO TOP
   ──────────────────────────────────────────────────────────── */
function updateBackToTop() {
  backToTopBtn.classList.toggle('visible', window.scrollY > 420);
}

backToTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ────────────────────────────────────────────────────────────
   10. PARTICLE CANVAS (hero background)
   ──────────────────────────────────────────────────────────── */
const ctx = canvas ? canvas.getContext('2d') : null;
let particles      = [];
let particleAnimId = null;
let heroVisible    = true;

function resizeCanvas() {
  if (!canvas || !heroSection) return;
  canvas.width  = heroSection.offsetWidth;
  canvas.height = heroSection.offsetHeight;
}

class Particle {
  constructor() { this.reset(true); }

  reset(randomY = false) {
    this.x       = Math.random() * canvas.width;
    this.y       = randomY ? Math.random() * canvas.height : canvas.height + 5;
    this.size    = Math.random() * 1.4 + 0.4;
    this.speedX  = (Math.random() - 0.5) * 0.28;
    this.speedY  = -(Math.random() * 0.25 + 0.1);  // drift upward
    this.opacity = Math.random() * 0.45 + 0.08;
    this.color   = Math.random() > 0.5
      ? `rgba(124,58,237,${this.opacity})`
      : `rgba(6,182,212,${this.opacity})`;
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    // Wrap horizontally, reset from bottom when off top
    if (this.x < 0)              this.x = canvas.width;
    if (this.x > canvas.width)   this.x = 0;
    if (this.y < -5)             this.reset(false);
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

function initParticles() {
  if (!canvas) return;
  particles = [];
  // Density: 1 particle per ~12 000px² of hero area, capped at 90
  const count = Math.min(90, Math.floor((canvas.width * canvas.height) / 12000));
  for (let i = 0; i < count; i++) particles.push(new Particle());
}

function drawParticles() {
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  particleAnimId = requestAnimationFrame(drawParticles);
}

function startParticles() {
  if (particleAnimId) return;
  drawParticles();
}

function stopParticles() {
  if (particleAnimId) {
    cancelAnimationFrame(particleAnimId);
    particleAnimId = null;
  }
  if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Only run particles while hero is visible (performance)
if (heroSection && canvas) {
  const heroVisibilityObserver = new IntersectionObserver(entries => {
    heroVisible = entries[0].isIntersecting;
    heroVisible ? startParticles() : stopParticles();
  }, { threshold: 0 });

  heroVisibilityObserver.observe(heroSection);
}

/* ────────────────────────────────────────────────────────────
   11. COMBINED SCROLL HANDLER (single listener for performance)
   ──────────────────────────────────────────────────────────── */
function onScroll() {
  updateScrollProgress();
  updateNavbar();
  updateActiveLink();
  updateBackToTop();
}

window.addEventListener('scroll', onScroll, { passive: true });

/* ────────────────────────────────────────────────────────────
   12. RESIZE HANDLER (debounced)
   ──────────────────────────────────────────────────────────── */
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resizeCanvas();
    initParticles();
  }, 200);
}, { passive: true });

/* ────────────────────────────────────────────────────────────
   INIT — run once on page load
   ──────────────────────────────────────────────────────────── */
(function init() {
  resizeCanvas();
  initParticles();
  onScroll();        // sync UI state without waiting for first scroll
})();
