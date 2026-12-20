const sections = {
  '#cycles-catalogue': '.cycle-card',
  '#cycles-deposits': '.cycle-card',
  '#cycles-other': '.cycle-card',
  '#cycles-more': '.cycle-card',
  '#cycles-bonus': '.cycle-card',
  '#cycles-collections': '.cycles-collections__item',
};

export function initCyclesCounts() {
  Object.entries(sections).forEach(([id, selector]) => {
    const link = document.querySelector(`.cycles-hero__tags a[href="${id}"]`);
    const section = document.querySelector(id);
    if (!link || !section) return;
    const badge = document.createElement('span');
    badge.className = 'cycles-hero__count';
    link.append(badge);
    const update = () => {
      const count = section.querySelectorAll(selector).length;
      if (badge.textContent === String(count)) return;
      badge.textContent = count;
      badge.hidden = count === 0;
    };
    update();
    new MutationObserver(update).observe(section, { childList: true, subtree: true });
  });
}
