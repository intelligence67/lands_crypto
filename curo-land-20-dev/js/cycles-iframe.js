import { getSiteLocale, initCycles } from './cycles-ui.js';
import { renderCycleStates } from './cycles-state.js';
import { loadQuests, normalizeQuest } from './cycles-api.js';

const sections = {
  'elegi-tu-ciclo': ['catalogue', 'CuatroCiclos'],
  'deposit-challenges': ['deposits', 'Depósitos'],
  turnover: ['turnover', 'Cajas'],
  'mas-ciclos': ['more', 'Recurrentes'],
  'otros-desafios': ['other', 'Otros'],
  bonus: ['bonus', 'Diarios'],
};

const params = new URLSearchParams(location.search);
const playerId = params.get('playerId');
const guest = playerId === null;
const locale = getSiteLocale();
const registration = `https://cuatrobet.com/${locale}/regtel/1`;
const registerLabel = locale === 'en' ? 'Register' : 'Registrate';

const questsByCard = new WeakMap();

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function rewardImage(className, src) {
  const image = element('img', className);
  const placeholder = './img/cycles-how-reward-artwork.webp';
  image.alt = '';
  if (src && src !== placeholder) image.dataset.fallback = placeholder;
  image.src = src || placeholder;
  return image;
}

function createCard(quest) {
  const bonus = quest.section === 'bonus';
  const card = element('article', 'cycle-card');
  card.dataset.cycleId = quest.id;
  questsByCard.set(card, quest);

  const head = element('div', 'cycle-card__head');
  const body = element('div', 'cycle-card__body');
  const title = element('h3', '', quest.title);
  const reward = element('div', 'cycle-card__reward');
  const image = rewardImage('cycle-card__art', quest.image);
  image.loading = 'lazy';

  if (bonus) {
    card.classList.add('cycle-card--bonus');
    head.append(element('span', 'cycle-card__bonus-label', quest.category), title, image);
  } else {
    if (quest.section === 'other') head.textContent = quest.category;
    else if (guest && quest.category) head.append(element('span', 'cycle-card__guest', quest.category));
    else if (quest.category) body.append(element('p', 'cycle-card__category', quest.category));
    body.append(title);
    reward.append(image);
  }
  reward.append(element('strong', '', quest.reward), element('p', '', quest.description));

  reward.hidden = !quest.reward && !quest.description;
  const actions = element('div', 'cycle-card__actions');
  const action = element(guest ? 'a' : 'button', 'btn cycle-card__action', guest ? registerLabel : 'Ver detalles');
  if (guest) {
    action.href = registration;
    action.target = '_top';
  } else {
    action.type = 'button';
  }
  const info = element('button', 'cycle-card__info', 'ⓘ');
  info.type = 'button';
  info.setAttribute('aria-label', 'Condiciones: ' + quest.title);
  actions.append(action, info);
  body.append(reward, actions);
  card.append(head, body);
  return card;
}

function createGrid(quests) {
  const grid = element('div', 'cycles-grid cycles-grid--scroll cycles-grid--center');
  if (quests[0].section === 'deposits') grid.classList.add('cycles-grid--deposits');
  grid.append(...quests.map(createCard));
  return grid;
}

function createSection(section, quests) {
  const block = element('section', 'cycles-section');
  block.id = 'cycles-' + section.id;
  const container = element('div', 'container');
  const heading = element('div', 'cycles-section__heading');
  const title = element('h2', 'cycles-title', section.title);
  if (section.accent) title.append(' ', element('span', '', section.accent));
  heading.append(title);
  if (section.description) heading.append(element('p', '', section.description));
  container.append(heading);

  if (section.id === 'bonus') {
    block.classList.add('cycles-bonus');
    const categories = new Set(quests.map((quest) => quest.category));
    for (const category of categories) {
      const group = element('div', 'cycles-bonus__group');
      group.append(
        element('h3', '', category),
        createGrid(quests.filter((quest) => quest.category === category)),
      );
      container.append(group);
    }
  } else {
    container.append(createGrid(quests));
  }
  block.append(container);
  return block;
}

function renderModal(dialog, card) {
  const quest = questsByCard.get(card);
  const { modal, modalImage } = quest;
  const href = guest ? registration : quest.href;
  const content = dialog.querySelector('.cycles-modal__details');
  dialog.querySelector('.cycles-modal__header').textContent = modal.label || 'Condiciones del desafío';
  dialog.querySelector('h2').textContent = modal.title || quest.title;
  content.replaceChildren();

  function row(heading, text) {
    if (!text) return;
    const block = element('div', 'cycles-modal__row');
    if (heading) block.append(element('span', '', heading));
    block.append(element('p', '', text));
    content.append(block);
  }

  row('', modal.intro);
  const task = modal.whatToDo?.body || (!modal.intro && quest.task);
  row(modal.whatToDo?.heading || 'Qué tenés que hacer', task);
  row(modal.howItCounts?.heading || 'Cómo se cuenta', modal.howItCounts?.body);

  const reward = modal.reward;
  if (reward?.title || reward?.description) {
    const block = element('div', 'cycles-modal__row cycles-modal__row--reward');
    block.append(rewardImage('cycles-modal__image', modalImage));
    block.append(element('span', '', reward.heading || 'Recompensa'));
    if (reward.title) block.append(element('p', 'cycles-modal__reward', reward.title));
    if (reward.description) block.append(element('p', 'cycles-modal__description', reward.description));
    content.append(block);
  }
  row(modal.info?.heading, modal.info?.body);
  if (href || modal.secondaryCta?.label) {
    const actions = element('div', 'cycles-modal__actions');
    if (modal.secondaryCta?.label) {
      const close = element('button', 'cycles-modal__login', modal.secondaryCta.label);
      close.onclick = () => dialog.close();
      actions.append(close);
    }
    if (href) {
      const link = element('a', 'btn', guest ? registerLabel : modal.cta.label || 'Ir al desafío');
      link.href = href;
      link.target = '_top';
      actions.append(link);
    }
    content.append(actions);
  }
}

async function initPlayer() {
  const content = document.querySelector('.cycles-content');
  const nav = document.querySelector('.cycles-hero__tags');
  const link = document.querySelector('.cycles-hero__content .btn');
  const message = content.querySelector('[role="status"]');
  const currency = params.get('currency') || 'ARS';
  try {
    if (!guest && !/^\d+$/.test(playerId)) {
      message.textContent = 'El ID del jugador no es válido.';
      return;
    }
    const data = await loadQuests(playerId, locale, currency);
    const blocks = document.createDocumentFragment();
    const quests = [];
    for (const [index, section] of data.sections.entries()) {
      if (!Array.isArray(section?.quests)) continue;
      const [id, label] = sections[section.key] || ['group-' + index, section.title];
      const items = section.quests.map(item => normalizeQuest(item, id)).filter(Boolean);
      if (!items.length) continue;
      quests.push(...items);
      const words = (section.title || label || 'Desafíos').trim().split(/\s+/);
      const accent = words.length > 1 ? words.pop() : '';
      const block = createSection({ id, title: words.join(' '), accent, description: section.description }, items);
      const anchor = element('a', '', label || 'Desafíos');
      anchor.href = '#' + block.id;
      nav.append(anchor);
      blocks.append(block);
    }
    if (!blocks.childElementCount) {
      message.textContent = locale === 'en' ? 'No challenges available yet.' : 'Todavía no hay desafíos disponibles.';
      return;
    }
    content.replaceChildren(blocks);
    if (data.stale || data.sourceError) {
      message.textContent = 'Mostramos los últimos datos disponibles. El progreso puede haber cambiado.';
      content.prepend(message);
    }
    if (!guest) renderCycleStates(Object.fromEntries(quests.map((quest) => [quest.id, quest])));
    link.href = nav.firstElementChild.href;
    link.hidden = false;
  } catch (error) {
    console.error(error);
    nav.replaceChildren();
    message.textContent = 'No pudimos cargar tus desafíos. Volvé a intentarlo más tarde.';
    const retry = element('button', 'btn', 'Reintentar');
    retry.onclick = () => location.reload();
    message.append(' ', retry);
    content.replaceChildren(message);
  } finally {
    content.setAttribute('aria-busy', 'false');
    nav.hidden = !nav.childElementCount;
    initCycles(!guest, renderModal);
  }
}

initPlayer();
