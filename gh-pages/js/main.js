/* ==========================================================================
   ANTROVA Official Website (gh-pages) - Progressive Interactive Behavior
   - Sticky header scrolled state
   - Accessible mobile navigation drawer (focus trap, Escape, resize unlock)
   - Scroll reveal animations (eager viewport check, hash/print/reduced-motion)
   - Interactive expandable module ledger (hover + click/tap + keyboard)
   - Accessible tab groups (click + arrow keys + hash deep-link scroll)
   - Accessible accordions & documentation TOC scroll-spy
   ========================================================================== */

(() => {
  'use strict';

  document.documentElement.classList.add('js-enabled');

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canHover =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let lastTouchTime = 0;
  window.addEventListener(
    'touchstart',
    () => {
      lastTouchTime = Date.now();
    },
    { passive: true },
  );

  /* 1. Sticky Navbar Scrolled State & Smooth Sliding Pill Indicator */
  const header = document.querySelector('.site-header');
  if (header) {
    const syncHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 18);
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  const navRail = document.querySelector('[data-nav-rail]');
  const navIndicator = document.querySelector('[data-nav-indicator]');
  if (navRail && navIndicator) {
    const navLinks = Array.from(navRail.querySelectorAll('.nav-link'));
    let activeLink =
      navLinks.find((l) => l.getAttribute('aria-current') === 'page') || null;
    let hoveredLink = null;

    const moveIndicator = (target, animate = true) => {
      if (!target || navRail.offsetWidth === 0) {
        navIndicator.classList.remove('is-visible');
        return;
      }
      if (!animate) navIndicator.classList.remove('is-ready');
      navIndicator.style.width = `${target.offsetWidth}px`;
      navIndicator.style.transform = `translateX(${target.offsetLeft}px)`;
      navIndicator.classList.add('is-visible');
      if (!animate) {
        // Trigger reflow before enabling smooth transitions
        void navIndicator.offsetWidth;
        navIndicator.classList.add('is-ready');
      }
    };

    const setActiveLink = (nextLink, animate = true) => {
      if (activeLink === nextLink) return;
      navLinks.forEach((l) => l.classList.remove('is-active'));
      activeLink = nextLink;
      if (activeLink) activeLink.classList.add('is-active');
      if (!hoveredLink) moveIndicator(activeLink, animate);
    };

    if (activeLink) activeLink.classList.add('is-active');
    moveIndicator(activeLink, false);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        moveIndicator(hoveredLink || activeLink, false);
      });
    }

    navLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => {
        hoveredLink = link;
        moveIndicator(link, true);
      });
      link.addEventListener('focus', () => {
        hoveredLink = link;
        moveIndicator(link, true);
      });
      link.addEventListener('click', () => {
        setActiveLink(link, true);
      });
    });

    navRail.addEventListener('mouseleave', () => {
      hoveredLink = null;
      moveIndicator(activeLink, true);
    });
    navRail.addEventListener('focusout', (e) => {
      if (!navRail.contains(e.relatedTarget)) {
        hoveredLink = null;
        moveIndicator(activeLink, true);
      }
    });

    window.addEventListener(
      'resize',
      () => {
        moveIndicator(hoveredLink || activeLink, false);
      },
      { passive: true },
    );

    // On Home page, smoothly track in-page sections (#urutan-kerja, #peran-petugas)
    if (document.body.classList.contains('page-home')) {
      const homeLink = navLinks.find((l) => l.getAttribute('aria-current') === 'page') || navLinks[0];
      const sectionPairs = navLinks
        .filter((l) => (l.getAttribute('href') || '').startsWith('#'))
        .map((l) => ({
          link: l,
          el: document.getElementById(l.getAttribute('href').slice(1)),
        }))
        .filter((x) => x.el);

      if (sectionPairs.length > 0) {
        const syncHomeSection = () => {
          const offset = 160;
          let matched = homeLink;
          for (const pair of sectionPairs) {
            const rect = pair.el.getBoundingClientRect();
            if (rect.top <= offset && rect.bottom > offset) {
              matched = pair.link;
              break;
            }
          }
          setActiveLink(matched, true);
        };
        window.addEventListener('scroll', syncHomeSection, { passive: true });
      }
    }
  }

  /* 2. Accessible Mobile Drawer (with desktop-resize auto-unlock) */
  const menuBtn = document.querySelector('[data-menu-open]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  const backdrop = document.querySelector('[data-mobile-backdrop]');
  const closeBtn = document.querySelector('[data-menu-close]');

  if (menuBtn && drawer && backdrop) {
    let lastFocused = null;
    const focusables = () =>
      Array.from(
        drawer.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );

    const openDrawer = () => {
      lastFocused = document.activeElement;
      drawer.classList.add('is-open');
      backdrop.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      menuBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      const first = focusables()[0];
      if (first) first.focus();
    };

    const closeDrawer = (restoreFocus = true) => {
      if (!drawer.classList.contains('is-open')) return;
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      menuBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      if (restoreFocus && lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    menuBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', () => closeDrawer(true));
    backdrop.addEventListener('click', () => closeDrawer(true));
    drawer.querySelectorAll('a[href]').forEach((a) =>
      a.addEventListener('click', () => closeDrawer(false)),
    );

    if (typeof window.matchMedia === 'function') {
      const desktopMq = window.matchMedia('(min-width: 1024px)');
      const onDesktopResize = (e) => {
        if (e.matches) closeDrawer(false);
      };
      if (typeof desktopMq.addEventListener === 'function') {
        desktopMq.addEventListener('change', onDesktopResize);
      } else if (typeof desktopMq.addListener === 'function') {
        desktopMq.addListener(onDesktopResize);
      }
    }

    document.addEventListener('keydown', (event) => {
      if (!drawer.classList.contains('is-open')) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer(true);
      } else if (event.key === 'Tab') {
        const list = focusables();
        if (list.length === 0) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* 3. Scroll Reveal */
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if (reveals.length > 0) {
    const showVisible = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      reveals.forEach((el) => {
        if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top < vh + 60) {
          el.classList.add('is-visible');
        }
      });
    };

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      reveals.forEach((el) => el.classList.add('is-visible'));
    } else {
      const obs = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '80px 0px 80px 0px', threshold: 0 },
      );
      reveals.forEach((el) => obs.observe(el));
      showVisible();
      window.addEventListener('scroll', showVisible, { passive: true });
      window.addEventListener('resize', showVisible, { passive: true });
      window.addEventListener('load', showVisible);
      window.addEventListener('hashchange', () => setTimeout(showVisible, 120));
      window.addEventListener('beforeprint', () =>
        reveals.forEach((el) => el.classList.add('is-visible')),
      );
    }
  }

  /* 4. Interactive Expandable Cards (Hover on Desktop + Tap/Click + Keyboard) */
  document.querySelectorAll('.icard').forEach((card) => {
    const trigger = card.querySelector('.icard-trigger');
    const panel = card.querySelector('.icard-panel');
    if (!trigger || !panel) return;

    let pinnedOpen = false;
    let hoverTimer = 0;

    const setOpen = (open) => {
      card.classList.toggle('is-open', open);
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    setOpen(trigger.getAttribute('aria-expanded') === 'true');

    trigger.addEventListener('click', () => {
      window.clearTimeout(hoverTimer);
      pinnedOpen = !card.classList.contains('is-open') || !pinnedOpen;
      setOpen(pinnedOpen);
    });

    card.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && card.classList.contains('is-open')) {
        window.clearTimeout(hoverTimer);
        pinnedOpen = false;
        setOpen(false);
        trigger.focus();
      }
    });

    if (canHover) {
      card.addEventListener('mouseenter', () => {
        if (Date.now() - lastTouchTime < 500) return;
        window.clearTimeout(hoverTimer);
        hoverTimer = window.setTimeout(() => {
          setOpen(true);
        }, 70);
      });
      card.addEventListener('mouseleave', () => {
        window.clearTimeout(hoverTimer);
        if (!pinnedOpen) {
          hoverTimer = window.setTimeout(() => {
            setOpen(false);
          }, 120);
        }
      });
    }
  });

  /* 5. Accessible Tab Groups (with hash deep-link scroll) */
  document.querySelectorAll('[data-tabs]').forEach((group) => {
    const buttons = Array.from(group.querySelectorAll('[role="tab"]'));
    const panels = buttons
      .map((btn) => document.getElementById(btn.getAttribute('aria-controls') || ''))
      .filter(Boolean);

    const activate = (nextBtn, focus = false) => {
      const targetId = nextBtn.getAttribute('aria-controls');
      buttons.forEach((btn) => {
        const active = btn === nextBtn;
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.setAttribute('tabindex', active ? '0' : '-1');
      });
      panels.forEach((panel) => {
        const active = panel.id === targetId;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      });
      if (focus) nextBtn.focus();
    };

    const initial =
      buttons.find((b) => b.getAttribute('aria-selected') === 'true') || buttons[0];
    if (initial) activate(initial, false);

    buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => activate(btn, false));
      btn.addEventListener('keydown', (event) => {
        let nextIdx = null;
        if (event.key === 'ArrowRight') nextIdx = (idx + 1) % buttons.length;
        else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + buttons.length) % buttons.length;
        else if (event.key === 'Home') nextIdx = 0;
        else if (event.key === 'End') nextIdx = buttons.length - 1;
        if (nextIdx !== null) {
          event.preventDefault();
          activate(buttons[nextIdx], true);
        }
      });
    });

    const syncHash = () => {
      const h = window.location.hash.replace(/^#/, '');
      if (!h) return;
      const match = buttons.find((b) => b.getAttribute('data-hash') === h);
      if (match) {
        activate(match, false);
        if (!document.getElementById(h)) {
          group.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
  });

  /* 6. Accessible Accordions */
  document.querySelectorAll('.accordion-trigger').forEach((trigger) => {
    const panel = document.getElementById(trigger.getAttribute('aria-controls') || '');
    if (!panel) return;
    const setOpen = (open) => {
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.classList.toggle('is-open', open);
    };
    setOpen(trigger.getAttribute('aria-expanded') === 'true');
    trigger.addEventListener('click', () => {
      setOpen(trigger.getAttribute('aria-expanded') !== 'true');
    });
  });

  /* 7. Documentation TOC Scroll-Spy (with immediate click & bottom-of-page support) */
  const tocLinks = Array.from(document.querySelectorAll('.doc-toc-link[href^="#"]'));
  if (tocLinks.length > 0) {
    const map = new Map();
    tocLinks.forEach((link) => {
      const sec = document.getElementById(link.getAttribute('href').slice(1));
      if (sec) map.set(sec, link);
    });
    const setActive = (target) =>
      tocLinks.forEach((l) => l.classList.toggle('is-active', l === target));

    if (tocLinks[0]) setActive(tocLinks[0]);
    tocLinks.forEach((link) => {
      link.addEventListener('click', () => setActive(link));
    });

    if (typeof IntersectionObserver !== 'undefined') {
      const spy = new IntersectionObserver(
        (entries) => {
          const vis = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (vis.length > 0 && map.has(vis[0].target)) setActive(map.get(vis[0].target));
        },
        { rootMargin: '-92px 0px -58% 0px', threshold: 0.01 },
      );
      map.forEach((_, sec) => spy.observe(sec));
    }

    const syncBottom = () => {
      const docHeight = document.documentElement.scrollHeight;
      if (window.innerHeight + window.scrollY >= docHeight - 24 && tocLinks.length > 0) {
        setActive(tocLinks[tocLinks.length - 1]);
      }
    };
    window.addEventListener('scroll', syncBottom, { passive: true });
  }
})();
