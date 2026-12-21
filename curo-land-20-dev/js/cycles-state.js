const labels = {
  available: { badge: 'Disponible', action: 'Empezar' },
  active: { badge: 'En curso', action: 'Continuar' },
  waiting: { badge: 'En espera', action: 'Volvé mañana' },
  claimable: { badge: 'Para reclamar', action: 'Reclamar recompensa' },
  completed: { badge: 'Completado', action: 'Ver detalles' },
  upcoming: { badge: 'Próximamente', action: 'Próximamente' },
  missed: { badge: 'No completado', action: 'Próximo bonus' },
};

let timerId;
const timers = new Map();

const formatNumber = new Intl.NumberFormat('es-AR').format;
const statusClasses = Object.keys(labels).map((status) => `cycle-card--${status}`);

function formatRemaining(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  const time = [hours, minutes, remainingSeconds].map((value) => String(value).padStart(2, '0')).join(':');
  return days ? `${days}d ${time}` : time;
}

function updateTimers() {
  const now = Date.now();
  timers.forEach(({ badge, startsAt, endsAt }, card) => {
    if (!card.isConnected) {
      timers.delete(card);
      return;
    }
    const pending = startsAt > now;
    const remaining = (pending ? startsAt : endsAt) - now;
    const value = badge.querySelector('.cycle-card__timer-value');
    if (remaining <= 0) {
      badge.classList.add('is-expired');
      badge.removeAttribute('aria-label');
      badge.textContent = 'Tiempo finalizado';
      const action = card.querySelector('.cycle-card__action');
      action.textContent = 'Ver detalles';
      action.classList.remove('is-disabled');
      action.removeAttribute('tabindex');
      action.setAttribute('aria-disabled', 'false');
      timers.delete(card);
    } else if (value) {
      const time = formatRemaining(remaining);
      value.textContent = pending ? 'Empieza en ' + time : time;
      badge.setAttribute('aria-label', pending ? value.textContent : 'Tiempo restante: ' + time);
    }
  });
  if (!timers.size && timerId) {
    clearInterval(timerId);
    timerId = undefined;
  }
}

function createBadge(card, data) {
  const badge = document.createElement('span');
  badge.className = 'cycle-card__badge';
  const endsAt = data.endsAt ? Date.parse(data.endsAt) : NaN;
  const startsAt = Date.parse(data.startsAt);
  const timed = ['active', 'available', 'waiting', 'upcoming'].includes(data.status);
  if (timed && Number.isFinite(endsAt) && !(startsAt >= endsAt)) {
    const icon = document.createElement('span');
    icon.className = 'cycle-card__timer-icon';
    icon.setAttribute('aria-hidden', 'true');
    const value = document.createElement('span');
    value.className = 'cycle-card__timer-value';
    badge.append(icon, value);
    timers.set(card, { badge, startsAt, endsAt });
  } else {
    badge.textContent = data.badge || labels[data.status].badge;
  }

  return badge;
}

function renderProgress(head, current, target, unit, badge) {
  const state = document.createElement('div');
  state.className = 'cycle-card__state';
  const count = document.createElement('span');
  count.className = 'cycle-card__count';
  const currentEl = document.createElement('strong');
  currentEl.textContent = formatNumber(current);
  const hasEmblem = target === 4 && unit === 'acciones';
  const targetEl = document.createElement('span');
  targetEl.textContent = ` de ${formatNumber(target)}${unit && !hasEmblem ? ` ${unit}` : ''}`;
  if (unit === '%') currentEl.textContent += '%';
  else count.append(targetEl);
  count.prepend(currentEl);
  state.append(count);

  const percent = Math.max(0, Math.min(100, (current / target) * 100));
  if (hasEmblem) {
    const emblem = document.createElement('img');
    const step = Math.min(4, Math.floor(percent / 25));
    emblem.className = 'cycle-card__emblem';
    emblem.src = `./img/cycles-progress-${step}.svg`;
    emblem.alt = '';
    emblem.width = 52;
    emblem.height = 52;
    state.append(emblem);
  }

  state.append(badge);
  head.replaceChildren(state);

  if (hasEmblem) return;
  const bar = document.createElement('div');
  bar.className = 'cycle-card__bar';
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', 'Progreso del desafío');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', String(target));
  bar.setAttribute('aria-valuenow', String(Math.min(current, target)));
  const fill = document.createElement('span');
  fill.style.width = `${percent}%`;
  bar.append(fill);
  head.append(bar);
}

function renderCard(card, data) {
  const config = labels[data.status];
  if (!config) return;
  const floating = card.matches('.cycle-card--bonus, #cycles-other .cycle-card');
  const current = Number(data.current);
  const target = Number(data.target);
  if (!floating && (!Number.isFinite(current) || !Number.isFinite(target) || current < 0 || target <= 0))
    return;
  const head = card.querySelector('.cycle-card__head');
  const action = card.querySelector('.cycle-card__action');
  timers.delete(card);
  card.classList.remove(...statusClasses);
  card.classList.add(`cycle-card--${data.status}`, 'cycle-card--has-state');

  const badge = createBadge(card, data);
  if (floating) {
    head.querySelector('.cycle-card__floating-badge')?.remove();
    badge.classList.add('cycle-card__floating-badge');
    head.append(badge);
  } else if (data.current === null) {
    head.replaceChildren(badge);
  } else {
    renderProgress(head, current, target, data.unit, badge);
  }
  action.textContent = data.action || config.action;
  const disabled = ['waiting', 'upcoming', 'missed'].includes(data.status);
  action.classList.toggle('is-disabled', disabled);
  action.setAttribute('aria-disabled', String(disabled));
  if (disabled) action.setAttribute('tabindex', '-1');
  else action.removeAttribute('tabindex');
}

export function renderCycleStates(states) {
  if (!states || typeof states !== 'object') return;
  document.querySelectorAll('.cycle-card[data-cycle-id]').forEach((card) => {
    const state = states[card.dataset.cycleId];
    if (state) renderCard(card, state);
  });
  updateTimers();
  if (timers.size && !timerId) timerId = window.setInterval(updateTimers, 1000);
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateTimers();
});
