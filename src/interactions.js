import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { announce } from './status.js';
import { scheduleDays } from './data/classProfile.js';

gsap.registerPlugin(ScrollTrigger);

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

  // 2. Right-Side Vertical Pill Navbar via ScrollTrigger
  const sideNavbar = document.getElementById('sideNavbar');
  const sideNavItems = Array.from(document.querySelectorAll('#sideNavbar .side-nav__item'));
  const strukturSection = document.getElementById('struktur');
  const trackedSections = ['about', 'tentang', 'struktur', 'galeri', 'jadwal', 'komentar']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  function setActiveNavItem(activeId) {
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

  if (sideNavbar && strukturSection) {
    ScrollTrigger.create({
      trigger: strukturSection,
      start: 'top 65%',
      onEnter: () => sideNavbar.classList.remove('side-nav--hidden'),
      onLeaveBack: () => sideNavbar.classList.add('side-nav--hidden'),
    });
  }

  trackedSections.forEach(section => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => setActiveNavItem(section.id),
      onEnterBack: () => setActiveNavItem(section.id),
    });
  });

  // 3. GSAP + ScrollTrigger Animations (Respecting prefers-reduced-motion)
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const heroLeftCol = document.getElementById('heroLeftCol');
    const heroRightCol = document.getElementById('heroRightCol');
    const heroSection = document.getElementById('about');
    const heroDepthElements = Array.from(document.querySelectorAll('[data-hero-depth]'));

    // Hero entrance from left & right boundaries
    if (heroLeftCol) {
      gsap.from(heroLeftCol, {
        x: -60,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }

    if (heroRightCol) {
      gsap.from(heroRightCol, {
        x: 60,
        opacity: 0,
        duration: 0.85,
        delay: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }

    // Hero scroll depth parallax: elements move upward and fade out, lower elements move slower
    if (heroSection && heroDepthElements.length > 0) {
      const heroHeight = () => heroSection.offsetHeight || window.innerHeight || 800;

      heroDepthElements.forEach(el => {
        const depthSpeed = Number.parseFloat(el.dataset.heroDepth || '0.25');
        gsap.to(el, {
          y: () => -(heroHeight() * depthSpeed * 0.85),
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: '85% top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });
    }

    // Bottom-to-top depth reveal for each section
    document.querySelectorAll('.depth-section').forEach(section => {
      const layers = section.querySelectorAll('.depth-layer');
      if (layers.length === 0) return;

      gsap.from(layers, {
        y: (_, target) => {
          const speed = Number.parseInt(target.dataset.depthSpeed || '1', 10);
          return 44 + (speed - 1) * 20;
        },
        scale: (_, target) => {
          const speed = Number.parseInt(target.dataset.depthSpeed || '1', 10);
          return 0.98 - (speed - 1) * 0.015;
        },
        opacity: 0,
        duration: 0.8,
        stagger: 0.11,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 84%',
          once: true,
        },
      });
    });

    // Staggered bottom-to-top reveal for schedule cards
    const scheduleCards = document.querySelectorAll('.schedule-grid-card');
    if (scheduleCards.length > 0) {
      gsap.from(scheduleCards, {
        y: 42,
        scale: 0.96,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#scheduleContainer',
          start: 'top 85%',
          once: true,
        },
      });
    }

    const organizationBoard = document.getElementById('organizationBoard');
    const advisorNode = organizationBoard?.querySelector('#strukturAdvisorContainer .org-chart__node');
    const advisorConnector = organizationBoard?.querySelector('#strukturAdvisorContainer + .org-chart__connector');
    const coreGrid = organizationBoard?.querySelector('#strukturCoreGrid');

    if (organizationBoard && (advisorNode || coreGrid?.children.length)) {
      const organizationTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: organizationBoard,
          start: 'top 80%',
          once: true,
        },
      });

      if (advisorNode) {
        organizationTimeline.from(advisorNode, {
          y: 22,
          opacity: 0,
          scale: 0.96,
          duration: 0.48,
          ease: 'power3.out',
        });
      }

      if (advisorConnector) {
        organizationTimeline.from(advisorConnector, {
          scaleY: 0,
          transformOrigin: 'top center',
          duration: 0.24,
          ease: 'power1.out',
        });
      }

      Array.from(coreGrid?.children || []).forEach(stage => {
        if (stage.classList.contains('org-chart__connector')) {
          organizationTimeline.from(stage, {
            scaleY: 0,
            transformOrigin: 'top center',
            duration: 0.24,
            ease: 'power1.out',
          });
          return;
        }

        if (stage.classList.contains('org-chart__tier')) {
          organizationTimeline.from(stage.querySelectorAll('.org-chart__node'), {
            y: 18,
            opacity: 0,
            scale: 0.97,
            duration: 0.42,
            stagger: 0.12,
            ease: 'power3.out',
          });
        }
      });
    }
  });

  // 4. GSAP Overlay Helpers (Bottom-to-Top Depth Enter & Exit)
  let activeOverlay = null;
  let activeTrigger = null;

  function openOverlay(overlayEl, triggerEl) {
    if (!overlayEl) return;

    const backdrop = overlayEl.querySelector('.depth-overlay__backdrop');
    const panel = overlayEl.querySelector('.depth-overlay__panel');

    gsap.killTweensOf([backdrop, panel]);

    activeOverlay = overlayEl;
    activeTrigger = triggerEl || document.activeElement;
    overlayEl.classList.add('is-open');
    overlayEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (prefersReducedMotion) {
      gsap.set(backdrop, { opacity: 1 });
      gsap.set(panel, { opacity: 1, y: 0, scale: 1 });
    } else {
      gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.32, ease: 'power2.out' });
      gsap.fromTo(
        panel,
        { opacity: 0, y: 72, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.46, ease: 'power3.out' },
      );
    }

    const closeBtn = overlayEl.querySelector('.depth-overlay__close');
    closeBtn?.focus();
  }

  function closeOverlay(overlayEl = activeOverlay) {
    if (!overlayEl || !overlayEl.classList.contains('is-open')) return;

    const backdrop = overlayEl.querySelector('.depth-overlay__backdrop');
    const panel = overlayEl.querySelector('.depth-overlay__panel');

    gsap.killTweensOf([backdrop, panel]);

    const finishClose = () => {
      overlayEl.classList.remove('is-open');
      overlayEl.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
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
      gsap.to(backdrop, { opacity: 0, duration: 0.28, ease: 'power2.in' });
      gsap.to(panel, {
        opacity: 0,
        y: -44,
        scale: 0.95,
        duration: 0.32,
        ease: 'power2.in',
        onComplete: finishClose,
      });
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
    detailTitle.textContent = [
      button.dataset.personName,
      button.dataset.personRole,
    ].filter(Boolean).join(' · ');
    detailSubtitle.textContent = button.dataset.personTitle || 'Pengurus Kelas';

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
    detailSubtitle.textContent = `${day.subjects.length} mapel dalam jadwal hari ${day.dayName}`;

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
