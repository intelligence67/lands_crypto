export function initCyclesCounts() {
  document.querySelectorAll('.cycles-hero__tags a[href^="#cycles-"]').forEach((link) => {
    const section = document.getElementById(link.hash.slice(1));
    if (!section) return;
    const selector = '.cycle-card, .cycles-collections__item';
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
