import { initCycles } from './cycles-ui.js';
import { renderCycleStates } from './cycles-state.js';
import { renderCollectionProgress } from './cycles-collections.js';
import { loadPlayerQuests, loadPlayerCollections } from './cycles-players.js';

const sections = [
  {
    id: 'catalogue',
    label: 'CuatroCiclos',
    title: 'Elegí',
    accent: 'tu ciclo',
    description: 'Seguí el progreso de tus ciclos y reclamá las recompensas disponibles.',
  },
  {
    id: 'deposits',
    label: 'Depósitos',
    title: 'Desafíos de',
    accent: 'depósito',
    description: 'Cada ciclo tiene su propio progreso y recompensa.',
  },
  {
    id: 'more',
    label: 'Recurrentes',
    title: 'Más',
    accent: 'ciclos',
    description: 'Desafíos que podés volver a completar.',
  },
  { id: 'other', label: 'Otros', title: 'Otros', accent: 'desafíos' },
  { id: 'bonus', label: 'Diarios', title: 'Bonus', description: 'Para cada día y fechas especiales' },
];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function createCard(quest) {
  const bonus = quest.section === 'bonus';
  const card = element('article', 'cycle-card');
  card.dataset.cycleId = quest.id;
  if (quest.task) card.dataset.task = quest.task;

  const head = element('div', 'cycle-card__head');
  const body = element('div', 'cycle-card__body');
  const title = element('h3', '', quest.title);
  const reward = element('div', 'cycle-card__reward');
  const image = element('img', 'cycle-card__art');
  if (quest.image) image.src = './img/' + quest.image;
  else image.hidden = true;
  image.alt = '';
  image.loading = 'lazy';

  if (bonus) {
    card.classList.add('cycle-card--bonus');
    head.append(element('span', 'cycle-card__bonus-label', quest.category), title, image);
  } else {
    if (quest.section === 'other') head.textContent = quest.category;
    else if (quest.category) body.append(element('p', 'cycle-card__category', quest.category));
    body.append(title);
    reward.append(image);
  }
  reward.append(element('strong', '', quest.reward), element('p', '', quest.description));

  const actions = element('div', 'cycle-card__actions');
  const action = element('button', 'btn cycle-card__action', 'Ver detalles');
  const info = element('button', 'cycle-card__info', 'ⓘ');
  action.type = info.type = 'button';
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

function createAlbum(collections) {
  const block = element('section', 'cycles-section cycles-collections');
  block.id = 'cycles-collections';
  const container = element('div', 'container');
  const panel = element('div', 'cycles-collections__panel');
  const heading = element('div', 'cycles-section__heading');
  const title = element('h2', 'cycles-title', 'Álbum de ');
  title.append(element('span', '', 'stickers'));
  heading.append(title);

  const grid = element('div', 'cycles-collections__grid cycles-grid--scroll');
  for (const [id, collection] of Object.entries(collections)) {
    const item = element('div', 'cycles-collections__item');
    item.dataset.collectionId = id;
    const image = element('img');
    image.src = './img/cycles-collection-' + id + '.webp';
    image.loading = 'lazy';
    image.alt = '';
    const progress = element('span', 'cycles-collections__progress');
    progress.setAttribute('role', 'progressbar');
    progress.setAttribute('aria-label', collection.title);
    progress.append(element('span'));
    item.append(image, element('span', '', collection.title), progress);
    grid.append(item);
  }

  panel.append(heading, grid);
  container.append(panel);
  block.append(container);
  return block;
}

async function initPlayer() {
  const content = document.querySelector('.cycles-content');
  const nav = document.querySelector('.cycles-hero__tags');
  const link = document.querySelector('.cycles-hero__content .btn');
  const message = content.querySelector('[role="status"]');
  const playerId = new URLSearchParams(location.search).get('playerId') ?? '9900000001';
  try {
    if (!/^\d+$/.test(playerId)) {
      message.textContent = 'El ID del jugador no es válido.';
      return;
    }
    const [quests, collections] = await Promise.all([
      loadPlayerQuests(playerId),
      loadPlayerCollections(playerId),
    ]);
    const blocks = document.createDocumentFragment();
    for (const section of sections) {
      const items = quests.filter((quest) => quest.section === section.id);
      if (!items.length) continue;
      const block = createSection(section, items);
      const anchor = element('a', '', section.label);
      anchor.href = '#' + block.id;
      nav.append(anchor);
      blocks.append(block);
    }
    if (Object.keys(collections).length) {
      const album = createAlbum(collections);
      const anchor = element('a', '', 'Stickers');
      anchor.href = '#' + album.id;
      nav.append(anchor);
      blocks.append(album);
    }
    if (!blocks.childElementCount) {
      message.textContent = 'No hay desafíos disponibles para este jugador.';
      return;
    }
    content.replaceChildren(blocks);
    renderCollectionProgress(collections);
    renderCycleStates(Object.fromEntries(quests.map((quest) => [quest.id, quest])));
    link.href = nav.firstElementChild.href;
    link.hidden = false;
  } catch (error) {
    console.error(error);
    nav.replaceChildren();
    message.textContent = 'No pudimos cargar tus desafíos. Volvé a intentarlo más tarde.';
    content.replaceChildren(message);
  } finally {
    content.setAttribute('aria-busy', 'false');
    nav.hidden = !nav.childElementCount;
    initCycles(true);
  }
}

initPlayer();
