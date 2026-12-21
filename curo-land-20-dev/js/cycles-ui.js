import { initCyclesCounts } from './cycles-counts.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function getSiteLocale() {
  const params = new URLSearchParams(location.search);
  const paths = [location.pathname];
  if (window.parent !== window && document.referrer) {
    paths.push(new URL(document.referrer).pathname);
  }
  const sources = [params.get('locale'), params.get('lang'), ...paths, document.documentElement.lang];
  for (const source of sources) {
    const match = source?.match(/(?:^|\/)(en|es)(?:[-_][a-z]{2})?(?:\/|$)/i);
    if (match) return match[1].toLowerCase();
  }
  return 'es';
}

function initCyclesImages() {
  const selector = '.cycle-card__art, .cycles-collections__item img, .cycles-modal__image';

  function handleError(image) {
    if (image.dataset.fallback) {
      image.src = image.dataset.fallback;
      delete image.dataset.fallback;
    } else {
      image.hidden = true;
    }
  }

  document.addEventListener('error', (event) => {
    const image = event.target;
    if (image instanceof HTMLImageElement && image.matches(selector)) handleError(image);
  }, true);

  document.querySelectorAll(selector).forEach((image) => {
    if (image.complete && !image.naturalWidth) handleError(image);
  });
}

function initCyclesModal(isUser, renderModal) {
  const modal = document.querySelector('.cycles-modal');
  const main = document.querySelector('main');
  if (!modal || !main) return;

  main.addEventListener('click', (event) => {
    const button = event.target.closest('.cycle-card__info, .cycle-card__action');
    if (!button || (!isUser && button.matches('.cycle-card__action'))) return;
    event.preventDefault();
    if (button.getAttribute('aria-disabled') === 'true') return;
    const card = button.closest('.cycle-card');
    if (renderModal) {
      renderModal(modal, card);
    } else {
      const title = card.querySelector('h3').textContent.trim();
      const reward = card.querySelector('.cycle-card__reward');
      modal.querySelector('h2').textContent = title;
      modal.querySelector('.cycles-modal__task').textContent = card.dataset.task || title;
      const artwork = card.querySelector('.cycle-card__art');
      const image = modal.querySelector('.cycles-modal__image');
      image.hidden = !artwork || artwork.hidden;
      if (image.hidden) image.removeAttribute('src');
      else image.src = artwork.src;
      modal.querySelector('.cycles-modal__reward').textContent = reward.querySelector('strong').textContent;
      modal.querySelector('.cycles-modal__description').textContent = reward.querySelector('p').textContent;
    }
    modal.showModal();
    modal.scrollTop = 0;
  });

  let closeTimer;
  function closeModal() {
    if (!modal.open || modal.classList.contains('is-closing')) return;
    if (reducedMotion.matches) {
      modal.close();
      return;
    }
    modal.classList.add('is-closing');
    closeTimer = window.setTimeout(() => {
      modal.close();
      modal.classList.remove('is-closing');
    }, 200);
  }
  modal.addEventListener('close', () => {
    clearTimeout(closeTimer);
    modal.classList.remove('is-closing');
  });
  modal.querySelector('.cycles-modal__close').addEventListener('click', closeModal);
  modal.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeModal();
  });
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });
}

function initCyclesTop() {
  const topButton = document.querySelector('.cycles-top');
  const hero = document.querySelector('.cycles-hero');
  if (!topButton || !hero) return;
  const controls = document.querySelectorAll('.cycle-card__actions');
  function coversActions() {
    const top = topButton.offsetTop;
    const bottom = top + topButton.offsetHeight;
    for (const actions of controls) {
      const rect = actions.getBoundingClientRect();
      if (rect.bottom > top && rect.top < bottom && rect.right > topButton.offsetLeft) return true;
    }
    return false;
  }

  function updateTopButton() {
    const visible = hero.getBoundingClientRect().bottom <= 80 && !coversActions();
    topButton.classList.toggle('is-visible', visible);
    topButton.inert = !visible;
  }
  window.addEventListener('scroll', updateTopButton, { passive: true });
  window.addEventListener('resize', updateTopButton);
  updateTopButton();
}

function initCyclesReveal() {
  if (!('IntersectionObserver' in window) || reducedMotion.matches) return;
  const items = document.querySelectorAll(
    '.cycles-section__heading, .cycles-how__card, .cycle-card, .cycles-collections__item, .cycles-responsible__card',
  );
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08 },
  );
  items.forEach((item) => {
    item.classList.add('cycles-reveal');
    observer.observe(item);
  });
  document.documentElement.classList.add('js-motion');
}

function initCyclesFaq() {
  document.querySelectorAll('.cycles-faq__item').forEach((item) => {
    const question = item.querySelector('.cycles-faq__question');
    const answer = item.querySelector('.cycles-faq__answer');
    question.addEventListener('click', () => {
      const expanded = item.classList.toggle('is-active');
      question.setAttribute('aria-expanded', String(expanded));
      answer.inert = !expanded;
    });
  });
}

function initCyclesSlider(track) {
  const wrapper = document.createElement('div');
  wrapper.className = 'cycles-slider';
  track.before(wrapper);
  wrapper.append(track);
  const previous = document.createElement('button');
  const next = document.createElement('button');
  previous.type = next.type = 'button';
  previous.className = 'cycles-slider__arrow cycles-slider__arrow--previous';
  next.className = 'cycles-slider__arrow cycles-slider__arrow--next';
  previous.setAttribute('aria-label', 'Ver tarjetas anteriores');
  next.setAttribute('aria-label', 'Ver más tarjetas');
  previous.textContent = '‹';
  next.textContent = '›';
  wrapper.append(previous, next);
  function updateArrows() {
    track.tabIndex = track.scrollWidth > track.clientWidth + 1 ? 0 : -1;
    previous.hidden = track.scrollLeft <= 1;
    next.hidden = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  }

  function scroll(direction) {
    const [first, second] = track.children;
    if (!second) return;
    const step = second.offsetLeft - first.offsetLeft;
    const visible = Math.max(1, Math.floor((track.clientWidth + step - first.offsetWidth) / step));
    track.scrollBy({
      left: direction * step * visible,
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
  }
  previous.addEventListener('click', () => scroll(-1));
  next.addEventListener('click', () => scroll(1));
  track.addEventListener('scroll', updateArrows, { passive: true });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(updateArrows);
    observer.observe(track);
    for (const item of track.children) observer.observe(item);
  }
  window.addEventListener('resize', () => requestAnimationFrame(updateArrows));
  updateArrows();
}

export function initCycles(isUser, renderModal) {
  initCyclesImages();
  initCyclesCounts();
  initCyclesModal(isUser, renderModal);
  initCyclesFaq();
  document.querySelectorAll('.cycles-grid--scroll').forEach(initCyclesSlider);
  initCyclesTop();
  initCyclesReveal();
}
