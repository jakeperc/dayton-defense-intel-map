// Sources are stored as [{ title, publisher, url, published, accessed }] in data/.
// This renders them as links with the date each one was checked.

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** One source as a link plus "publisher · published · checked" in small type. */
export function sourceHTML(s) {
  const meta = [s.publisher, s.published ? 'dated ' + s.published : null, 'checked ' + s.accessed, s.note].filter(Boolean).join(' · ');
  return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + '</a> <span class="src-meta">' + esc(meta) + '</span>';
}

/** A list of sources, one per line. */
export function sourcesHTML(list) {
  return (list || []).map((s) => '<span class="src-item">' + sourceHTML(s) + '</span>').join('');
}
