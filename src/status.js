const TONE_CLASSES = {
  info: ['comment-accent'],
  loading: ['comment-accent'],
  success: ['comment-accent'],
  warning: ['text-amber-600', 'dark:text-amber-400'],
  error: ['text-rose-600', 'dark:text-rose-400']
};

const ALL_TONE_CLASSES = [...new Set(Object.values(TONE_CLASSES).flat())];

/**
 * Updates the live status indicator element (#commentStatus) with an accessible message and semantic tone.
 * Safe to call even if the element is absent from the DOM.
 */
export function announce(message, tone = 'info') {
  const commentStatus = document.getElementById('commentStatus');
  if (!commentStatus) return;

  const text = typeof message === 'string'
    ? message
    : (message == null ? '' : String(message));
  const resolvedTone = Object.hasOwn(TONE_CLASSES, tone) ? tone : 'info';

  commentStatus.classList.remove(...ALL_TONE_CLASSES);
  commentStatus.classList.add(...TONE_CLASSES[resolvedTone]);
  commentStatus.dataset.status = text ? resolvedTone : 'idle';
  commentStatus.textContent = text;
}
