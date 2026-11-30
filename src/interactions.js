import { gallery } from './data/gallery.js';
import { renderGalleryItems, renderScheduleContent } from './renderLanding.js';

export function initInteractions() {
  initMobileNav();
  initScheduleTabs();
  initGalleryAndLightbox();
}

function initMobileNav() {
  const toggleBtn = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!toggleBtn || !mobileMenu) return;

  const setOpen = (isOpen) => {
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.hidden = !isOpen;
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  const navLinks = document.querySelectorAll('.nav-links .nav-link');
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.forEach((el) => el.classList.remove('is-active'));
      link.classList.add('is-active');
    });
  });
}

function initScheduleTabs() {
  const container = document.getElementById('schedule-content');
  const tabButtons = document.querySelectorAll('[data-schedule-day]');
  if (!container || tabButtons.length === 0) return;

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const day = btn.getAttribute('data-schedule-day');
      if (!day) return;

      tabButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      container.innerHTML = renderScheduleContent(day);
    });
  });
}

function initGalleryAndLightbox() {
  const galleryContent = document.getElementById('gallery-content');
  const categoryButtons = document.querySelectorAll('[data-gallery-category]');
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxBody = document.getElementById('lightbox-body');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  if (!galleryContent || !lightbox || !lightboxTitle || !lightboxBody) return;

  let currentCategory = 'Semua';
  let currentIndex = 0;

  const getFilteredItems = () =>
    currentCategory === 'Semua'
      ? gallery
      : gallery.filter((item) => item.category === currentCategory);

  const renderLightboxItem = (index) => {
    const items = getFilteredItems();
    if (items.length === 0) return;
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];
    lightboxTitle.textContent = item.title;
    lightboxBody.innerHTML = `
      <div class="media-placeholder media-placeholder-gallery" role="img" aria-label="${item.alt}">
        <span class="media-placeholder-tag">Placeholder Media</span>
        <p class="media-placeholder-alt">ALT: ${item.alt}</p>
      </div>
      <p class="gallery-meta" style="margin-top: 12px;">${item.category} · ${item.date}</p>
    `;
  };

  const openLightbox = (id) => {
    const items = getFilteredItems();
    const idx = items.findIndex((item) => item.id === id);
    if (idx === -1) return;
    renderLightboxItem(idx);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  categoryButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-gallery-category');
      if (!cat) return;
      currentCategory = cat;

      categoryButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      galleryContent.innerHTML = renderGalleryItems(currentCategory);
    });
  });

  galleryContent.addEventListener('click', (event) => {
    const card = event.target.closest('[data-gallery-id]');
    if (!card) return;
    openLightbox(card.getAttribute('data-gallery-id'));
  });

  closeBtn?.addEventListener('click', closeLightbox);
  prevBtn?.addEventListener('click', () => renderLightboxItem(currentIndex - 1));
  nextBtn?.addEventListener('click', () => renderLightboxItem(currentIndex + 1));

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') renderLightboxItem(currentIndex - 1);
    if (event.key === 'ArrowRight') renderLightboxItem(currentIndex + 1);
  });
}
