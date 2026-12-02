import {
  classMeta,
  leadership,
  galleryItems,
  scheduleDays,
  classMembers
} from './data/classProfile.js';

function sanitizeHref(href) {
  if (typeof href !== 'string') return '#';
  const trimmed = href.trim();
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:')
  ) {
    return trimmed;
  }
  return '#';
}

function sanitizeImagePath(imagePath) {
  if (typeof imagePath !== 'string') return '';
  const trimmed = imagePath.trim();
  return trimmed.startsWith('/images/gallery/') ? trimmed : '';
}

function createIcon(iconClass, extraClasses = '') {
  const icon = document.createElement('i');
  icon.className = `${iconClass || 'ph ph-sparkle'} ${extraClasses}`.trim();
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}

function createEmptyState(iconClass, titleText, descriptionText) {
  const state = document.createElement('div');
  state.className = 'empty-state';
  const title = document.createElement('h3');
  title.className = 'empty-state__title';
  title.textContent = titleText;
  const description = document.createElement('p');
  description.className = 'empty-state__text';
  description.textContent = descriptionText;
  state.append(createIcon(iconClass, 'empty-state__icon'), title, description);
  return state;
}

function renderHeroSection() {
  const classSize = classMembers.length + leadership.core.length + leadership.coordinators.length;
  document.querySelectorAll('[data-class-size]').forEach(element => {
    element.textContent = String(classSize);
  });

  const subtitle = document.getElementById('heroSubtitle');
  if (subtitle) subtitle.textContent = classMeta.subtitle;

  const title = document.getElementById('heroTitleHighlight');
  if (title) {
    title.replaceChildren(document.createTextNode(classMeta.titleHighlight));
    const period = document.createElement('span');
    period.className = 'hero-title__period';
    period.textContent = '.';
    title.appendChild(period);
  }

  const prefix = document.getElementById('heroTitlePrefix');
  if (prefix) prefix.textContent = classMeta.titlePrefix;

  const year = document.getElementById('heroAcademicYear');
  if (year) year.textContent = classMeta.academicYear;

  const valuesGrid = document.getElementById('heroValuesGrid');
  if (valuesGrid) {
    const cards = classMeta.values.map(item => {
      const card = document.createElement('div');
      card.className = 'hero-note';
      const label = document.createElement('span');
      label.className = 'hero-note__label';
      label.textContent = `{ ${item.label}:`;
      const text = document.createElement('span');
      text.className = 'hero-note__text';
      text.textContent = `'${item.text}' },`;
      card.append(label, text);
      return card;
    });
    valuesGrid.replaceChildren(...cards);
  }
}

function createOrganizationNode({ role, name, panelTitle, bio, badge }) {
  const node = document.createElement('div');
  node.className = 'org-chart__node';

  const roleElement = document.createElement('span');
  roleElement.className = 'org-chart__role';
  roleElement.textContent = role;

  const nameButton = document.createElement('button');
  nameButton.type = 'button';
  nameButton.className = 'org-chart__name';
  nameButton.textContent = name;
  nameButton.dataset.personRole = role;
  nameButton.dataset.personName = name;
  nameButton.dataset.personTitle = panelTitle || name;
  nameButton.dataset.personDesc = bio || 'Pengurus kelas X RPL.';
  nameButton.dataset.personBadge = badge || 'Pengurus Kelas';
  nameButton.setAttribute('aria-label', `Lihat detail ${role}: ${name}`);

  node.append(roleElement, nameButton);
  return node;
}

function renderLeadershipSection() {
  const board = document.getElementById('organizationBoard');
  const membersButton = document.getElementById('openMembersBtn');
  const hasLeadership = Boolean(
    leadership.advisor || leadership.core.length || leadership.coordinators.length,
  );

  if (!hasLeadership) {
    board?.replaceChildren(createEmptyState(
      'ph ph-users-three',
      'Pengurus kelas belum dicantumkan',
      'Nama akan ditampilkan setelah dikonfirmasi bersama kelas.',
    ));
  } else {
    const advisorContainer = document.getElementById('strukturAdvisorContainer');
    const advisorConnector = advisorContainer?.nextElementSibling;
    if (advisorContainer) {
      if (leadership.advisor) {
        advisorContainer.hidden = false;
        if (advisorConnector?.classList.contains('org-chart__connector')) {
          advisorConnector.hidden = false;
        }
        advisorContainer.replaceChildren(createOrganizationNode({
          role: leadership.advisor.role,
          name: leadership.advisor.name,
          panelTitle: leadership.advisor.panelTitle,
          bio: leadership.advisor.bio,
          badge: leadership.advisor.badge,
        }));
      } else {
        advisorContainer.replaceChildren();
        advisorContainer.hidden = true;
        if (advisorConnector?.classList.contains('org-chart__connector')) {
          advisorConnector.hidden = true;
        }
      }
    }

    const coreContainer = document.getElementById('strukturCoreGrid');
    if (coreContainer) {
      const tiers = [...new Set(leadership.core.map(person => person.tier || 1))]
        .sort((first, second) => first - second);
      const rows = [];
      tiers.forEach((tier, index) => {
        if (index > 0) {
          const connector = document.createElement('div');
          connector.className = 'org-chart__connector';
          connector.setAttribute('aria-hidden', 'true');
          rows.push(connector);
        }
        const row = document.createElement('div');
        row.className = 'org-chart__tier';
        leadership.core
          .filter(person => (person.tier || 1) === tier)
          .forEach(person => row.appendChild(createOrganizationNode({
            ...person,
            badge: 'Pengurus Inti',
          })));
        rows.push(row);
      });
      coreContainer.replaceChildren(...rows);
    }

    const coordinatorContainer = document.getElementById('strukturCoordinatorGrid');
    const coordinatorConnector = document.getElementById('strukturCoordinatorsConnector');
    if (coordinatorContainer) {
      if (leadership.coordinators.length === 0) {
        coordinatorContainer.replaceChildren();
        coordinatorContainer.hidden = true;
        if (coordinatorConnector) coordinatorConnector.hidden = true;
      } else {
        coordinatorContainer.hidden = false;
        if (coordinatorConnector) coordinatorConnector.hidden = false;
        const row = document.createElement('div');
        row.className = 'org-chart__tier';
        leadership.coordinators.forEach(person => row.appendChild(createOrganizationNode({
          ...person,
          badge: 'Koordinator',
        })));
        coordinatorContainer.replaceChildren(row);
      }
    }
  }

  if (membersButton) {
    membersButton.hidden = classMembers.length === 0;
    membersButton.textContent = `${classMembers.length} Anggota`;
  }

  const memberList = document.getElementById('membersList');
  if (memberList) {
    const items = classMembers.map(name => {
      const item = document.createElement('li');
      item.textContent = name;
      return item;
    });
    memberList.replaceChildren(...items);
  }
}

function renderGallerySection() {
  const gallery = document.getElementById('galleryGrid');
  if (!gallery) return;

  if (galleryItems.length === 0) {
    gallery.replaceChildren(createEmptyState(
      'ph ph-camera',
      'Belum ada dokumentasi kelas',
      'Foto kegiatan dan karya kelas akan ditampilkan di sini setelah dibagikan.',
    ));
    return;
  }

  const cards = galleryItems.map(item => {
    const card = document.createElement('article');
    card.className = 'gallery-card';

    const media = document.createElement('div');
    media.className = 'gallery-card__media';
    const imageSrc = sanitizeImagePath(item.image);
    if (imageSrc) {
      const img = document.createElement('img');
      img.src = imageSrc;
      img.alt = item.alt || item.title || 'Dokumentasi kelas X RPL';
      img.loading = 'lazy';
      img.decoding = 'async';
      media.appendChild(img);
    } else {
      media.appendChild(createIcon(item.iconClass || 'ph ph-camera', 'gallery-card__fallback-icon'));
    }

    const body = document.createElement('div');
    body.className = 'gallery-card__body';
    const title = document.createElement('h3');
    title.className = 'gallery-card__title';
    title.textContent = item.title || 'Dokumentasi';
    const description = document.createElement('p');
    description.className = 'gallery-card__description';
    description.textContent = item.description || '';
    body.append(title, description);

    card.append(media, body);
    return card;
  });

  gallery.replaceChildren(...cards);
}

function renderScheduleSection() {
  const container = document.getElementById('scheduleContainer');
  if (!container) return;

  if (scheduleDays.length === 0) {
    container.replaceChildren(createEmptyState(
      'ph ph-calendar-dots',
      'Jadwal resmi belum tersedia',
      'Bagian ini akan menampilkan jadwal setelah datanya dikonfirmasi.',
    ));
    return;
  }

  const cards = scheduleDays.map(day => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'reference-board schedule-grid-card';
    card.dataset.dayKey = day.dayKey;
    card.setAttribute('aria-label', `Lihat detail jadwal hari ${day.dayName}`);

    const header = document.createElement('div');
    header.className = 'schedule-day-card__header';
    const title = document.createElement('h3');
    title.className = 'schedule-day-card__title';
    title.textContent = day.dayName;
    const count = document.createElement('span');
    count.className = 'schedule-day-card__hours';
    count.textContent = `${day.subjects.length} mapel`;
    header.append(title, count);

    const list = document.createElement('ul');
    list.className = 'schedule-table';
    day.subjects.forEach(subject => {
      const row = document.createElement('li');
      row.className = 'schedule-row';
      const name = document.createElement('span');
      name.className = 'schedule-row__name';
      name.textContent = subject.name;
      const time = document.createElement('span');
      time.className = 'schedule-row__time';
      time.textContent = subject.time;
      row.append(name, time);
      list.appendChild(row);
    });

    card.append(header, list);
    return card;
  });
  container.replaceChildren(...cards);
}

function renderFooterSocials() {
  const container = document.getElementById('footerSocialLinks');
  if (!container) return;

  if (classMeta.socials.length === 0) {
    const section = container.parentElement;
    if (section) section.hidden = true;
    return;
  }

  const section = container.parentElement;
  if (section) section.hidden = false;

  const links = classMeta.socials.map(social => {
    const anchor = document.createElement('a');
    const safeHref = sanitizeHref(social.href);
    anchor.href = safeHref;
    if (safeHref.startsWith('http://') || safeHref.startsWith('https://')) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }
    anchor.title = social.title || social.label;
    anchor.setAttribute('aria-label', social.label);
    anchor.className = 'footer-social';
    anchor.appendChild(createIcon(social.iconClass || 'ph ph-link'));
    return anchor;
  });
  container.replaceChildren(...links);
}

export function renderLandingContent() {
  renderHeroSection();
  renderLeadershipSection();
  renderGallerySection();
  renderScheduleSection();
  renderFooterSocials();
}
