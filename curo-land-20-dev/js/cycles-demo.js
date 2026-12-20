import { renderCycleStates } from './cycles-state.js';
import { renderCollectionProgress } from './cycles-collections.js';

const now = Date.now();

const demoCycleStates = {
  'deposits-day': { status: 'claimable', current: 4, target: 4, unit: 'acciones' },
  'sports-bets': {
    status: 'active',
    current: 2,
    target: 4,
    unit: 'acciones',
    endsAt: new Date(now + (14 * 3600 + 32 * 60 + 18) * 1000).toISOString(),
  },
  'sports-combo': { status: 'available', current: 1, target: 4, unit: 'acciones' },
  'betting-turnover': {
    status: 'waiting',
    current: 3,
    target: 4,
    unit: 'acciones',
    endsAt: new Date(now + (9 * 3600 + 16 * 60 + 42) * 1000).toISOString(),
  },
  'deposit-4-days': {
    status: 'waiting',
    current: 3,
    target: 4,
    unit: 'días',
    endsAt: new Date(now + (10 * 3600 + 24 * 60 + 18) * 1000).toISOString(),
  },
  'deposit-8-days': {
    status: 'active',
    current: 3,
    target: 8,
    unit: 'días',
    endsAt: new Date(now + (6 * 3600 + 42 * 60 + 9) * 1000).toISOString(),
  },
  'deposit-16-days': { status: 'available', current: 0, target: 16, unit: 'días' },
  'deposit-32-days': { status: 'claimable', current: 32, target: 32, unit: 'días' },
  'power-up': { status: 'available', current: 1, target: 4, unit: 'acciones' },
  'game-bets': {
    status: 'active',
    endsAt: new Date(now + 29560000).toISOString(),
    current: 2,
    target: 4,
    unit: 'acciones',
  },
  'verify-identity': { status: 'claimable' },
  'sports-200-bets': { status: 'available' },
  'deposit-7000': { status: 'available' },
  'three-sports': { status: 'claimable' },
  'two-deposits': { status: 'available', current: 0, target: 2, unit: 'depósitos' },
  'bonus-monday': { status: 'upcoming', badge: 'En 6 días' },
  'bonus-tuesday': { status: 'upcoming', badge: 'En 7 días' },
  'bonus-wednesday': {
    status: 'waiting',
    endsAt: new Date(now + (12 * 3600 + 18 * 60 + 30) * 1000).toISOString(),
  },
  'bonus-thursday': { status: 'claimable' },
  'bonus-friday': { status: 'active' },
  'bonus-saturday': { status: 'available' },
  'bonus-sunday': { status: 'upcoming' },
  'bonus-weekend': { status: 'active' },
  'bonus-happy': { status: 'claimable' },
  'bonus-oct16': { status: 'missed' },
  'bonus-oct31': { status: 'upcoming', badge: 'En 4 días' },
  'sports-23000': {
    status: 'active',
    endsAt: new Date(now + 41784000).toISOString(),
    current: 12500,
    target: 23000,
    unit: 'ARS',
  },
};

const demoCollectionProgress = {
  'argentine-football': { current: 3, total: 12 },
  'wonders-argentina': { current: 2, total: 12 },
  'argentine-holidays': { current: 1, total: 12 },
  penguins: { current: 0, total: 12 },
};

export function initCyclesDemo() {
  document.querySelector('#cycles-catalogue .cycles-section__heading p').textContent =
    'Seguí el progreso de tus ciclos y reclamá las recompensas disponibles.';
  const catalogue = document.querySelector('#cycles-catalogue .cycles-grid');
  const other = document.querySelector('#cycles-other .cycles-grid');
  const card = (id) => document.querySelector(`[data-cycle-id="${id}"]`);
  catalogue.prepend(card('sports-combo'));
  catalogue.append(card('deposits-day'));
  other.insertBefore(card('sports-200-bets'), card('deposit-7000'));
  other.insertBefore(card('sports-23000'), card('deposit-7000'));
  card('bonus-oct31').querySelector('.cycle-card__art').src = './img/cycles-bonus-october-31-user.webp';
  const artwork = {
    'deposits-day': 'spins',
    'sports-bets': 'freebets',
    'betting-turnover': 'turnover',
    'game-bets': 'games',
  };
  Object.entries(artwork).forEach(([id, name]) => {
    card(id).querySelector('.cycle-card__art').src = `./img/cycles-reward-${name}-user.webp`;
  });
  const modal = document.querySelector('.cycles-modal');
  modal.querySelector('.cycles-modal__notice').textContent =
    'Vista de ejemplo: el progreso y los tiempos son demostrativos.';
  modal.querySelector('.cycles-modal__actions').hidden = true;
  renderCycleStates(demoCycleStates);
  renderCollectionProgress(demoCollectionProgress);
}
