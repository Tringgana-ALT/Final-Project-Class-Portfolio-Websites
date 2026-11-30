import { classInfo } from './data/class.js';
import { schedule, scheduleDays } from './data/schedule.js';
import { organization } from './data/organization.js';
import { members } from './data/members.js';
import { gallery, galleryCategories } from './data/gallery.js';
import { announcements } from './data/announcements.js';

function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function formatDateId(isoDate) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function renderMediaPlaceholder(altText, extraClass = '') {
  return `
    <div class="media-placeholder ${extraClass}" role="img" aria-label="${escapeHtml(altText)}">
      <span class="media-placeholder-tag">Placeholder Media</span>
      <p class="media-placeholder-alt">ALT: ${escapeHtml(altText)}</p>
    </div>
  `;
}

function renderSectionHeading({ id, eyebrow, title, description }) {
  return `
    <div class="section-heading">
      ${eyebrow ? `<span class="eyebrow">${escapeHtml(eyebrow)}</span>` : ''}
      <h2 id="${escapeHtml(id)}" class="section-title">${escapeHtml(title)}</h2>
      ${description ? `<p class="section-desc">${escapeHtml(description)}</p>` : ''}
    </div>
  `;
}

function renderEmptyState(title, description) {
  return `
    <div class="empty-state">
      <h3 class="empty-state-title">${escapeHtml(title)}</h3>
      <p class="empty-state-desc">${escapeHtml(description)}</p>
    </div>
  `;
}

export function renderScheduleContent(selectedDay) {
  const items = schedule
    .filter((item) => item.day === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  if (items.length === 0) {
    return renderEmptyState(
      'Jadwal untuk hari ini belum tersedia.',
      'Silakan pilih hari lain atau perbarui data jadwal di src/data/schedule.js.'
    );
  }

  const tableRows = items
    .map(
      (item) => `
      <tr class="${item.isBreak ? 'schedule-row-break' : ''}">
        <td>${escapeHtml(item.startTime)} – ${escapeHtml(item.endTime)}</td>
        <td><strong>${escapeHtml(item.subject)}</strong></td>
        <td>${item.isBreak ? '—' : escapeHtml(item.teacher || '—')}</td>
        <td>${item.isBreak ? '—' : escapeHtml(item.room || '—')}</td>
      </tr>
    `
    )
    .join('');

  const mobileCards = items
    .map(
      (item) => `
      <article class="schedule-card ${item.isBreak ? 'is-break' : ''}">
        <span class="schedule-time">${escapeHtml(item.startTime)} – ${escapeHtml(item.endTime)}</span>
        <h3 class="schedule-subject">${escapeHtml(item.subject)}</h3>
        ${
          item.isBreak
            ? '<p class="schedule-meta">Waktu istirahat</p>'
            : `<p class="schedule-meta">${escapeHtml(item.teacher || '—')} · ${escapeHtml(item.room || '—')}</p>`
        }
      </article>
    `
    )
    .join('');

  return `
    <div class="schedule-table-wrap">
      <table class="schedule-table">
        <thead>
          <tr>
            <th scope="col">Waktu</th>
            <th scope="col">Mata Pelajaran</th>
            <th scope="col">Guru</th>
            <th scope="col">Ruang</th>
          </tr>
        </thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>
    <div class="schedule-mobile-list">${mobileCards}</div>
  `;
}

export function renderGalleryItems(selectedCategory) {
  const items =
    selectedCategory === 'Semua'
      ? gallery
      : gallery.filter((item) => item.category === selectedCategory);

  if (items.length === 0) {
    return renderEmptyState(
      'Foto kegiatan akan ditambahkan',
      'Belum ada dokumentasi pada kategori ini.'
    );
  }

  return `
    <div class="gallery-grid">
      ${items
        .map(
          (item) => `
          <button
            type="button"
            class="gallery-card"
            data-gallery-id="${escapeHtml(item.id)}"
            aria-label="Buka foto: ${escapeHtml(item.title)}"
          >
            ${renderMediaPlaceholder(item.alt, 'media-placeholder-gallery')}
            <div class="gallery-caption">
              <h3 class="gallery-title">${escapeHtml(item.title)}</h3>
              <p class="gallery-meta">${escapeHtml(item.category)} · ${escapeHtml(formatDateId(item.date))}</p>
            </div>
          </button>
        `
        )
        .join('')}
    </div>
  `;
}

function getAnnouncementBadgeClass(category) {
  if (category === 'Akademik') return 'badge-blue';
  if (category === 'Kegiatan') return 'badge-green';
  return 'badge-default';
}

export function renderApp() {
  const navItems = [
    { href: '#beranda', label: 'Beranda' },
    { href: '#profil', label: 'Profil' },
    { href: '#jadwal', label: 'Jadwal' },
    { href: '#organisasi', label: 'Organisasi' },
    { href: '#galeri', label: 'Galeri' },
  ];

  const defaultDay = scheduleDays.find((d) => schedule.some((s) => s.day === d)) || 'Senin';

  const orgTiers = ['Pembimbing', 'Pengurus Inti', 'Administrasi & Keuangan'];

  const latestAnnouncements = [...announcements]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3);

  return `
    <header class="navbar">
      <div class="container navbar-inner">
        <a href="#beranda" class="brand">
          <span class="brand-monogram" aria-hidden="true">RPL</span>
          <span>${escapeHtml(classInfo.className)}</span>
        </a>

        <nav class="nav-links" aria-label="Navigasi utama">
          ${navItems
            .map(
              (item, idx) =>
                `<a href="${item.href}" class="nav-link ${idx === 0 ? 'is-active' : ''}">${escapeHtml(item.label)}</a>`
            )
            .join('')}
        </nav>

        <div class="nav-actions">
          <a href="#jadwal" class="btn btn-primary nav-cta">Lihat Jadwal</a>
          <button
            type="button"
            class="nav-toggle"
            id="nav-toggle"
            aria-expanded="false"
            aria-controls="mobile-menu"
            aria-label="Buka menu navigasi"
          >
            Menu
          </button>
        </div>
      </div>

      <div id="mobile-menu" class="mobile-menu" hidden>
        <nav class="mobile-menu-list" aria-label="Navigasi mobile">
          ${navItems
            .map((item) => `<a href="${item.href}" class="nav-link">${escapeHtml(item.label)}</a>`)
            .join('')}
          <a href="#anggota" class="nav-link">Anggota</a>
          <a href="#pengumuman" class="nav-link">Pengumuman</a>
        </nav>
      </div>
    </header>

    <main>
      <section id="beranda" class="section" aria-labelledby="hero-heading">
        <div class="container hero-grid">
          <div>
            <span class="eyebrow">${escapeHtml(classInfo.heroEyebrow)}</span>
            <h1 id="hero-heading" class="hero-title">${escapeHtml(classInfo.heroHeadline)}</h1>
            <p class="hero-desc">${escapeHtml(classInfo.heroDescription)}</p>
            <div class="hero-actions">
              <a href="#profil" class="btn btn-primary">Jelajahi Kelas</a>
              <a href="#jadwal" class="btn btn-secondary">Lihat Jadwal</a>
            </div>
          </div>
          <div>
            ${renderMediaPlaceholder(classInfo.heroImageAlt, 'media-placeholder-hero')}
          </div>
        </div>
      </section>

      <section class="quick-info-wrap" aria-label="Ringkasan informasi kelas">
        <div class="container quick-info-grid">
          <div class="info-item">
            <span class="info-label">Nama Kelas</span>
            <span class="info-value">${escapeHtml(classInfo.className)}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Wali Kelas</span>
            <span class="info-value">${escapeHtml(classInfo.homeroomTeacher)}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Jumlah Siswa</span>
            <span class="info-value">${escapeHtml(classInfo.studentCount)} Siswa</span>
          </div>
          <div class="info-item">
            <span class="info-label">Tahun Ajaran</span>
            <span class="info-value">${escapeHtml(classInfo.academicYear)}</span>
          </div>
        </div>
      </section>

      <section id="profil" class="section" aria-labelledby="profil-heading">
        <div class="container">
          ${renderSectionHeading({
            id: 'profil-heading',
            eyebrow: 'Profil Kelas',
            title: 'Kenalan dengan Kelas Kami',
            description: `${classInfo.className} — ${classInfo.major}`,
          })}
          <div class="profile-grid">
            <div class="profile-text">
              ${classInfo.profileParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
              ${
                classInfo.motto
                  ? `
                <div class="motto-box">
                  <span class="motto-label">Motto Kelas</span>
                  <p class="motto-text">${escapeHtml(classInfo.motto)}</p>
                </div>
              `
                  : ''
              }
            </div>
            <div>
              ${renderMediaPlaceholder(classInfo.profileImageAlt, 'media-placeholder-profile')}
            </div>
          </div>
        </div>
      </section>

      <section id="jadwal" class="section section-surface" aria-labelledby="jadwal-heading">
        <div class="container">
          ${renderSectionHeading({
            id: 'jadwal-heading',
            eyebrow: 'Jadwal Mingguan',
            title: 'Jadwal Pelajaran',
            description: 'Pilih hari untuk melihat mata pelajaran, guru pengampu, dan ruang belajar.',
          })}
          <div class="tabs" role="tablist" aria-label="Filter hari jadwal">
            ${scheduleDays
              .map(
                (day) => `
              <button
                type="button"
                role="tab"
                class="tab-btn ${day === defaultDay ? 'is-active' : ''}"
                aria-selected="${day === defaultDay ? 'true' : 'false'}"
                data-schedule-day="${escapeHtml(day)}"
              >
                ${escapeHtml(day)}
              </button>
            `
              )
              .join('')}
          </div>
          <div id="schedule-content">
            ${renderScheduleContent(defaultDay)}
          </div>
        </div>
      </section>

      <section id="organisasi" class="section" aria-labelledby="organisasi-heading">
        <div class="container">
          ${renderSectionHeading({
            id: 'organisasi-heading',
            eyebrow: 'Pengurus',
            title: 'Struktur Organisasi Kelas',
            description: 'Susunan pengurus yang membantu koordinasi kegiatan dan administrasi kelas.',
          })}
          ${orgTiers
            .map((tier) => {
              const people = organization.filter((p) => p.tier === tier);
              if (people.length === 0) return '';
              return `
                <div class="org-tier">
                  <h3 class="org-tier-label">${escapeHtml(tier)}</h3>
                  <div class="org-grid">
                    ${people
                      .map(
                        (person) => `
                      <article class="person-card">
                        <div class="person-avatar" aria-hidden="true">${escapeHtml(getInitials(person.name))}</div>
                        <div>
                          <h4 class="person-name">${escapeHtml(person.name)}</h4>
                          <p class="person-role">${escapeHtml(person.role || '')}</p>
                        </div>
                        ${person.description ? `<p class="person-desc">${escapeHtml(person.description)}</p>` : ''}
                      </article>
                    `
                      )
                      .join('')}
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>

      <section id="anggota" class="section section-surface" aria-labelledby="anggota-heading">
        <div class="container">
          ${renderSectionHeading({
            id: 'anggota-heading',
            eyebrow: `${members.length} Siswa Terdaftar`,
            title: 'Anggota Kelas',
            description: 'Daftar siswa kelas X RPL yang ditampilkan sesuai izin publikasi.',
          })}
          <div class="members-grid">
            ${members
              .map(
                (member) => `
              <article class="person-card">
                <div class="person-avatar" aria-hidden="true">${escapeHtml(getInitials(member.name))}</div>
                <div>
                  <h3 class="person-name">${escapeHtml(member.name)}</h3>
                  ${
                    member.attendanceNumber
                      ? `<p class="person-desc">Absen ${escapeHtml(member.attendanceNumber)}</p>`
                      : ''
                  }
                </div>
              </article>
            `
              )
              .join('')}
          </div>
        </div>
      </section>

      <section id="galeri" class="section" aria-labelledby="galeri-heading">
        <div class="container">
          ${renderSectionHeading({
            id: 'galeri-heading',
            eyebrow: 'Dokumentasi',
            title: 'Cerita dalam Bingkai',
            description: 'Kumpulan momen belajar, praktik laboratorium, lomba, dan kegiatan kelas.',
          })}
          <div class="tabs" role="tablist" aria-label="Filter kategori galeri">
            ${galleryCategories
              .map(
                (cat, idx) => `
              <button
                type="button"
                role="tab"
                class="tab-btn ${idx === 0 ? 'is-active' : ''}"
                aria-selected="${idx === 0 ? 'true' : 'false'}"
                data-gallery-category="${escapeHtml(cat)}"
              >
                ${escapeHtml(cat)}
              </button>
            `
              )
              .join('')}
          </div>
          <div id="gallery-content">
            ${renderGalleryItems('Semua')}
          </div>
        </div>
      </section>

      <section id="pengumuman" class="section section-surface" aria-labelledby="pengumuman-heading">
        <div class="container">
          ${renderSectionHeading({
            id: 'pengumuman-heading',
            eyebrow: 'Informasi',
            title: 'Info Terbaru',
            description: 'Pengumuman akademik, kegiatan, dan informasi umum terbaru untuk kelas.',
          })}
          ${
            latestAnnouncements.length === 0
              ? renderEmptyState('Belum ada pengumuman.', 'Informasi terbaru akan ditampilkan di sini.')
              : `
            <div class="announcement-grid">
              ${latestAnnouncements
                .map(
                  (item) => `
                <article class="announcement-card ${item.important ? 'is-important' : ''}">
                  <div class="badge-row">
                    <span class="badge ${getAnnouncementBadgeClass(item.category)}">${escapeHtml(item.category)}</span>
                    ${item.important ? '<span class="badge badge-red">Penting</span>' : ''}
                  </div>
                  <h3 class="announcement-title">${escapeHtml(item.title)}</h3>
                  <p class="announcement-excerpt">${escapeHtml(item.excerpt)}</p>
                  <time class="announcement-date" datetime="${escapeHtml(item.publishedAt)}">${escapeHtml(formatDateId(item.publishedAt))}</time>
                </article>
              `
                )
                .join('')}
            </div>
          `
          }
        </div>
      </section>
    </main>

    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="#beranda" class="brand">
              <span class="brand-monogram" aria-hidden="true">RPL</span>
              <span>${escapeHtml(classInfo.className)}</span>
            </a>
            <p class="footer-desc">
              Setiap baris kode punya cerita. Setiap proses punya pelajaran. Inilah perjalanan kelas kami.
            </p>
          </div>
          <nav class="footer-links" aria-label="Navigasi footer">
            <a href="#beranda">Beranda</a>
            <a href="#profil">Profil</a>
            <a href="#jadwal">Jadwal</a>
            <a href="#organisasi">Organisasi</a>
            <a href="#anggota">Anggota</a>
            <a href="#galeri">Galeri</a>
            <a href="#pengumuman">Pengumuman</a>
          </nav>
        </div>
        <div class="footer-bottom">
          ${new Date().getFullYear()} ${escapeHtml(classInfo.className)} · Dibuat sebagai bagian dari Final Project.
        </div>
      </div>
    </footer>

    <div
      id="gallery-lightbox"
      class="lightbox"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      hidden
    >
      <div class="lightbox-dialog">
        <div class="lightbox-header">
          <h3 id="lightbox-title" class="lightbox-title">Detail Foto</h3>
          <button
            type="button"
            id="lightbox-close"
            class="btn btn-secondary"
            aria-label="Tutup lightbox"
          >
            Tutup
          </button>
        </div>
        <div id="lightbox-body"></div>
        <div class="lightbox-footer">
          <button
            type="button"
            id="lightbox-prev"
            class="btn btn-secondary"
            aria-label="Foto sebelumnya"
          >
            Sebelumnya
          </button>
          <button
            type="button"
            id="lightbox-next"
            class="btn btn-secondary"
            aria-label="Foto berikutnya"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  `;
}
