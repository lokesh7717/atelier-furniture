/* =====================================================================
   ATELIER — Smooth Scroll, Navigation, Parallax & Modal Interactions
   ===================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------------------
     1. Header scroll transition, scroll progress hairline & active link
     ------------------------------------------------------------------- */
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.nav-links .nav-link'));
  const observedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (header) {
      header.classList.toggle('scrolled', scrollY > 40);
    }

    if (progressBar && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  if (observedSections.length > 0 && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === activeId);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0 }
    );

    observedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* -------------------------------------------------------------------
     2. Mobile menu toggle
     ------------------------------------------------------------------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  const setMenuOpen = (isOpen) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    mobileMenu.classList.toggle('open', isOpen);
    document.body.classList.toggle('menu-open', isOpen);
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });
  }

  /* -------------------------------------------------------------------
     3. Gentle scroll-reveal observer
     ------------------------------------------------------------------- */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -2% 0px', threshold: 0.04 }
    );

    revealItems.forEach((el) => revealObserver.observe(el));

    // Guarantee elements near the bottom of the page always reveal cleanly
    const revealRemainingAtBottom = () => {
      const nearBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
      if (!nearBottom) return;
      revealItems.forEach((el) => {
        if (!el.classList.contains('is-visible')) {
          el.classList.add('is-visible');
          revealObserver.unobserve(el);
        }
      });
    };

    window.addEventListener('scroll', revealRemainingAtBottom, { passive: true });
    window.addEventListener('resize', revealRemainingAtBottom, { passive: true });
    revealRemainingAtBottom();
  }

  /* -------------------------------------------------------------------
     4. Subtle parallax movement on selected furniture & interior images
     ------------------------------------------------------------------- */
  const parallaxImages = Array.from(document.querySelectorAll('[data-parallax]'));

  if (!prefersReducedMotion && parallaxImages.length > 0) {
    let ticking = false;

    const applyParallax = () => {
      const viewportH = window.innerHeight || 1;

      parallaxImages.forEach((img) => {
        const host = img.closest('[data-parallax-wrapper], .cta-section') || img.parentElement;
        if (!host) return;
        const rect = host.getBoundingClientRect();

        if (rect.bottom < -120 || rect.top > viewportH + 120) return;

        const rawShift = parseFloat(img.dataset.parallax || '16');
        const maxShift = Math.min(rawShift, rect.height * 0.055);
        const centerProgress = (rect.top + rect.height / 2 - viewportH / 2) / (viewportH / 2 + rect.height / 2);
        const clamped = Math.max(-1, Math.min(1, centerProgress));
        const offset = (clamped * maxShift).toFixed(2);
        img.style.setProperty('--parallax-y', `${offset}px`);
      });

      ticking = false;
    };

    const onScrollParallax = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(applyParallax);
      }
    };

    window.addEventListener('scroll', onScrollParallax, { passive: true });
    window.addEventListener('resize', onScrollParallax, { passive: true });
    applyParallax();
  }

  /* -------------------------------------------------------------------
     5. Editorial Detail Modal (Use Cases — "DISCOVER MORE")
     ------------------------------------------------------------------- */
  const modal = document.getElementById('detailModal');
  const modalImage = document.getElementById('modalImage');
  const modalSubtitle = document.getElementById('modalSubtitle');
  const modalTitle = document.getElementById('modalTitle');
  const modalDescription = document.getElementById('modalDescription');
  const modalTriggers = Array.from(document.querySelectorAll('[data-detail-trigger]'));
  const modalCloseEls = Array.from(document.querySelectorAll('[data-modal-close]'));

  let lastFocusedEl = null;

  const openModal = (trigger) => {
    if (!modal || !modalImage || !modalTitle || !modalSubtitle || !modalDescription) return;
    lastFocusedEl = trigger;

    modalTitle.textContent = trigger.dataset.title || '';
    modalSubtitle.textContent = trigger.dataset.subtitle || '';
    modalDescription.textContent = trigger.dataset.description || '';
    modalImage.src = trigger.dataset.image || '';
    modalImage.alt = trigger.dataset.alt || '';

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  };

  const closeModal = () => {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  };

  modalTriggers.forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn));
  });

  modalCloseEls.forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      setMenuOpen(false);
    }
  });
})();
