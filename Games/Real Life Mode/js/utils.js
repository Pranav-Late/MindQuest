/**
 * Shared utility helpers for MindQuest Real Life Mode.
 * Pure, dependency-free functions used across loader, components, and app controller.
 */

const CATEGORY_META = {
  emotional_awareness: {
    label: 'Emotional Awareness',
    description: 'Recognising feelings, managing pressure, and responding thoughtfully under stress.'
  },
  social_intelligence: {
    label: 'Social Intelligence',
    description: 'Navigating communication, empathy, boundaries, and group dynamics.'
  },
  decision_making: {
    label: 'Decision-Making',
    description: 'Weighing priorities, integrity, and consequences when choices pull in different directions.'
  },
  resilience: {
    label: 'Resilience',
    description: 'Working through setbacks, uncertainty, and unfamiliar challenges step by step.'
  }
};

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatLabel(slug) {
  if (!slug) return '';
  return String(slug)
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function getCategoryMeta(categoryKey) {
  if (CATEGORY_META[categoryKey]) {
    return CATEGORY_META[categoryKey];
  }
  return {
    label: formatLabel(categoryKey || 'general'),
    description: 'Explore contextual choices, possible consequences, and personal reflection.'
  };
}

export function pickRandom(items) {
  if (!Array.isArray(items) || items.length === 0) return null;
  const idx = Math.floor(Math.random() * items.length);
  return items[idx];
}

export function formatDateShort(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function safeUrl(url) {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}
