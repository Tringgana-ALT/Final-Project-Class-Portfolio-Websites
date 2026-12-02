import { getApp, getApps, initializeApp } from 'firebase/app';
import { getDatabase, ref } from 'firebase/database';

function readEnvValue(key) {
  const raw = import.meta.env?.[key];
  return typeof raw === 'string' ? raw.trim() : '';
}

function isPlaceholderValue(value) {
  const normalized = value.toLowerCase();
  return (
    normalized.startsWith('your-') ||
    normalized.includes('your-project') ||
    normalized.includes('example.com') ||
    normalized === 'undefined' ||
    normalized === 'null'
  );
}

function isValidDatabaseUrl(value) {
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:') {
      return Boolean(parsed.hostname) && !isPlaceholderValue(parsed.hostname);
    }
    if (parsed.protocol === 'http:') {
      return parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Builds normalized Firebase web configuration from Vite environment variables.
 */
export function getFirebaseConfig() {
  const config = {
    apiKey: readEnvValue('VITE_FIREBASE_API_KEY'),
    authDomain: readEnvValue('VITE_FIREBASE_AUTH_DOMAIN'),
    databaseURL: readEnvValue('VITE_FIREBASE_DATABASE_URL'),
    projectId: readEnvValue('VITE_FIREBASE_PROJECT_ID'),
    appId: readEnvValue('VITE_FIREBASE_APP_ID')
  };

  const storageBucket = readEnvValue('VITE_FIREBASE_STORAGE_BUCKET');
  if (storageBucket && !isPlaceholderValue(storageBucket)) {
    config.storageBucket = storageBucket;
  }

  const messagingSenderId = readEnvValue('VITE_FIREBASE_MESSAGING_SENDER_ID');
  if (messagingSenderId && !isPlaceholderValue(messagingSenderId)) {
    config.messagingSenderId = messagingSenderId;
  }

  return config;
}

/**
 * Initializes the Firebase app (reusing an existing default instance on HMR)
 * and returns the Realtime Database reference for `/comments`.
 */
export function createCommentsReference() {
  const firebaseConfig = getFirebaseConfig();
  const requiredValues = [
    firebaseConfig.apiKey,
    firebaseConfig.authDomain,
    firebaseConfig.databaseURL,
    firebaseConfig.projectId,
    firebaseConfig.appId
  ];

  if (requiredValues.some(value => !value || isPlaceholderValue(value))) {
    throw new Error('Konfigurasi Firebase belum lengkap. Lengkapi variabel VITE_FIREBASE di .env.local.');
  }

  if (!isValidDatabaseUrl(firebaseConfig.databaseURL)) {
    throw new Error('URL Firebase Realtime Database tidak valid. Periksa VITE_FIREBASE_DATABASE_URL di .env.local.');
  }

  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  const database = getDatabase(app, firebaseConfig.databaseURL);
  return ref(database, 'comments');
}
