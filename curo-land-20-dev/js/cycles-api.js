const API_TOKEN = 'h6OtS7v77XaquTR7iUBASu0SQCuU0YpM3X1hqW0aTs3u6fxE8ne3saqm238Mrm0D';
const API_URL = 'https://cbaiendpnt.site/links/api/public/cuatrociclos/';

const statuses = {
  started: 'active',
  'in progress': 'active',
  done: 'completed',
  completed: 'completed',
  available: 'available',
  claimable: 'claimable',
  waiting: 'waiting',
  upcoming: 'upcoming',
  missed: 'missed',
};

function imageUrl(ref) {
  if (typeof ref !== 'string') return '';
  ref = ref.trim();
  if (/^[\w-]+\.(webp|png|jpe?g|svg|avif)$/i.test(ref)) return './img/' + ref;
  if (/^https:\/\//i.test(ref) || /^\/[\w-]/.test(ref)) return new URL(ref, API_URL).href;
  return '';
}

function actionUrl(href) {
  if (typeof href !== 'string' || !href.trim()) return '';
  try {
    const url = new URL(href.trim(), 'https://cuatrobet.com/');
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

export function normalizeQuest(item, section) {
  const { card, modal = {} } = item.content || {};
  if (!card?.title || !item.apgQuestId) return null;
  const id = String(item.apgQuestId);
  const reward = modal.reward || {};
  const status = statuses[item.status?.trim().toLowerCase()];
  const percent = item.progressPercent;

  return {
    id, section, modal,
    image: imageUrl(card.imageRef),
    modalImage: imageUrl(reward.imageRef),
    href: actionUrl(modal.cta?.action?.href),
    title: card.title,
    category: card.eyebrow || [card.metric?.value, card.metric?.unit].filter(Boolean).join(' '),
    reward: reward.title,
    description: reward.description || (!reward.title ? card.description : ''),
    task: card.description,
    status: status || 'active',
    badge: status ? '' : item.status || 'Ver detalles',
    action: card.playerCta || 'Ver detalles',
    current: Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : null,
    target: 100,
    unit: '%',
    startsAt: item.timing?.startsAt,
    endsAt: item.timing?.endsAt,
  };
}

export async function loadQuests(playerId, locale, currency) {
  const guest = playerId === null;
  const url = new URL(guest ? 'catalog' : 'test/quests', API_URL);
  const headers = { Accept: 'application/json' };
  url.searchParams.set('locale', locale);
  if (!guest) {
    const token = API_TOKEN.trim().replace(/^Bearer\s+/i, '');
    if (!token) throw new Error('Falta API_TOKEN en js/cycles-api.js');
    headers.Authorization = `Bearer ${token}`;
    url.searchParams.set('playerId', playerId);
    url.searchParams.set('currency', currency);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers,
      signal: controller.signal,
      cache: 'no-store',
      redirect: 'error',
    });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    if (!Array.isArray(data.sections) || (data.sourceError && !data.sections.length)) {
      throw new Error('Respuesta de desafíos no disponible');
    }
    return data;
  } finally {
    clearTimeout(timeout);
  }
}
