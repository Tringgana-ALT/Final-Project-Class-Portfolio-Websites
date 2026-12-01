/**
 * Centralized profile, leadership, gallery, and schedule data for Kelas 10 RPL.
 * Consumed by the landing page renderer and validated via `npm run validate:content`.
 */

export const classMeta = {
  badge: '10 RPL C • SMK IDN BOARDING SCHOOL',
  titlePrefix: 'Kelas 10 RPL C.',
  titleHighlight: 'Ngoding, error, repeat.',
  subtitle: 'Isinya 24 orang. Kalau ada yang mentok, biasanya satu kelas ikut nimbrung.',
  statusBanner: 'INFO KELAS: Error dulu, panik belakangan.',
  statusReady: 'Lagi nyoba',
  homeroomTeacher: 'Mr.Sanusi Azhari S.Pd',
  stats: [
    { value: 24, label: 'Anak sekelas' },
    { value: 3, label: 'Mapel utama' },
    { value: 404, label: 'Bug yang dicari' },
  ],
  values: [
    {
      label: 'IT',
      text: 'Salah titik koma, satu meja ikut nyari.',
    },
    {
      label: 'Diniyyah',
      text: 'Catatan ada. Yang inget naruh di mana?',
    },
    {
      label: 'English',
      text: 'Ngomong dulu, grammar nyusul dikit.',
    },
  ],
  socials: [
    {
      label: 'Instagram Kelas',
      href: '#',
      iconClass: 'ph ph-instagram-logo',
      hoverClass: 'hover:text-white hover:bg-gradient-to-tr hover:from-amber-500 hover:to-purple-600',
      title: 'Instagram Kelas',
    },
    {
      label: 'TikTok Kelas',
      href: '#',
      iconClass: 'ph ph-tiktok-logo',
      hoverClass: 'hover:text-white hover:bg-black',
      title: 'TikTok Kelas',
    },
    {
      label: 'GitHub Kelas',
      href: '#',
      iconClass: 'ph ph-github-logo',
      hoverClass: 'hover:text-white hover:bg-ocean-700',
      title: 'GitHub Repositori',
    },
  ],
};

export const leadership = {
  advisor: {
    badge: 'Wali Kelas',
    name: 'Mr.Sanusi Azhari S.Pd',
    role: 'Wali Kelas 10 RPL C',
    note: 'Kalau ada info penting, jangan cuma dibaca terus hilang.',
  },
  core: [
    {
      role: 'Ketua Kelas',
      name: 'Anon',
      tier: 1,
      iconClass: 'ph ph-crown',
      badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
      iconBoxClass: 'bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400',
    },
    {
      role: 'Wakil Ketua',
      name: 'Anon',
      tier: 1,
      iconClass: 'ph ph-shield-star',
      badgeClass: 'bg-ocean-100 text-ocean-800 dark:bg-ocean-900 dark:text-ocean-300',
      iconBoxClass: 'bg-ocean-100 dark:bg-ocean-900/90 text-ocean-600 dark:text-ocean-300',
    },
    {
      role: 'Sekretaris',
      name: 'Anon',
      tier: 2,
      iconClass: 'ph ph-notepad',
      badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
      iconBoxClass: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-300',
    },
    {
      role: 'Bendahara',
      name: 'Anon',
      tier: 2,
      iconClass: 'ph ph-coins',
      badgeClass: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
      iconBoxClass: 'bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-300',
    },
  ],
  coordinators: [
    {
      role: 'Koordinator Peralatan / Lab',
      name: 'Anon',
      iconClass: 'ph ph-plugs',
      roleClass: 'text-ocean-600 dark:text-ocean-400',
      iconBoxClass: 'bg-ocean-100 dark:bg-ocean-950/70 text-ocean-600 dark:text-ocean-400',
    },
    {
      role: 'Koordinator Keamanan',
      name: 'Anon',
      iconClass: 'ph ph-warning-circle',
      roleClass: 'text-rose-600 dark:text-rose-400',
      iconBoxClass: 'bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-300',
    },
    {
      role: 'Koordinator Kebersihan',
      name: 'Anon',
      iconClass: 'ph ph-broom',
      roleClass: 'text-teal-600 dark:text-teal-400',
      iconBoxClass: 'bg-teal-100 dark:bg-teal-950/70 text-teal-600 dark:text-teal-300',
    },
  ],
};

export const galleryItems = [
  {
    id: 'praktikum-lab',
    category: 'lab',
    categoryLabel: 'LAB',
    locationTag: 'Lab komputer',
    title: 'Debug Bareng',
    subtitle: 'Satu error, rame-rame nyari',
    description: 'Ilustrasi sesi ngoding di lab. Foto aslinya bisa diganti kapan-kapan.',
    image: '/images/gallery/lab-programming.svg',
    alt: 'Ilustrasi siswa belajar pemrograman menggunakan laptop di laboratorium',
    iconClass: 'ph ph-bug text-rose-300',
    gradientClass: 'from-ocean-950 via-ocean-900 to-ocean-700',
    tagClass: 'bg-ocean-800/90 text-ocean-200 border-ocean-600/50',
    labelClass: 'text-ocean-600 dark:text-ocean-400',
  },
  {
    id: 'classmeeting',
    category: 'event',
    categoryLabel: 'EVENT',
    locationTag: 'Lapangan sekolah',
    title: 'Classmeeting RPL',
    subtitle: 'Kalah tapi traktir',
    description: 'Ilustrasi classmeeting. Yang kalah masih bahas skornya.',
    image: '/images/gallery/classmeeting.svg',
    alt: 'Ilustrasi kegiatan classmeeting bersama teman sekelas',
    iconClass: 'ph ph-megaphone text-amber-300',
    gradientClass: 'from-sky-900 via-sky-800 to-cyan-700',
    tagClass: 'bg-sky-950/80 text-cyan-200 border-cyan-400/50',
    labelClass: 'text-sky-600 dark:text-sky-400',
  },
  {
    id: 'study-tour',
    category: 'outdoor',
    categoryLabel: 'LUAR KELAS',
    locationTag: 'Di luar sekolah',
    title: 'Jalan Bareng',
    subtitle: 'Nanya kapan istirahat',
    description: 'Ilustrasi jalan-jalan kelas. Tujuannya tinggal disesuaikan.',
    image: '/images/gallery/study-tour.svg',
    alt: 'Ilustrasi siswa mengikuti kegiatan study tour di luar kelas',
    iconClass: 'ph ph-users-three text-indigo-300',
    gradientClass: 'from-indigo-950 via-indigo-900 to-ocean-800',
    tagClass: 'bg-indigo-950/90 text-indigo-200 border-indigo-500/50',
    labelClass: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'praktikum-hardware',
    category: 'lab',
    categoryLabel: 'LAB',
    locationTag: 'Lab komputer',
    title: 'Bongkar PC',
    subtitle: 'Sekrupnya jangan ilang',
    description: 'Ilustrasi bongkar-pasang komputer. Sekrup kecil suka kabur.',
    image: '/images/gallery/hardware-workshop.svg',
    alt: 'Ilustrasi siswa berkolaborasi mempelajari perangkat keras komputer',
    iconClass: 'ph ph-cpu text-emerald-300',
    gradientClass: 'from-slate-900 via-slate-800 to-ocean-900',
    tagClass: 'bg-slate-900/90 text-emerald-200 border-emerald-500/50',
    labelClass: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'lomba-17an',
    category: 'event',
    categoryLabel: 'EVENT',
    locationTag: 'Halaman sekolah',
    title: 'Lomba 17-an',
    subtitle: 'Yang penting ikut rame',
    description: 'Ilustrasi lomba 17-an. Kalah juga tetep foto.',
    image: '/images/gallery/lomba-17an.svg',
    alt: 'Ilustrasi teman-teman merayakan lomba 17 Agustus bersama',
    iconClass: 'ph ph-trophy text-amber-300',
    gradientClass: 'from-rose-950 via-rose-900 to-amber-700',
    tagClass: 'bg-rose-950/90 text-rose-200 border-rose-400/50',
    labelClass: 'text-rose-600 dark:text-rose-400',
  },
  {
    id: 'momen-kebersamaan',
    category: 'outdoor',
    categoryLabel: 'MOMEN KELAS',
    locationTag: 'Kelas 10 RPL C',
    title: 'Foto Seangkatan',
    subtitle: 'Yang depan keliatan semua',
    description: 'Ilustrasi foto bareng anak kelas. Versi foto asli menyusul.',
    image: '/images/gallery/momen-kebersamaan.svg',
    alt: 'Ilustrasi kegiatan belajar bersama di ruang kelas',
    iconClass: 'ph ph-users-three text-rose-300',
    gradientClass: 'from-teal-950 via-teal-900 to-ocean-800',
    tagClass: 'bg-teal-950/90 text-teal-200 border-teal-400/50',
    labelClass: 'text-teal-600 dark:text-teal-400',
  },
];

export const scheduleDays = [
  {
    dayKey: 'senin',
    dayNumber: 1,
    dayName: 'Senin',
    scheduleLabel: '2 mapel',
    subjects: [
      {
        name: 'IT',
        note: 'Kalau error, jangan langsung tutup VS Code.',
      },
      {
        name: 'English',
        note: 'Salah ngomong dikit gapapa, lanjut aja.',
      },
    ],
  },
  {
    dayKey: 'selasa',
    dayNumber: 2,
    dayName: 'Selasa',
    scheduleLabel: '2 mapel',
    subjects: [
      {
        name: 'Diniyyah',
        note: 'Bukunya dibawa, jangan cuma inget.',
      },
      {
        name: 'IT',
        note: 'File tugasnya kasih nama yang bener ya.',
      },
    ],
  },
  {
    dayKey: 'rabu',
    dayNumber: 3,
    dayName: 'Rabu',
    scheduleLabel: '2 mapel',
    subjects: [
      {
        name: 'English',
        note: 'Yang penting berani dulu pas conversation.',
      },
      {
        name: 'Diniyyah',
        note: 'Catatan kemarin ada yang minjem?',
      },
    ],
  },
  {
    dayKey: 'kamis',
    dayNumber: 4,
    dayName: 'Kamis',
    scheduleLabel: '2 mapel',
    subjects: [
      {
        name: 'IT',
        note: 'Simpan dulu sebelum laptopnya ngambek.',
      },
      {
        name: 'English',
        note: 'Pronunciation aman, pede dulu.',
      },
    ],
  },
  {
    dayKey: 'jumat',
    dayNumber: 5,
    dayName: 'Jumat',
    scheduleLabel: '2 mapel',
    subjects: [
      {
        name: 'Diniyyah',
        note: 'Jangan titip buku terus lupa ambil.',
      },
      {
        name: 'English',
        note: 'Habis ini siapa yang inget jadwal?',
      },
    ],
  },
];

export const sampleComments = [
  { name: 'Anon', category: 'Pesan', message: 'p', createdAt: Date.UTC(2026, 8, 1, 8) },
  { name: 'Anon', category: 'Kesan', message: 'test', createdAt: Date.UTC(2026, 8, 1, 9) },
  { name: 'Anon', category: 'Kesan', message: 'keren bg', createdAt: Date.UTC(2026, 8, 1, 10) },
  { name: 'Anon', category: 'Pesan', message: 'woi kelas king', createdAt: Date.UTC(2026, 8, 1, 11) },
  { name: 'Anon', category: 'Pesan', message: 'pppp', createdAt: Date.UTC(2026, 8, 1, 12) },
  { name: 'Anon', category: 'Menfess', message: 'bagus websitenya', createdAt: Date.UTC(2026, 8, 1, 13) },
  { name: 'Anon RPL', category: 'Pesan', message: 'kodingan ku eror lg wkw', createdAt: Date.UTC(2026, 8, 1, 14) },
  { name: 'Anon IT', category: 'Pesan', message: 'jadwal IT besok jam berapa?', createdAt: Date.UTC(2026, 8, 1, 15) },
  { name: 'Anon Lab', category: 'Pesan', message: 'tugas English dikumpul kapan?', createdAt: Date.UTC(2026, 8, 1, 16) },
  { name: 'Anon Kelas', category: 'Kesan', message: 'Makasih, infonya kepake.', createdAt: Date.UTC(2026, 8, 1, 17) },
];
