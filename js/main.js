/* ==========================================================================
   HASEEB BUTT — PORTFOLIO
   Vanilla JavaScript (no dependencies, progressive enhancement)
   ========================================================================== */

(function () {
  'use strict';

  const root = document.documentElement;

  /* ------------------------------------------------------------------------
     1. HANGING LAMP — DARK / LIGHT THEME TOGGLE
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-toggle-label');
  const metaThemeColor = document.getElementById('meta-theme-color');

  // Enable scroll-reveal styling only when JS runs
  root.classList.add('js-ready');

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    root.setAttribute('data-theme', theme);

    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute(
        'aria-label',
        isDark
          ? 'Pull hanging light to turn light mode on'
          : 'Pull hanging light to switch to dark mode'
      );
    }

    if (themeLabel) {
      themeLabel.textContent = isDark ? 'OFF' : 'ON';
    }

    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', isDark ? '#0A0A0A' : '#FFFFFF');
    }
  }

  // Sync initial hanging lamp state with whatever theme the inline head script applied
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);

      // Restart pull-and-pendulum animation on each pull
      themeToggle.classList.remove('is-pulling');
      void themeToggle.offsetWidth;
      themeToggle.classList.add('is-pulling');

      try {
        localStorage.setItem('hb-theme', nextTheme);
      } catch (e) {
        // Ignore storage errors (e.g. private browsing)
      }
    });

    themeToggle.addEventListener('animationend', (event) => {
      if (event.animationName === 'lamp-pull-swing') {
        themeToggle.classList.remove('is-pulling');
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. MOBILE MENU TOGGLE
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  function closeMobileNav() {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileNav.hidden = true;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileNav.hidden = isOpen;
    });

    // Close menu when a link is clicked
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });

    // Close menu on Escape key
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMobileNav();
        menuToggle.focus();
      }
    });

    // Close mobile menu when resizing up to desktop
    const desktopQuery = window.matchMedia('(min-width: 1081px)');
    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener('change', (e) => {
        if (e.matches) closeMobileNav();
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. LIVE LOCAL TIME — LAHORE, PAKISTAN (Asia/Karachi, UTC+5)
     ------------------------------------------------------------------------ */
  const timeEl = document.getElementById('local-time');

  function updateLocalTime() {
    if (!timeEl) return;
    try {
      const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Karachi',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      timeEl.textContent = `${formatter.format(new Date())} PKT`;
    } catch (e) {
      timeEl.textContent = 'UTC+5';
    }
  }

  updateLocalTime();
  setInterval(updateLocalTime, 30000);

  /* ------------------------------------------------------------------------
     4. PORTRAIT IMAGE GRACEFUL FALLBACK
     ------------------------------------------------------------------------ */
  const portraitFrame = document.getElementById('portrait-frame');
  const portraitImg = document.getElementById('portrait-img');

  function showPortraitPlaceholder() {
    if (portraitFrame) {
      portraitFrame.classList.add('is-missing');
    }
  }

  if (portraitImg && portraitFrame) {
    portraitImg.addEventListener('error', showPortraitPlaceholder);
    portraitImg.addEventListener('load', () => {
      portraitFrame.classList.remove('is-missing');
    });

    // Handle images that already finished failing before listener attached
    if (portraitImg.complete && portraitImg.naturalWidth === 0) {
      showPortraitPlaceholder();
    }
  }

  /* ------------------------------------------------------------------------
     5. PROJECT CATEGORY FILTER
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectRows = document.querySelectorAll('.project-row');

  if (filterBtns.length && projectRows.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        projectRows.forEach((row) => {
          const category = row.getAttribute('data-category');
          const visible = filter === 'all' || category === filter;
          row.classList.toggle('is-hidden', !visible);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. COPY EMAIL BUTTON
     ------------------------------------------------------------------------ */
  const copyBtn = document.getElementById('copy-email');
  const copyStatus = document.getElementById('copy-status');

  if (copyBtn) {
    const defaultText = copyBtn.textContent.trim();
    let resetTimer;

    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email');
      if (!email) return;

      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch (e) {
          copied = false;
        }
      }

      if (!copied) {
        try {
          const helper = document.createElement('textarea');
          helper.value = email;
          helper.setAttribute('readonly', '');
          helper.style.position = 'fixed';
          helper.style.opacity = '0';
          document.body.appendChild(helper);
          helper.select();
          copied = document.execCommand('copy');
          document.body.removeChild(helper);
        } catch (e) {
          copied = false;
        }
      }

      copyBtn.textContent = copied ? 'Copied' : 'Select Email';
      if (copyStatus) {
        copyStatus.textContent = copied
          ? `Copied ${email} to clipboard.`
          : `Could not copy automatically. Email address is ${email}.`;
      }

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.textContent = defaultText;
        if (copyStatus) copyStatus.textContent = '';
      }, 2200);
    });
  }

  /* ------------------------------------------------------------------------
     7. ACTIVE NAV SECTION HIGHLIGHTING
     ------------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll('.site-nav__link');
  const sections = document.querySelectorAll('main section[id]');

  if (navLinks.length && sections.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              const match = link.getAttribute('href') === `#${id}`;
              link.classList.toggle('is-active', match);
            });
          }
        });
      },
      {
        rootMargin: '-25% 0px -60% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     8. SWISS 12-COLUMN GRID OVERLAY TOGGLE
     ------------------------------------------------------------------------ */
  const gridToggle = document.getElementById('grid-toggle');
  const gridOverlay = document.getElementById('grid-overlay');

  if (gridToggle && gridOverlay) {
    gridToggle.addEventListener('click', () => {
      const visible = gridOverlay.classList.toggle('is-visible');
      gridToggle.setAttribute('aria-pressed', String(visible));
      gridToggle.textContent = visible ? 'Hide Grid' : 'Show Grid';
    });
  }

  /* ------------------------------------------------------------------------
     9. SCROLL-TRIGGERED SECTION REVEALS
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('[data-reveal]');

  if (revealItems.length) {
    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              observer.unobserve(entry.target);
            }
          });
        },
        {
          rootMargin: '0px 0px -8% 0px',
          threshold: 0.08,
        }
      );

      revealItems.forEach((el) => revealObserver.observe(el));
    } else {
      revealItems.forEach((el) => el.classList.add('is-revealed'));
    }
  }

  /* ------------------------------------------------------------------------
     10. SCROLL PROGRESS HAIRLINE
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('scroll-progress');
  let ticking = false;

  function updateScrollProgress() {
    if (!progressBar) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
    ticking = false;
  }

  if (progressBar) {
    updateScrollProgress();
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateScrollProgress);
          ticking = true;
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', updateScrollProgress, { passive: true });
  }
})();
