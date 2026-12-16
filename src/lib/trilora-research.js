export function buildResearchQuery(query, kind = 'edital') {
  const clean = String(query || '').trim().replace(/\s+/g, ' ').slice(0, 180);
  if (clean.length < 2) return '';
  return clean;
}

export function normalizeResearchResponse(data) {
  const results = Array.isArray(data?.results) ? data.results : [];
  return {
    results: results.filter((item) => {
      try {
        return new URL(item?.url).protocol === 'https:';
      } catch {
        return false;
      }
    }).map((item) => ({
      title: String(item.title || 'Resultado da pesquisa'),
      url: String(item.url),
      content: String(item.content || ''),
      source: String(item.source || new URL(item.url).hostname),
      official: item.official === true,
      publishedDate: item.published_date || null,
      kind: item.kind || 'edital',
    })),
    quota: data?.quota || null,
    providers: data?.providers || {},
  };
}
