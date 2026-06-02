/* =========================================================
   TRIÂNGULO LOCADORA - SCRIPT.JS
   ========================================================= */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. AOS INIT ---------- */
  if (window.AOS) {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80,
      disable: prefersReducedMotion
    });
  }

  /* ---------- 2. HEADER SCROLL EFFECT ---------- */
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (!header) return;
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 3. MENU MOBILE TOGGLE ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  const body = document.body;

  function closeMenu() {
    if (!mainNav || !menuToggle) return;
    mainNav.classList.remove('is-open');
    menuToggle.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    body.style.overflow = '';
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      menuToggle.classList.toggle('is-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      body.style.overflow = isOpen ? 'hidden' : '';
    });

    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- 4. ACTIVE NAV LINK ON SCROLL ---------- */
  const navLinks = document.querySelectorAll('.main-nav .nav-link');
  const sections = Array.from(navLinks)
    .map(l => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(l => {
            l.classList.toggle('active', l.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    sections.forEach(s => obs.observe(s));
  }

  /* ---------- 5. GSAP HERO ANIMATION ---------- */
  if (window.gsap && !prefersReducedMotion) {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero-badge', { y: 20, opacity: 0, duration: 0.6 })
      .from('.hero-title', { x: -60, opacity: 0, duration: 0.9 }, '-=0.2')
      .from('.hero-sub',   { x: -40, opacity: 0, duration: 0.8 }, '-=0.5');
  }

  /* ---------- 6. SMOOTH SCROLL ANCHORS ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 80;
      const top = target.getBoundingClientRect().top + window.pageYOffset - headerH + 2;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------- 7. EQUIPMENT CARD STAGGER ON SCROLL (via ScrollTrigger) ---------- */
  if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.diferencial-item').forEach((item, i) => {
      gsap.from(item, {
        scale: 0.85,
        opacity: 0,
        duration: 0.5,
        delay: i * 0.08,
        scrollTrigger: { trigger: '.diferenciais-bar', start: 'top 85%' }
      });
    });
  }

  /* ---------- 8. LAZY ENHANCE IMAGES ---------- */
  document.querySelectorAll('img[loading="lazy"]').forEach(img => {
    if (img.complete) {
      img.classList.add('is-loaded');
    } else {
      img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
    }
  });

  /* ---------- 9. LIGHTBOX LABORATÓRIO ---------- */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbCaption = document.getElementById('lightboxCaption');
  const lbCounter = document.getElementById('lightboxCounter');
  const lbClose = document.getElementById('lightboxClose');
  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');
  const labItems = Array.from(document.querySelectorAll('.lab-item'));
  let lbIndex = 0;

  function openLightbox(i) {
    if (!lightbox || !labItems.length) return;
    lbIndex = (i + labItems.length) % labItems.length;
    const item = labItems[lbIndex];
    const img = item.querySelector('img');
    const tag = item.querySelector('.lab-tag');
    lbImg.src = item.getAttribute('href') || img.src;
    lbImg.alt = img.alt || '';
    lbCaption.textContent = tag ? tag.textContent.trim() : (img.alt || '');
    lbCounter.textContent = (lbIndex + 1) + ' / ' + labItems.length;
    lightbox.hidden = false;
    document.body.classList.add('lb-open');
    lbClose.focus();
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove('lb-open');
    lbImg.src = '';
  }
  function navLightbox(dir) { openLightbox(lbIndex + dir); }

  labItems.forEach((item, i) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      openLightbox(i);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => navLightbox(-1));
  if (lbNext) lbNext.addEventListener('click', () => navLightbox(1));
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (lightbox && !lightbox.hidden) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') navLightbox(1);
      else if (e.key === 'ArrowLeft') navLightbox(-1);
    }
  });

  let touchX = 0;
  if (lightbox) {
    lightbox.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) navLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ---------- 10. CURRENT YEAR ---------- */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

})();
