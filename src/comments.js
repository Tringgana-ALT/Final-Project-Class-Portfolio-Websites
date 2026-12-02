import {
  limitToLast,
  onValue,
  orderByChild,
  push,
  query,
  ref,
  serverTimestamp
} from 'firebase/database';
import { announce } from './status.js';

const validCategories = ['Pesan', 'Kesan', 'Menfess'];
const MAX_NAME_LENGTH = 40;
const MAX_MESSAGE_LENGTH = 400;
const MAX_VALID_TIMESTAMP_MS = 8.64e15;
const SUBMIT_COOLDOWN_MS = 5000;
const DUPLICATE_WINDOW_MS = 60000;
const CONNECTION_TIMEOUT_MS = 10000;
const SUBMIT_TIMEOUT_MS = 12000;
const SUCCESS_STATUS_HOLD_MS = 4000;
const LAST_SUBMIT_STORAGE_KEY = 'rpl_comment_last_submit';
const LAST_PAYLOAD_STORAGE_KEY = 'rpl_comment_last_payload';
const LIMIT_REACHED_STATUS = 'Pesan sudah mencapai batas 400 karakter.';

// Strip ASCII control chars (except \n), zero-width chars, and Unicode bidi overrides.
const CONTROL_AND_BIDI_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\u202A-\u202E\u2066-\u2069\uFEFF]/g;

const activeCleanupByForm = new WeakMap();
const memoryRateState = {
  lastSubmitAt: 0,
  lastPayload: null
};

let commentDateFormatter = null;
try {
  commentDateFormatter = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
} catch {
  commentDateFormatter = null;
}

function safeSliceUtf16(value, maxLength) {
  if (value.length <= maxLength) return value;
  let end = maxLength;
  const lastCode = value.charCodeAt(end - 1);
  if (lastCode >= 0xD800 && lastCode <= 0xDBFF) {
    end -= 1;
  }
  return value.slice(0, end);
}

function sanitizeInputText(rawValue, { maxLength, singleLine = false }) {
  if (typeof rawValue !== 'string') return '';
  let cleaned = rawValue
    .replace(/\r\n?/g, '\n')
    .replace(CONTROL_AND_BIDI_CHARS_RE, '');

  if (singleLine) {
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
  } else {
    cleaned = cleaned
      .split('\n')
      .map(line => line.trimEnd())
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  return safeSliceUtf16(cleaned, maxLength).trim();
}

function isValidComment(item) {
  if (!item || typeof item !== 'object') return false;
  if (typeof item.name !== 'string' || typeof item.message !== 'string') return false;

  const cleanName = sanitizeInputText(item.name, { maxLength: MAX_NAME_LENGTH, singleLine: true });
  const cleanMessage = sanitizeInputText(item.message, { maxLength: MAX_MESSAGE_LENGTH });

  return (
    cleanName.length > 0 &&
    item.name.length <= MAX_NAME_LENGTH &&
    validCategories.includes(item.category) &&
    cleanMessage.length > 0 &&
    item.message.length <= MAX_MESSAGE_LENGTH &&
    Number.isFinite(item.createdAt) &&
    item.createdAt > 0 &&
    item.createdAt <= MAX_VALID_TIMESTAMP_MS
  );
}

function formatCommentDate(timestamp) {
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) {
    return { iso: '', label: 'Baru saja' };
  }

  let iso = '';
  try {
    iso = date.toISOString();
  } catch {
    iso = '';
  }

  let label = '';
  try {
    label = commentDateFormatter
      ? commentDateFormatter.format(date)
      : date.toLocaleString('id-ID');
  } catch {
    label = iso || 'Baru saja';
  }

  return { iso, label };
}

function readStorageItem(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorageItem(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore when localStorage is unavailable or blocked
  }
}

function removeStorageItem(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore when localStorage is unavailable or blocked
  }
}

function checkRateLimit(fingerprint, now = Date.now()) {
  let lastSubmitAt = memoryRateState.lastSubmitAt;
  const storedSubmitRaw = readStorageItem(LAST_SUBMIT_STORAGE_KEY);
  if (storedSubmitRaw !== null) {
    const parsed = Number.parseInt(storedSubmitRaw, 10);
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= now) {
      lastSubmitAt = Math.max(lastSubmitAt, parsed);
    } else {
      // Discard corrupted or stale future timestamps so users are never locked out
      removeStorageItem(LAST_SUBMIT_STORAGE_KEY);
    }
  }

  if (lastSubmitAt > now) {
    memoryRateState.lastSubmitAt = 0;
  } else if (lastSubmitAt > 0 && now - lastSubmitAt < SUBMIT_COOLDOWN_MS) {
    const waitSeconds = Math.ceil((SUBMIT_COOLDOWN_MS - (now - lastSubmitAt)) / 1000);
    return `Tunggu ${waitSeconds} detik sebelum mengirim komentar lagi.`;
  }

  let lastPayload = memoryRateState.lastPayload;
  const storedPayloadRaw = readStorageItem(LAST_PAYLOAD_STORAGE_KEY);
  if (storedPayloadRaw) {
    try {
      const parsed = JSON.parse(storedPayloadRaw);
      if (parsed && typeof parsed.fingerprint === 'string' && Number.isFinite(parsed.at) && parsed.at <= now) {
        if (!lastPayload || parsed.at > lastPayload.at) {
          lastPayload = parsed;
        }
      } else {
        removeStorageItem(LAST_PAYLOAD_STORAGE_KEY);
      }
    } catch {
      removeStorageItem(LAST_PAYLOAD_STORAGE_KEY);
    }
  }

  if (lastPayload && lastPayload.at <= now && now - lastPayload.at < DUPLICATE_WINDOW_MS && lastPayload.fingerprint === fingerprint) {
    return 'Pesan yang sama baru saja dikirim. Tulis pesan berbeda atau tunggu sebentar.';
  }

  return null;
}

function recordSuccessfulSubmit(fingerprint, now = Date.now()) {
  memoryRateState.lastSubmitAt = now;
  memoryRateState.lastPayload = { fingerprint, at: now };
  writeStorageItem(LAST_SUBMIT_STORAGE_KEY, String(now));
  writeStorageItem(LAST_PAYLOAD_STORAGE_KEY, JSON.stringify({ fingerprint, at: now }));
}

function pushWithTimeout(commentsRef, payload, timeoutMs) {
  let timerId = null;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      const timeoutError = new Error('Pengiriman komentar melebihi batas waktu.');
      timeoutError.code = 'SUBMIT_TIMEOUT';
      reject(timeoutError);
    }, timeoutMs);
  });

  return Promise.race([push(commentsRef, payload), timeoutPromise]).finally(() => {
    if (timerId !== null) clearTimeout(timerId);
  });
}

function createCategoryBadge(category) {
  const badge = document.createElement('span');
  const styles = {
    Menfess: 'bg-pink-100 text-pink-700 dark:bg-pink-950/80 dark:text-pink-300',
    Kesan: 'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300',
    Pesan: 'bg-ocean-100 text-ocean-700 dark:bg-ocean-900/80 dark:text-ocean-300'
  };
  const labels = {
    Menfess: '💌 Menfess',
    Kesan: '⭐ Kesan',
    Pesan: '💬 Pesan'
  };
  const resolvedCategory = Object.hasOwn(styles, category) ? category : 'Pesan';
  badge.className = `px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${styles[resolvedCategory]}`;
  badge.textContent = labels[resolvedCategory];
  return badge;
}

function renderEmptyState(container, viewState) {
  const configs = {
    loading: {
      icon: 'ph ph-spinner animate-spin',
      text: 'Memuat komentar dari Firebase...'
    },
    unconfigured: {
      icon: 'ph ph-plugs',
      text: 'Papan komentar belum terhubung ke Firebase.'
    },
    error: {
      icon: 'ph ph-warning-circle',
      text: 'Komentar tidak dapat dimuat saat ini.'
    },
    ready: {
      icon: 'ph ph-chat-teardrop',
      text: 'Belum ada komentar. Jadilah yang pertama mengirim pesan!'
    }
  };
  const config = configs[viewState] || configs.ready;

  const emptyState = document.createElement('div');
  emptyState.className = 'text-center py-8 glass-card rounded-2xl';
  const icon = document.createElement('i');
  icon.className = `${config.icon} text-3xl text-slate-400 mb-1`;
  icon.setAttribute('aria-hidden', 'true');
  const message = document.createElement('p');
  message.className = 'text-xs text-slate-500';
  message.textContent = config.text;
  emptyState.append(icon, message);
  container.appendChild(emptyState);
}

function renderComments(comments, container, countElement, viewState = 'ready') {
  countElement.textContent = String(comments.length);
  container.replaceChildren();

  if (comments.length === 0) {
    renderEmptyState(container, viewState);
    return;
  }

  const fragment = document.createDocumentFragment();
  comments.forEach(item => {
    const displayName = sanitizeInputText(item.name, { maxLength: MAX_NAME_LENGTH, singleLine: true }) || 'Anonim';
    const displayMessage = sanitizeInputText(item.message, { maxLength: MAX_MESSAGE_LENGTH });
    const firstGlyph = Array.from(displayName)[0] || 'A';
    const { iso, label } = formatCommentDate(item.createdAt);

    const card = document.createElement('article');
    card.className = 'p-3.5 sm:p-4 rounded-xl glass-card border border-slate-200/80 dark:border-ocean-800/80 transition hover:border-ocean-400';

    const heading = document.createElement('div');
    heading.className = 'flex items-center justify-between gap-2 mb-1.5';

    const identity = document.createElement('div');
    identity.className = 'flex items-center gap-2 min-w-0';

    const avatar = document.createElement('div');
    avatar.className = 'w-7 h-7 rounded-lg bg-gradient-to-tr from-ocean-600 to-ocean-400 text-white font-bold text-xs flex items-center justify-center shrink-0';
    avatar.textContent = firstGlyph.toUpperCase();

    const name = document.createElement('span');
    name.className = 'text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate';
    name.textContent = displayName;

    const time = document.createElement('time');
    time.className = 'text-[10px] font-mono text-slate-400 shrink-0';
    if (iso) time.dateTime = iso;
    time.textContent = label;

    const body = document.createElement('p');
    body.className = 'text-xs sm:text-sm text-slate-700 dark:text-slate-200 pl-9 leading-relaxed break-words whitespace-pre-line';
    body.textContent = displayMessage;

    identity.append(avatar, name, createCategoryBadge(item.category));
    heading.append(identity, time);
    card.append(heading, body);
    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}

/**
 * Initializes the realtime comment board and form submission lifecycle.
 * Automatically tears down prior listeners if called again on the same form,
 * and returns a cleanup function to unsubscribe Firebase and DOM listeners.
 */
export function initializeComments(commentsRef, startupError = null) {
  const commentForm = document.getElementById('commentForm');
  const userNameInput = document.getElementById('userName');
  const userCategoryInput = document.getElementById('userCategory');
  const userMessageInput = document.getElementById('userMessage');
  const messageCount = document.getElementById('messageCount');
  const commentsContainer = document.getElementById('commentsContainer');
  const commentCount = document.getElementById('commentCount');
  const commentSubmitButton = commentForm?.querySelector('button[type="submit"]');

  if (
    !commentForm ||
    !userNameInput ||
    !userCategoryInput ||
    !userMessageInput ||
    !messageCount ||
    !commentsContainer ||
    !commentCount ||
    !commentSubmitButton
  ) {
    return () => {};
  }

  const previousCleanup = activeCleanupByForm.get(commentForm);
  if (typeof previousCleanup === 'function') {
    previousCleanup();
  }

  let isDisposed = false;
  let isSubmitting = false;
  let hasLoadedInitialSnapshot = false;
  let isConnected = null;
  let lastSuccessAt = 0;
  let cachedComments = [];
  let connectionTimeoutId = null;
  const unsubscribes = [];
  const abortController = new AbortController();

  const cleanup = () => {
    if (isDisposed) return;
    isDisposed = true;
    abortController.abort();
    if (connectionTimeoutId !== null) {
      clearTimeout(connectionTimeoutId);
      connectionTimeoutId = null;
    }
    unsubscribes.forEach(unsubscribe => {
      try {
        if (typeof unsubscribe === 'function') unsubscribe();
      } catch {
        // Ignore teardown errors from third-party listeners
      }
    });
    if (activeCleanupByForm.get(commentForm) === cleanup) {
      activeCleanupByForm.delete(commentForm);
    }
  };

  activeCleanupByForm.set(commentForm, cleanup);

  function updateMessageCount() {
    messageCount.textContent = `${userMessageInput.value.length}/${MAX_MESSAGE_LENGTH}`;
    if (userMessageInput.value.length < MAX_MESSAGE_LENGTH) {
      const statusEl = document.getElementById('commentStatus');
      if (statusEl?.textContent === LIMIT_REACHED_STATUS) {
        announce('', 'info');
      }
    }
  }

  updateMessageCount();
  userMessageInput.addEventListener('input', updateMessageCount, { signal: abortController.signal });

  if (startupError || !commentsRef) {
    renderComments([], commentsContainer, commentCount, 'unconfigured');
    const errorMessage = startupError?.message || 'Koneksi Firebase belum tersedia.';
    announce(errorMessage, 'warning');
    commentSubmitButton.disabled = true;
    commentSubmitButton.setAttribute('aria-disabled', 'true');
    return cleanup;
  }

  commentSubmitButton.disabled = false;
  commentSubmitButton.removeAttribute('aria-disabled');
  renderComments([], commentsContainer, commentCount, 'loading');
  announce('Menghubungkan ke Firebase...', 'loading');

  connectionTimeoutId = setTimeout(() => {
    if (isDisposed || hasLoadedInitialSnapshot) return;
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    announce(
      isOffline
        ? 'Anda sedang offline. Komentar akan dimuat saat koneksi kembali.'
        : 'Koneksi ke Firebase membutuhkan waktu lebih lama. Periksa jaringan atau konfigurasi database.',
      'warning'
    );
  }, CONNECTION_TIMEOUT_MS);

  if (commentsRef.database) {
    try {
      const connectedRef = ref(commentsRef.database, '.info/connected');
      const unsubConnected = onValue(connectedRef, connectedSnapshot => {
        if (isDisposed) return;
        const connected = Boolean(connectedSnapshot.val());
        const wasDisconnected = isConnected === false;
        isConnected = connected;

        if (!connected && hasLoadedInitialSnapshot && !isSubmitting) {
          announce('Koneksi Firebase terputus. Mencoba menghubungkan ulang...', 'warning');
        } else if (connected && wasDisconnected && hasLoadedInitialSnapshot && !isSubmitting) {
          announce(
            cachedComments.length > 0 ? '' : 'Belum ada kiriman. Kirim pesan pertama untuk kelas.',
            'info'
          );
        }
      });
      unsubscribes.push(unsubConnected);
    } catch {
      // Ignore if commentsRef is a lightweight mock without a full Database instance
    }
  }

  window.addEventListener('offline', () => {
    if (isDisposed) return;
    isConnected = false;
    announce('Koneksi internet terputus. Menunggu jaringan kembali...', 'warning');
  }, { signal: abortController.signal });

  window.addEventListener('online', () => {
    if (isDisposed || isSubmitting) return;
    if (!hasLoadedInitialSnapshot) {
      announce('Koneksi internet kembali. Menghubungkan ke Firebase...', 'loading');
    }
  }, { signal: abortController.signal });

  const recentComments = query(commentsRef, orderByChild('createdAt'), limitToLast(100));
  const unsubComments = onValue(recentComments, snapshot => {
    if (isDisposed) return;

    hasLoadedInitialSnapshot = true;
    if (connectionTimeoutId !== null) {
      clearTimeout(connectionTimeoutId);
      connectionTimeoutId = null;
    }

    const seenIds = new Set();
    const comments = [];
    snapshot.forEach(commentSnapshot => {
      const key = typeof commentSnapshot.key === 'string' ? commentSnapshot.key : '';
      if (key && seenIds.has(key)) return;
      const item = commentSnapshot.val();
      if (isValidComment(item)) {
        if (key) seenIds.add(key);
        comments.push({ ...item, id: key });
      }
    });

    comments.sort((first, second) => (second.createdAt - first.createdAt) || second.id.localeCompare(first.id));
    cachedComments = comments;
    renderComments(comments, commentsContainer, commentCount, 'ready');

    // Preserve recent submit confirmation against immediate serverTimestamp reconciliation updates.
    const withinSuccessHold = Date.now() - lastSuccessAt < SUCCESS_STATUS_HOLD_MS;
    if (!isSubmitting && !withinSuccessHold) {
      announce(
        comments.length > 0 ? '' : 'Belum ada kiriman. Kirim pesan pertama untuk kelas.',
        'info'
      );
    }
  }, error => {
    if (isDisposed) return;
    if (connectionTimeoutId !== null) {
      clearTimeout(connectionTimeoutId);
      connectionTimeoutId = null;
    }
    if (!hasLoadedInitialSnapshot) {
      renderComments([], commentsContainer, commentCount, 'error');
    }
    announce(
      error?.code === 'PERMISSION_DENIED'
        ? 'Firebase menolak akses. Periksa aturan database.'
        : 'Komentar tidak dapat dimuat. Periksa koneksi.',
      'error'
    );
  });
  unsubscribes.push(unsubComments);

  commentForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (isSubmitting || isDisposed) return;

    const isOffline = (typeof navigator !== 'undefined' && navigator.onLine === false) || isConnected === false;
    if (isOffline) {
      announce('Tidak dapat mengirim saat offline. Periksa koneksi internet lalu coba lagi.', 'error');
      return;
    }

    const name = sanitizeInputText(userNameInput.value, { maxLength: MAX_NAME_LENGTH, singleLine: true }) || 'Anonim';
    const category = userCategoryInput.value;
    const message = sanitizeInputText(userMessageInput.value, { maxLength: MAX_MESSAGE_LENGTH });

    if (!message || !validCategories.includes(category)) {
      announce('Isi pesan dan pilih kategori yang valid sebelum mengirim.', 'warning');
      userMessageInput.focus();
      return;
    }

    const payloadFingerprint = `${category}\0${message}`;
    const rateLimitMessage = checkRateLimit(payloadFingerprint);
    if (rateLimitMessage) {
      announce(rateLimitMessage, 'warning');
      return;
    }

    isSubmitting = true;
    commentSubmitButton.disabled = true;
    announce('Mengirim komentar...', 'loading');

    try {
      await pushWithTimeout(
        commentsRef,
        {
          name,
          category,
          message,
          createdAt: serverTimestamp()
        },
        SUBMIT_TIMEOUT_MS
      );

      if (isDisposed) return;
      const submittedAt = Date.now();
      lastSuccessAt = submittedAt;
      recordSuccessfulSubmit(payloadFingerprint, submittedAt);
      commentForm.reset();
      updateMessageCount();
      announce('Komentar berhasil dikirim dan dapat dilihat semua pengunjung.', 'success');
    } catch (error) {
      if (isDisposed) return;
      if (error?.code === 'PERMISSION_DENIED') {
        announce('Komentar ditolak oleh Firebase Rules. Periksa aturan Realtime Database.', 'error');
      } else if (error?.code === 'SUBMIT_TIMEOUT') {
        announce('Pengiriman melebihi batas waktu. Periksa koneksi internet lalu coba lagi.', 'error');
      } else {
        announce('Komentar gagal dikirim. Periksa koneksi internet lalu coba lagi.', 'error');
      }
    } finally {
      isSubmitting = false;
      if (!isDisposed) {
        commentSubmitButton.disabled = false;
      }
    }
  }, { signal: abortController.signal });

  return cleanup;
}
