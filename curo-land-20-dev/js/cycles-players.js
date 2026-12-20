const sports = {
  id: 'sports-bets',
  section: 'catalogue',
  category: 'Deportes',
  title: '4 apuestas deportivas',
  reward: '4 apuestas gratis',
  description: 'De 1.000 ARS cada una',
  image: 'cycles-reward-freebets-user.webp',
  target: 4,
  unit: 'acciones',
};

const deposits = {
  id: 'deposits-day',
  section: 'catalogue',
  category: 'Depósitos',
  title: '4 depósitos en un día',
  reward: '44 Free Spins',
  description: 'Spin Joy · por 4 depósitos',
  image: 'cycles-reward-spins-user.webp',
  target: 4,
  unit: 'acciones',
};

const streak = {
  id: 'deposit-4-days',
  section: 'deposits',
  title: '4 días de depósitos',
  reward: '10% cashback + 44/88 FS',
  description: 'Cada etapa dura 24 horas desde su inicio',
  image: 'cycles-reward-deposit-four-days.webp',
  target: 4,
  unit: 'días',
};

const games = {
  id: 'game-bets',
  section: 'more',
  category: 'Slots y juegos instantáneos',
  title: '4 apuestas en juegos',
  reward: 'Free Spins o Cuatro Coins',
  description: 'Premio de la caja sorpresa',
  image: 'cycles-reward-games-user.webp',
  target: 4,
  unit: 'acciones',
};

const players = {
  9900000001: [
    { ...sports, current: 0, status: 'available' },
    { ...deposits, current: 0, status: 'available' },
  ],
  9900000002: [
    { ...sports, current: 1, status: 'active', seconds: 52338 },
    { ...games, current: 2, status: 'active', seconds: 29560 },
    {
      ...streak,
      id: 'deposit-5-days',
      title: '5 días de depósitos',
      target: 5,
      current: 3,
      status: 'active',
      seconds: 24129,
    },
  ],
  9900000003: [
    { ...deposits, current: 4, status: 'claimable' },
    { ...sports, current: 2, status: 'active', seconds: 52338 },
    { ...streak, current: 3, status: 'waiting', seconds: 37458 },
    {
      id: 'bonus-happy',
      section: 'bonus',
      category: 'Cada día',
      title: 'HAPPY',
      task: 'Happy Hours · depósito desde 7.000 ARS',
      reward: 'Bono +25%',
      description: 'Happy Hours · depósito desde 7.000 ARS',
      image: 'cycles-bonus-happy-hours.webp',
      status: 'claimable',
      current: 1,
      target: 1,
    },
  ],
};

export function loadPlayerQuests(playerId) {
  const now = Date.now();
  return (players[playerId] || []).map(({ seconds, ...quest }) => ({
    ...quest,
    endsAt: seconds ? new Date(now + seconds * 1000).toISOString() : null,
  }));
}

const collections = {
  '9900000003': {
    'argentine-football': { title: 'Los Mejores Futbolistas Argentinos', current: 3, total: 12 },
    'wonders-argentina': { title: 'Maravillas de Argentina', current: 9, total: 12 },
  },
};

export function loadPlayerCollections(playerId) {
  return collections[playerId] || {};
}
