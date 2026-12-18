// Витягує id відео з watch / youtu.be / embed / shorts; інакше null
export function parseYouTubeId(input) {
  let url;
  try {
    url = new URL(String(input).trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, '');
  let id = null;
  if (host === 'youtu.be') id = url.pathname.slice(1);
  else if (host === 'youtube.com') {
    if (url.pathname === '/watch') id = url.searchParams.get('v');
    else {
      const m = url.pathname.match(/^\/(embed|shorts)\/([^/]+)/);
      id = m && m[2];
    }
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export const toEmbedUrl = (id) => `https://www.youtube.com/embed/${id}`;
export const thumbUrl = (id) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
