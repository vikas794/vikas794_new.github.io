/**
 * script.js — Vikas Jaiswal Portfolio
 * Covers: cursor, nav scroll, typewriter, intersection observer,
 *         count-up metrics, hamburger menu, map modal, back-to-top
 */

'use strict';

/* ============================================================
   UTILS
============================================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const onDom = (fn) => {
  if (document.readyState !== 'loading') fn();
  else document.addEventListener('DOMContentLoaded', fn);
};

/* ============================================================
   CUSTOM CURSOR
============================================================ */
function initCursor() {
  const cursor   = $('#cursor');
  const follower = $('#cursorFollower');
  if (!cursor || !follower) return;
  // Only activate on devices with a precise pointer
  if (!window.matchMedia('(pointer: fine)').matches) return;

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;
  let rafId;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  // Smooth follower via rAF
  function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';
    rafId = requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Hover effect on interactive elements
  const hoverSelectors = 'a, button, [role="button"], .skill-card, .highlight-card, .cert-card, .exp-card, .contact-link';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverSelectors)) {
      cursor.classList.add('hovered');
      follower.classList.add('hovered');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverSelectors)) {
      cursor.classList.remove('hovered');
      follower.classList.remove('hovered');
    }
  });
}

/* ============================================================
   NAV — scroll state & active link
============================================================ */
function initNav() {
  const nav = $('#nav');
  if (!nav) return;

  // Add scrolled class
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
    updateActiveLink();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Active link based on scroll position
  function updateActiveLink() {
    const sections = $$('section[id], div[id]');
    const scrollY = window.scrollY + 80;
    sections.forEach((sec) => {
      const link = $(`.nav-link[href="#${sec.id}"]`);
      if (!link) return;
      const top    = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      link.style.color = (scrollY >= top && scrollY < bottom) ? 'var(--accent)' : '';
    });
  }
}

/* ============================================================
   HAMBURGER MENU
============================================================ */
function initHamburger() {
  const btn  = $('#hamburger');
  const menu = $('#mobileMenu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const isOpen = btn.classList.toggle('open');
    menu.classList.toggle('open', isOpen);
    btn.setAttribute('aria-expanded', isOpen);
  });

  // Close on link click
  $$('.mobile-link').forEach((link) => {
    link.addEventListener('click', () => {
      btn.classList.remove('open');
      menu.classList.remove('open');
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!btn.contains(e.target) && !menu.contains(e.target)) {
      btn.classList.remove('open');
      menu.classList.remove('open');
    }
  });
}

/* ============================================================
   TYPEWRITER
============================================================ */
function initTypewriter() {
  const el = $('#typedText');
  if (!el) return;

  const phrases = [
    'Java Backend Developer',
    'Spring Boot Specialist',
    'REST API Engineer',
    'JWT & OAuth2 Expert',
    'AWS Certified Builder',
  ];

  let phraseIdx = 0;
  let charIdx   = 0;
  let deleting  = false;
  let pauseMs   = 0;

  function tick() {
    const phrase = phrases[phraseIdx];

    if (deleting) {
      charIdx--;
    } else {
      charIdx++;
    }

    el.textContent = phrase.slice(0, charIdx);

    if (!deleting && charIdx === phrase.length) {
      // Finished typing — pause then delete
      pauseMs = 1800;
      deleting = true;
    } else if (deleting && charIdx === 0) {
      // Finished deleting — move to next phrase
      deleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      pauseMs = 300;
    }

    const speed = deleting ? 45 : 80;
    setTimeout(tick, pauseMs || speed);
    pauseMs = 0;
  }

  setTimeout(tick, 600);
}

/* ============================================================
   INTERSECTION OBSERVER — reveal on scroll
============================================================ */
function initScrollReveal() {
  const items = $$('[data-animate], [data-animate-left], [data-animate-right]');
  if (!items.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

/* ============================================================
   COUNT-UP METRICS
============================================================ */
function initCountUp() {
  const nums = $$('[data-count]');
  if (!nums.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el     = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const dur    = 1200;
        const step   = dur / target;
        let current  = 0;

        const timer = setInterval(() => {
          current = Math.min(current + 1, target);
          el.textContent = current;
          if (current >= target) clearInterval(timer);
        }, step);

        observer.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  nums.forEach((el) => observer.observe(el));
}

/* ============================================================
   MAP MODAL
============================================================ */
function initMapModal() {
  const btn     = $('#locationBtn');
  const modal   = $('#mapModal');
  const overlay = $('#mapOverlay');
  const close   = $('#mapClose');
  const frame   = $('#mapFrame');
  if (!btn || !modal || !overlay) return;

  function openMap() {
    // Lazy-load the iframe src
    if (frame && !frame.src && frame.dataset.src) {
      frame.src = frame.dataset.src;
    }
    modal.classList.add('active');
    overlay.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    close && close.focus();
  }

  function closeMap() {
    modal.classList.remove('active');
    overlay.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    btn.focus();
  }

  btn.addEventListener('click', openMap);
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMap(); }
  });

  close  && close.addEventListener('click', closeMap);
  overlay.addEventListener('click', closeMap);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeMap();
  });
}

/* ============================================================
   BACK TO TOP
============================================================ */
function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ============================================================
   SKILL CARD — stagger delay on enter
============================================================ */
function initSkillStagger() {
  const grid = $('.skills-grid');
  if (!grid) return;

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        $$('.skill-card').forEach((card, i) => {
          card.style.animationDelay = `${i * 0.08}s`;
        });
        observer.disconnect();
      }
    },
    { threshold: 0.1 }
  );
  observer.observe(grid);
}

/* ============================================================
   SMOOTH ANCHOR SCROLL (offset for fixed nav)
============================================================ */
function initSmoothScroll() {
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id  = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const navH = 64;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ============================================================
   INIT ALL
============================================================ */
onDom(() => {
  initCursor();
  initNav();
  initHamburger();
  initTypewriter();
  initScrollReveal();
  initCountUp();
  initMapModal();
  initBackToTop();
  initSkillStagger();
  initSmoothScroll();

  // Hero animations fire immediately
  $$('#hero [data-animate]').forEach((el, i) => {
    el.style.animationDelay = `${i * 0.12}s`;
    el.classList.add('visible');
  });
  $$('#hero [data-animate-right]').forEach((el, i) => {
    el.style.animationDelay = `${0.3 + i * 0.1}s`;
    el.classList.add('visible');
  });
});
