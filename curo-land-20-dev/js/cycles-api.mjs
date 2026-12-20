const baseUrl = 'https://cbaiendpnt.site/links/api/public/cuatrociclos/';

export async function fetchQuests({ playerId, token, locale = 'es', currency = 'ARS', test = false, signal }) {
  if (!/^\d+$/.test(String(playerId))) throw new Error('ID de jugador inválido');
  if (!token?.trim()) throw new Error('Falta el token');
  if (!['es', 'en'].includes(locale)) throw new Error('Idioma inválido');

  const url = new URL(test ? 'test/quests' : 'quests', baseUrl);
  url.search = new URLSearchParams({ playerId, locale, currency });

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token.trim()}`,
      Accept: 'application/json',
    },
    cache: 'no-store',
    redirect: 'error',
    signal: signal ?? AbortSignal.timeout(15000),
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
