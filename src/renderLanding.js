import {
  classMeta,
  leadership,
  scheduleDays,
  classMembers
} from './data/classProfile.js';

function sanitizeHref(href) {
  if (typeof href !== 'string') return '#';
  const trimmed = href.trim();
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:')
  ) {
    return trimmed;
  }
  return '#';
}

function createIcon(iconClass, extraClasses = '') {
  const icon = document.createElement('i');
  icon.className = `${iconClass || 'ph ph-sparkle'} ${extraClasses}`.trim();
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}

function renderHeroSection() {
  if (!classMeta) return;

  const subtitleEl = document.getElementById('heroSubtitle');
  if (subtitleEl && classMeta.subtitle) {
    subtitleEl.textContent = classMeta.subtitle;
  }

  const valuesGrid = document.getElementById('heroValuesGrid');
  if (valuesGrid && Array.isArray(classMeta.values)) {
    const valueCards = classMeta.values.map(item => {
      const card = document.createElement('div');
      card.className = 'hero-note';
      const label = document.createElement('span');
      label.className = 'hero-note__label';
      label.textContent = `{ ${item.label}`;
      const body = document.createElement('span');
      body.className = 'hero-note__text';
      body.textContent = `'${item.text || ''}' },`;
      card.append(label, body);
      return card;
    });
    valuesGrid.replaceChildren(...valueCards);
  }

  const year = document.getElementById('heroAcademicYear');
  if (year) year.textContent = classMeta.academicYear || '';
}

function createOrganizationNode({ role, name, description, badge }) {
  const node = document.createElement('div');
  node.className = 'org-chart__node';

  const roleEl = document.createElement('span');
  roleEl.className = 'org-chart__role';
  roleEl.textContent = role;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'org-chart__name';
  button.textContent = name;
  button.dataset.personRole = role;
  button.dataset.personName = name;
  button.dataset.personDesc = description || 'Pengurus aktif Kelas 10 RPL.';
  button.dataset.personBadge = badge || 'Pengurus Kelas';
  button.setAttribute('aria-label', `Lihat detail ${role}: ${name}`);

  node.append(roleEl, button);
  return node;
}

function renderAdvisorCard(container, advisor) {
  if (!container || !advisor) return;

  container.replaceChildren(createOrganizationNode({
    role: advisor.role || advisor.badge || 'Wali Kelas',
    name: advisor.name,
    description: advisor.bio || '',
    badge: advisor.badge || 'Wali Kelas',
  }));
}

function renderCoreLeadership(container, coreItems) {
  if (!container || !Array.isArray(coreItems)) return;

  const tiers = [...new Set(coreItems.map(item => item.tier || 1))].sort((a, b) => a - b);
  const content = [];

  tiers.forEach((tier, index) => {
    if (index > 0) {
      const connector = document.createElement('div');
      connector.className = 'org-chart__connector';
      connector.setAttribute('aria-hidden', 'true');
      content.push(connector);
    }

    const row = document.createElement('div');
    row.className = 'org-chart__tier';
    coreItems
      .filter(item => (item.tier || 1) === tier)
      .forEach(item => row.appendChild(createOrganizationNode({
        role: item.role,
        name: item.name,
        description: item.description,
        badge: 'Pengurus Inti',
      })));
    content.push(row);
  });

  container.replaceChildren(...content);
}

function renderCoordinators(container, coordinatorItems) {
  if (!container || !Array.isArray(coordinatorItems)) return;
  const connector = document.getElementById('strukturCoordinatorsConnector');

  if (coordinatorItems.length === 0) {
    container.hidden = true;
    if (connector) connector.hidden = true;
    return;
  }

  const tier = document.createElement('div');
  tier.className = 'org-chart__tier';
  coordinatorItems.forEach(item => {
    tier.appendChild(createOrganizationNode({
      role: item.role,
      name: item.name,
      description: item.description,
      badge: 'Koordinator',
    }));
  });

  container.replaceChildren(tier);
  container.hidden = false;
  if (connector) connector.hidden = false;
}

function renderMembersList() {
  const membersList = document.getElementById('membersList');
  if (!membersList || !Array.isArray(classMembers)) return;

  const items = classMembers.map(memberName => {
    const li = document.createElement('li');
    li.className = 'px-4 py-2.5 rounded-xl bg-ocean-900/50 border border-ocean-400/20 text-sm font-medium text-ocean-50 text-center';
    li.textContent = memberName;
    return li;
  });

  membersList.replaceChildren(...items);
}

function renderLeadershipSection() {
  if (!leadership) return;
  const chart = document.getElementById('organizationBoard');
  const hasLeadership = Boolean(
    leadership.advisor ||
    leadership.core?.length ||
    leadership.coordinators?.length
  );
  const membersButton = document.getElementById('openMembersBtn');

  if (!hasLeadership) {
    if (chart) {
      const emptyState = document.createElement('div');
      emptyState.className = 'empty-state';
      const icon = createIcon('ph ph-users-three', 'empty-state__icon');
      const title = document.createElement('h3');
      title.className = 'empty-state__title';
      title.textContent = 'Pengurus kelas belum dicantumkan';
      const detail = document.createElement('p');
      detail.className = 'empty-state__text';
      detail.textContent = 'Nama akan ditampilkan setelah dikonfirmasi bersama kelas.';
      emptyState.append(icon, title, detail);
      chart.replaceChildren(emptyState);
    }
  } else {
    renderAdvisorCard(document.getElementById('strukturAdvisorContainer'), leadership.advisor);
    renderCoreLeadership(document.getElementById('strukturCoreGrid'), leadership.core);
    renderCoordinators(document.getElementById('strukturCoordinatorGrid'), leadership.coordinators);
  }

  if (membersButton) {
    membersButton.hidden = !classMembers.length;
    if (classMembers.length) membersButton.textContent = `${classMembers.length} Anggota`;
  }
  renderMembersList();
}

function createScheduleSubjectItem(subject) {
  const item = document.createElement('li');
  item.className = `schedule-row${subject.isCleaning ? ' schedule-row--activity' : ''}`;

  const info = document.createElement('div');
  info.className = 'schedule-row__info';
  const name = document.createElement('span');
  name.className = 'schedule-row__name';
  name.textContent = subject.name;

  info.appendChild(name);
  const details = [subject.teacher, subject.note].filter(Boolean);
  if (details.length > 0) {
    const detail = document.createElement('span');
    detail.className = 'schedule-row__detail';
    detail.textContent = details.join(' · ');
    info.appendChild(detail);
  }

  const time = document.createElement('span');
  time.className = 'schedule-row__time';
  time.textContent = subject.time;

  item.append(info, time);
  return item;
}

function renderScheduleSection() {
  const scheduleContainer = document.getElementById('scheduleContainer');
  if (!scheduleContainer || !Array.isArray(scheduleDays)) return;

  if (scheduleDays.length === 0) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state schedule-empty-state';
    const icon = createIcon('ph ph-calendar-dots', 'empty-state__icon');
    const title = document.createElement('h3');
    title.className = 'empty-state__title';
    title.textContent = 'Jadwal resmi belum tersedia';
    const detail = document.createElement('p');
    detail.className = 'empty-state__text';
    detail.textContent = 'Bagian ini akan menampilkan jadwal setelah datanya dikonfirmasi. Tidak ada jadwal contoh di sini.';
    emptyState.append(icon, title, detail);
    scheduleContainer.replaceChildren(emptyState);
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

    const dayTitle = document.createElement('h3');
    dayTitle.className = 'schedule-day-card__title';
    dayTitle.textContent = day.dayName;

    const hours = document.createElement('span');
    hours.className = 'schedule-day-card__hours';
    hours.textContent = `${day.subjects.length} mapel`;

    header.append(dayTitle, hours);

    const list = document.createElement('ul');
    list.className = 'schedule-table';
    if (Array.isArray(day.subjects)) {
      day.subjects.forEach(subject => {
        list.appendChild(createScheduleSubjectItem(subject));
      });
    }

    card.append(header, list);
    return card;
  });

  scheduleContainer.replaceChildren(...cards);
}

function renderFooterSocials() {
  const container = document.getElementById('footerSocialLinks');
  if (!container || !Array.isArray(classMeta?.socials)) return;
  if (classMeta.socials.length === 0) {
    if (container.parentElement?.parentElement) container.parentElement.parentElement.hidden = true;
    return;
  }

  const links = classMeta.socials.map(social => {
    const anchor = document.createElement('a');
    const safeHref = sanitizeHref(social.href);
    anchor.href = safeHref;
    anchor.title = social.title || social.label;
    anchor.setAttribute('aria-label', social.label);
    if (safeHref.startsWith('http://') || safeHref.startsWith('https://')) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }
    anchor.className = `w-9 h-9 rounded-xl bg-slate-100 dark:bg-ocean-900 text-slate-600 dark:text-ocean-300 hover:text-white ${social.hoverClass || 'hover:bg-ocean-700'} flex items-center justify-center text-lg transition shadow-sm`;
    anchor.appendChild(createIcon(social.iconClass || 'ph ph-link'));
    return anchor;
  });

  container.replaceChildren(...links);
}

export function renderLandingContent() {
  renderHeroSection();
  renderLeadershipSection();
  renderScheduleSection();
  renderFooterSocials();
}
