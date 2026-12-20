export function renderCollectionProgress(collections) {
  if (!collections || typeof collections !== 'object') return;
  document.querySelectorAll('[data-collection-id]').forEach((item) => {
    const data = collections[item.dataset.collectionId];
    if (!data) return;
    const current = Number(data.current);
    const total = Number(data.total);
    if (!Number.isFinite(current) || !Number.isFinite(total) || current < 0 || total <= 0) return;
    const percent = Math.min(100, (current / total) * 100);
    const progress = item.querySelector('.cycles-collections__progress');
    progress.setAttribute('aria-valuenow', String(Math.round(percent)));
    progress.setAttribute('aria-valuetext', `${Math.min(current, total)} de ${total} stickers`);
    progress.firstElementChild.style.width = `${percent}%`;
  });
}
