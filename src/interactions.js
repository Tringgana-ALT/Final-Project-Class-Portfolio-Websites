import { announce } from './status.js';
import { scheduleDays } from './data/classProfile.js';

export function initializeInteractions() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Theme Toggle
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');

  function applyTheme(isDark) {
    if (isDark) {
      document.documentElement.classList.add('dark');
      themeIcon?.classList.replace('ph-moon', 'ph-sun');
      themeToggle?.setAttribute('aria-label', 'Ganti ke tema terang');
    } else {
      document.documentElement.classList.remove('dark');
      themeIcon?.classList.replace('ph-sun', 'ph-moon');
      themeToggle?.setAttribute('aria-label', 'Ganti ke tema gelap');
    }

    try {
      localStorage.setItem('theme_mode', isDark ? 'dark' : 'light');
    } catch {
      announce('Tema berubah, tetapi preferensi tema tidak dapat disimpan di browser ini.');
    }
  }

  try {
    applyTheme(localStorage.getItem('theme_mode') === 'dark');
  } catch {
    applyTheme(false);
    announce('Preferensi tema tidak dapat dibaca dari browser ini.');
  }

  themeToggle?.addEventListener('click', () => {
    applyTheme(!document.documentElement.classList.contains('dark'));
  });

  // 2. Right-Side Vertical Pill Navbar & Hero Depth Parallax
  const sideNavbar = document.getElementById('sideNavbar');
  const sideNavItems = Array.from(document.querySelectorAll('#sideNavbar .side-nav__item'));
  const heroSection = document.getElementById('about');
  const strukturSection = document.getElementById('struktur');
  const heroDepthElements = Array.from(document.querySelectorAll('[data-hero-depth]'));
  const trackedSections = ['about', 'struktur', 'jadwal', 'komentar']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  let scrollTicking = false;

  function updateScrollEffects() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const viewportHeight = window.innerHeight || 800;

    // Show side navbar starting at the second section (#struktur), hidden in Hero
    if (sideNavbar && strukturSection) {
      const strukturRect = strukturSection.getBoundingClientRect();
      const showNav = strukturRect.top <= viewportHeight * 0.65;
      sideNavbar.classList.toggle('side-nav--hidden', !showNav);
    }

    // Update active pill based on current section in view
    if (trackedSections.length > 0 && sideNavItems.length > 0) {
      const probeY = viewportHeight * 0.42;
      let activeId = trackedSections[0].id;

      trackedSections.forEach(section => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= probeY) {
          activeId = section.id;
        }
      });

      sideNavItems.forEach(item => {
        const isActive = item.dataset.section === activeId;
        item.classList.toggle('is-active', isActive);
        if (isActive) {
          item.setAttribute('aria-current', 'true');
        } else {
          item.removeAttribute('aria-current');
        }
      });
    }

    // Hero scroll depth parallax: elements move upward and fade out, lower elements move slower
    if (!prefersReducedMotion && heroSection && heroDepthElements.length > 0) {
      const heroHeight = heroSection.offsetHeight || viewportHeight;
      const clampedScroll = Math.min(Math.max(scrollY, 0), heroHeight);
      const fadeProgress = Math.min(clampedScroll / (heroHeight * 0.72), 1);
      const opacity = Math.max(1 - fadeProgress, 0);

      heroDepthElements.forEach(el => {
        const depthSpeed = Number.parseFloat(el.dataset.heroDepth || '0.25');
        const translateY = -(clampedScroll * depthSpeed);
        el.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0)`;
        el.style.opacity = String(opacity.toFixed(3));
      });
    }
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  }, { passive: true });

  window.addEventListener('resize', updateScrollEffects, { passive: true });
  updateScrollEffects();

  // 3. Bottom-to-Top Depth Reveal for Sections
  const depthSections = document.querySelectorAll('.depth-section');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    depthSections.forEach(section => revealObserver.observe(section));
  } else {
    depthSections.forEach(section => section.classList.add('is-visible'));
  }

  // 4. Overlay Helpers (Bottom-to-Top Depth Enter & Exit)
  let activeOverlay = null;
  let activeTrigger = null;
  let closeTimer = null;

  function openOverlay(overlayEl, triggerEl) {
    if (!overlayEl) return;
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }

    activeOverlay = overlayEl;
    activeTrigger = triggerEl || document.activeElement;
    overlayEl.classList.remove('is-closing');
    overlayEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Force reflow so transition plays cleanly from bottom
    void overlayEl.offsetWidth;
    overlayEl.classList.add('is-open');

    const closeBtn = overlayEl.querySelector('.depth-overlay__close');
    closeBtn?.focus();
  }

  function closeOverlay(overlayEl = activeOverlay) {
    if (!overlayEl || !overlayEl.classList.contains('is-open')) return;

    overlayEl.classList.add('is-closing');
    overlayEl.classList.remove('is-open');
    overlayEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    const finishClose = () => {
      overlayEl.classList.remove('is-closing');
      if (activeOverlay === overlayEl) {
        activeOverlay = null;
      }
      if (activeTrigger && typeof activeTrigger.focus === 'function') {
        activeTrigger.focus();
      }
      activeTrigger = null;
    };

    if (prefersReducedMotion) {
      finishClose();
    } else {
      closeTimer = window.setTimeout(finishClose, 380);
    }
  }

  // 5. Detail Overlay for Struktur People & Jadwal Days
  const detailOverlay = document.getElementById('detailOverlay');
  const detailBadge = document.getElementById('detailOverlayBadge');
  const detailTitle = document.getElementById('detailOverlayTitle');
  const detailSubtitle = document.getElementById('detailOverlaySubtitle');
  const detailBody = document.getElementById('detailOverlayBody');
  const closeDetailBtn = document.getElementById('closeDetailOverlay');

  function showPersonDetail(button) {
    if (!detailOverlay || !detailBadge || !detailTitle || !detailSubtitle || !detailBody) return;

    detailBadge.textContent = button.dataset.personBadge || 'Pengurus Kelas';
    detailTitle.textContent = button.dataset.personName || '';
    detailSubtitle.textContent = button.dataset.personRole || '';

    const descBox = document.createElement('div');
    descBox.className = 'p-4 rounded-2xl bg-slate-50 dark:bg-ocean-950/70 border border-slate-200/80 dark:border-ocean-800 text-sm text-slate-700 dark:text-slate-200 leading-relaxed';
    descBox.textContent = button.dataset.personDesc || 'Pengurus aktif Kelas 10 RPL.';

    detailBody.replaceChildren(descBox);
    openOverlay(detailOverlay, button);
  }

  function showScheduleDetail(button) {
    if (!detailOverlay || !detailBadge || !detailTitle || !detailSubtitle || !detailBody) return;

    const dayKey = button.dataset.dayKey;
    const day = scheduleDays.find(item => item.dayKey === dayKey);
    if (!day) return;

    detailBadge.textContent = 'Jadwal Pelajaran';
    detailTitle.textContent = day.dayName;
    detailSubtitle.textContent = `Jam Belajar: ${day.hoursLabel}`;

    const list = document.createElement('ul');
    list.className = 'space-y-2.5';

    day.subjects.forEach(subject => {
      const li = document.createElement('li');
      li.className = 'p-3.5 rounded-2xl bg-slate-50 dark:bg-ocean-950/70 border border-slate-200/80 dark:border-ocean-800 space-y-1';

      const topRow = document.createElement('div');
      topRow.className = 'flex items-start justify-between gap-2';

      const nameEl = document.createElement('span');
      nameEl.className = 'text-sm font-bold text-slate-900 dark:text-white';
      nameEl.textContent = subject.name;

      const timeEl = document.createElement('span');
      timeEl.className = 'text-xs font-mono text-ocean-600 dark:text-ocean-400 shrink-0';
      timeEl.textContent = subject.time;

      topRow.append(nameEl, timeEl);
      li.appendChild(topRow);

      if (subject.teacher) {
        const teacherEl = document.createElement('p');
        teacherEl.className = 'text-xs text-slate-600 dark:text-slate-300';
        teacherEl.textContent = subject.teacher;
        li.appendChild(teacherEl);
      }

      if (subject.badgeText || subject.note) {
        const metaRow = document.createElement('div');
        metaRow.className = 'flex flex-wrap items-center gap-2 pt-1';

        if (subject.badgeText) {
          const badge = document.createElement('span');
          badge.className = 'px-2 py-0.5 rounded-md bg-ocean-100 dark:bg-ocean-900 text-ocean-700 dark:text-ocean-300 text-[10px] font-mono font-bold';
          badge.textContent = subject.badgeText;
          metaRow.appendChild(badge);
        }

        if (subject.note) {
          const noteEl = document.createElement('span');
          noteEl.className = 'text-[11px] text-amber-600 dark:text-amber-400 font-medium';
          noteEl.textContent = subject.note;
          metaRow.appendChild(noteEl);
        }

        li.appendChild(metaRow);
      }

      list.appendChild(li);
    });

    detailBody.replaceChildren(list);
    openOverlay(detailOverlay, button);
  }

  document.querySelectorAll('.org-chart__name').forEach(button => {
    button.addEventListener('click', () => showPersonDetail(button));
  });

  document.querySelectorAll('.schedule-grid-card').forEach(button => {
    button.addEventListener('click', () => showScheduleDetail(button));
  });

  closeDetailBtn?.addEventListener('click', () => closeOverlay(detailOverlay));

  // 6. Members Overlay ("Anggota")
  const membersOverlay = document.getElementById('membersOverlay');
  const openMembersBtn = document.getElementById('openMembersBtn');
  const closeMembersBtn = document.getElementById('closeMembersOverlay');

  openMembersBtn?.addEventListener('click', () => openOverlay(membersOverlay, openMembersBtn));
  closeMembersBtn?.addEventListener('click', () => closeOverlay(membersOverlay));

  // Backdrop click & Escape key to close any open overlay
  document.querySelectorAll('[data-close-overlay]').forEach(backdrop => {
    backdrop.addEventListener('click', () => {
      const targetId = backdrop.dataset.closeOverlay;
      closeOverlay(document.getElementById(targetId));
    });
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && activeOverlay) {
      closeOverlay(activeOverlay);
    }
  });

  // 7. Emoji Quick Tags & Footer Year
  document.querySelectorAll('[data-emoji]').forEach(button => {
    button.addEventListener('click', () => {
      const textarea = document.getElementById('userMessage');
      if (!textarea) return;
      const addition = ` ${button.dataset.emoji} `;
      if (textarea.value.length + addition.length > textarea.maxLength) {
        announce('Pesan sudah mencapai batas 400 karakter.');
        return;
      }
      textarea.value += addition;
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      textarea.focus();
    });
  });

  const currentYearEl = document.getElementById('currentYear');
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }
}
