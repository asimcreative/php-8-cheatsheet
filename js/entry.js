// Everything specific to the PHP cheat sheet: where the data lives,
// which fields are searched and how one entry is rendered.

export const DATA_URL = 'data/php.json';
export const THEME_KEY = 'php8cs-theme';
export const NOUN = 'entries';

export const SEARCH_FIELDS = [
  { name: 'title', weight: 10, get: (e) => e.title },
  { name: 'id', weight: 7, get: (e) => e.id.replace(/-/g, ' ') },
  { name: 'tags', weight: 6, get: (e) => e.tags ?? [] },
  { name: 'since', weight: 4, get: (e) => (e.since ? `php ${e.since}` : '') },
  { name: 'summary', weight: 3, get: (e) => e.summary },
  { name: 'notes', weight: 1.5, get: (e) => e.notes ?? [] },
  { name: 'code', weight: 1, get: (e) => e.code },
];

export function entryTitle(entry) {
  return entry.title;
}

export function entryBadges(entry) {
  if (!entry.since) return [];
  if (entry.since === '8.4') {
    return [{ text: 'PHP 8.4+', kind: 'new', title: 'Needs PHP 8.4 or newer' }];
  }
  return [{ text: `PHP ${entry.since}+`, title: `Available since PHP ${entry.since}` }];
}

export function renderBody(entry, ctx) {
  let html = `<p class="summary">${ctx.inline(entry.summary)}</p>`;
  html += ctx.code(entry.code, { lang: 'php', label: 'php' });
  if (entry.output !== undefined) {
    html += ctx.code(entry.output, { label: 'output', copy: false, output: true });
  }
  if (entry.notes?.length) {
    html += `<ul class="notes">${entry.notes.map((note) => `<li>${ctx.inline(note)}</li>`).join('')}</ul>`;
  }
  return html;
}
