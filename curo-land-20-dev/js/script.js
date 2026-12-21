import { getSiteLocale, initCycles } from './cycles-ui.js';
import { initCyclesDemo } from './cycles-demo.js';

const isUser = new URLSearchParams(location.search).get('view') === 'user';

if (isUser) {
  initCyclesDemo();
} else {
  const registration = `https://cuatrobet.com/${getSiteLocale()}/regtel/1`;
  document.querySelectorAll('a.cycle-card__action, .cycles-modal__actions a.btn').forEach((link) => {
    link.href = registration;
    link.target = '_top';
  });
}

initCycles(isUser);
