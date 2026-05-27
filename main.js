/* ================================================================
   Noir Brew — main.js
   Scroll effects · Menu tabs · Contact form · Nav
   ================================================================ */

'use strict';

/* ── Navbar scroll state ─────────────────────────────────────── */
const nav = document.getElementById('nav');

const onScroll = () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
};

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ── Mobile burger ───────────────────────────────────────────── */
const burger      = document.getElementById('burger');
const mobileMenu  = document.getElementById('mobileMenu');

burger.addEventListener('click', () => {
  const isOpen = burger.classList.toggle('open');
  mobileMenu.classList.toggle('open', isOpen);
  burger.setAttribute('aria-expanded', isOpen);
});

// Close when a mobile link is clicked
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    burger.classList.remove('open');
    mobileMenu.classList.remove('open');
  });
});

/* ── Scroll reveal (IntersectionObserver) ────────────────────── */
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
);

revealElements.forEach(el => revealObserver.observe(el));

/* ── Menu tabs ───────────────────────────────────────────────── */
const tabs   = document.querySelectorAll('.menu__tab');
const panels = document.querySelectorAll('.menu__panel');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;

    // Toggle active tab
    tabs.forEach(t => t.classList.toggle('menu__tab--active', t === tab));

    // Toggle visible panel
    panels.forEach(panel => {
      const isActive = panel.id === `tab-${target}`;
      panel.classList.toggle('menu__panel--active', isActive);

      // Re-trigger reveal for newly shown cards
      if (isActive) {
        panel.querySelectorAll('.reveal:not(.in-view)').forEach((el, i) => {
          setTimeout(() => {
            el.style.transitionDelay = `${i * 0.07}s`;
            el.classList.add('in-view');
          }, 30);
        });
      }
    });
  });
});

/* ── Smooth anchor scroll (enhanced) ────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ── Contact form validation & submit ───────────────────────── */
const form        = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

const validators = {
  name:    v => v.trim().length >= 2
              ? ''
              : 'Please enter your name (at least 2 characters).',
  email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
              ? ''
              : 'Please enter a valid email address.',
  message: v => v.trim().length >= 10
              ? ''
              : 'Your message must be at least 10 characters.',
};

function validateField(name, value) {
  return validators[name] ? validators[name](value) : '';
}

function showError(fieldId, message) {
  const input = document.getElementById(fieldId);
  const error = document.getElementById(`${fieldId}Error`);
  if (!input || !error) return;
  input.classList.toggle('invalid', !!message);
  error.textContent = message;
}

// Live validation on blur
['name', 'email', 'message'].forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('blur', () => {
    const msg = validateField(id, el.value);
    showError(id, msg);
  });
  el.addEventListener('input', () => {
    if (el.classList.contains('invalid')) {
      const msg = validateField(id, el.value);
      showError(id, msg);
    }
  });
});

form.addEventListener('submit', e => {
  e.preventDefault();

  let isValid = true;

  ['name', 'email', 'message'].forEach(id => {
    const el  = document.getElementById(id);
    const msg = validateField(id, el.value);
    showError(id, msg);
    if (msg) isValid = false;
  });

  if (!isValid) return;

  // Simulate async send
  const btn     = form.querySelector('button[type="submit"]');
  const btnText = btn.querySelector('.btn__text');
  btn.disabled  = true;
  btnText.textContent = 'Sending…';

  setTimeout(() => {
    form.querySelectorAll('input, select, textarea').forEach(el => {
      el.value = '';
      el.classList.remove('invalid');
    });
    form.querySelectorAll('.form__error').forEach(el => el.textContent = '');

    btn.disabled = false;
    btnText.textContent = 'Send Message';

    formSuccess.classList.add('visible');
    setTimeout(() => formSuccess.classList.remove('visible'), 5000);
  }, 1200);
});

/* ── Parallax tilt on hero beans (mouse move) ────────────────── */
const heroBeans = document.querySelector('.hero__beans');
if (heroBeans && window.matchMedia('(hover: hover)').matches) {
  document.addEventListener('mousemove', e => {
    const x = (e.clientX / window.innerWidth  - 0.5) * 18;
    const y = (e.clientY / window.innerHeight - 0.5) * 10;
    heroBeans.style.transform = `translate(${x}px, ${y}px)`;
  });
}

/* ── Staggered reveal for cards already in viewport on load ─── */
window.addEventListener('load', () => {
  // Give the browser a frame to paint, then force re-check
  requestAnimationFrame(() => {
    revealElements.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add('in-view');
      }
    });
  });

  // Initial reveal for hot-drink cards with stagger
  document.querySelectorAll('#tab-hot .menu-card').forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.07}s`;
  });
});

/* ── Active nav highlight on scroll ─────────────────────────── */
const sections    = document.querySelectorAll('section[id]');
const navAnchors  = document.querySelectorAll('.nav__links a');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navAnchors.forEach(a => {
        a.classList.toggle(
          'active',
          a.getAttribute('href') === `#${entry.target.id}`
        );
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));
