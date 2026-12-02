import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function supportsDirectEsmDotJs() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
    return pkg.type === 'module';
  } catch {
    return false;
  }
}

async function loadEsmModule(relativePath) {
  const absolutePath = path.join(ROOT_DIR, relativePath);
  if (supportsDirectEsmDotJs()) {
    return import(pathToFileURL(absolutePath).href);
  }
  const source = fs.readFileSync(absolutePath, 'utf8');
  const encoded = Buffer.from(source, 'utf8').toString('base64');
  return import(`data:text/javascript;base64,${encoded}`);
}

const { classMeta, classMembers, galleryItems, leadership, scheduleDays } =
  await loadEsmModule('src/data/classProfile.js');
const errors = [];
const requiredDays = ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];

function fail(context, message) {
  errors.push(`[${context}] ${message}`);
}

function requireText(value, context) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    fail(context, 'Harus berupa teks non-kosong.');
    return false;
  }
  return true;
}

function validateProfile() {
  const fields = ['badge', 'titlePrefix', 'titleHighlight', 'subtitle', 'academicYear'];
  fields.forEach(field => requireText(classMeta?.[field], `classMeta.${field}`));
  if (!Array.isArray(classMeta?.values) || classMeta.values.length === 0) {
    fail('classMeta.values', 'Harus berisi setidaknya satu catatan kelas.');
  } else {
    classMeta.values.forEach((value, index) => {
      requireText(value?.label, `classMeta.values[${index}].label`);
      requireText(value?.text, `classMeta.values[${index}].text`);
    });
  }
  if (!Array.isArray(classMeta?.socials)) {
    fail('classMeta.socials', 'Harus berupa array.');
  } else {
    classMeta.socials.forEach((social, index) => {
      const context = `classMeta.socials[${index}]`;
      requireText(social?.label, `${context}.label`);
      if (requireText(social?.href, `${context}.href`)) {
        const href = social.href.trim();
        if (!/^(https?:\/\/|mailto:)/i.test(href)) {
          fail(`${context}.href`, 'URL sosial harus menggunakan protokol https://, http://, atau mailto:.');
        }
      }
      if (social?.title !== undefined) requireText(social.title, `${context}.title`);
      if (social?.iconClass !== undefined) requireText(social.iconClass, `${context}.iconClass`);
    });
  }
}

function validateLeadership() {
  if (!leadership?.advisor) {
    fail('leadership.advisor', 'Data wali kelas belum tersedia.');
  } else {
    ['name', 'role', 'panelTitle', 'bio'].forEach(field =>
      requireText(leadership.advisor?.[field], `leadership.advisor.${field}`),
    );
  }
  ['core', 'coordinators'].forEach(group => {
    if (!Array.isArray(leadership?.[group])) {
      fail(`leadership.${group}`, 'Harus berupa array.');
      return;
    }
    leadership[group].forEach((person, index) => {
      ['role', 'name', 'panelTitle', 'bio'].forEach(field =>
        requireText(person?.[field], `leadership.${group}[${index}].${field}`),
      );
      if (group === 'core' && person?.tier !== undefined) {
        if (!Number.isInteger(person.tier) || person.tier < 1) {
          fail(`leadership.core[${index}].tier`, 'Tier harus berupa bilangan bulat >= 1.');
        }
      }
    });
  });
}

function validateRoster() {
  if (!Array.isArray(classMembers) || classMembers.length === 0) {
    fail('classMembers', 'Daftar anggota kelas harus berisi nama yang terverifikasi.');
    return;
  }
  const names = new Set();
  const checkStudent = (name, context) => {
    if (!requireText(name, context)) return;
    const normalized = name.trim().toLocaleLowerCase('id');
    if (names.has(normalized)) fail(context, `Nama "${name}" duplikat.`);
    names.add(normalized);
  };
  classMembers.forEach((name, index) => checkStudent(name, `classMembers[${index}]`));
  ['core', 'coordinators'].forEach(group => {
    if (!Array.isArray(leadership?.[group])) return;
    leadership[group].forEach((person, index) => {
      checkStudent(person?.name, `leadership.${group}[${index}].name`);
    });
  });
}

function validateSchedule() {
  if (!Array.isArray(scheduleDays) || scheduleDays.length !== requiredDays.length) {
    fail('scheduleDays', 'Jadwal harus mencakup Senin sampai Sabtu.');
    return;
  }
  const seenDays = new Set();
  scheduleDays.forEach((day, index) => {
    const context = `scheduleDays[${index}]`;
    requireText(day?.dayName, `${context}.dayName`);
    if (!requiredDays.includes(day?.dayKey) || seenDays.has(day?.dayKey)) {
      fail(`${context}.dayKey`, `Hari "${day?.dayKey}" tidak valid atau duplikat.`);
    }
    if (day?.dayKey) seenDays.add(day.dayKey);
    if (!Array.isArray(day?.subjects) || day.subjects.length === 0) {
      fail(`${context}.subjects`, 'Setiap hari harus memiliki setidaknya satu mata pelajaran.');
      return;
    }
    day.subjects.forEach((subject, subjectIndex) => {
      requireText(subject?.name, `${context}.subjects[${subjectIndex}].name`);
      requireText(subject?.time, `${context}.subjects[${subjectIndex}].time`);
    });
  });
  requiredDays.forEach(day => {
    if (!seenDays.has(day)) fail('scheduleDays', `Hari "${day}" belum tersedia.`);
  });
}

function validateGallery() {
  if (!Array.isArray(galleryItems)) {
    fail('galleryItems', 'Harus berupa array; array kosong berarti belum ada dokumentasi.');
    return;
  }
  galleryItems.forEach((item, index) => {
    const context = `galleryItems[${index}]`;
    ['title', 'description', 'image', 'alt'].forEach(field =>
      requireText(item?.[field], `${context}.${field}`),
    );
    if (typeof item?.image !== 'string' || !item.image.startsWith('/images/gallery/')) {
      fail(`${context}.image`, 'Path harus berada di /images/gallery/.');
      return;
    }
    const imagePath = path.resolve(PUBLIC_DIR, `.${item.image}`);
    const relativePath = path.relative(PUBLIC_DIR, imagePath);
    const isInsidePublic = relativePath !== '' && !relativePath.startsWith('..') && !path.isAbsolute(relativePath);
    if (!isInsidePublic || !fs.existsSync(imagePath) || !fs.statSync(imagePath).isFile()) {
      fail(`${context}.image`, `File gambar "${item.image}" tidak ditemukan di public/.`);
    }
  });
}

validateProfile();
validateLeadership();
validateRoster();
validateSchedule();
validateGallery();

if (errors.length > 0) {
  console.error(`Validasi konten gagal dengan ${errors.length} error:`);
  errors.forEach(error => console.error(` - ${error}`));
  process.exit(1);
}

console.log(
  `Validasi konten berhasil: ${classMembers.length + leadership.core.length + leadership.coordinators.length} siswa (${classMembers.length} anggota dan ${leadership.core.length + leadership.coordinators.length} pengurus), ${scheduleDays.length} hari jadwal, ${galleryItems.length} dokumentasi kelas.`,
);
