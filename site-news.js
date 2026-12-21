(async function () {
  const strip = document.getElementById('newsStrip');
  if (!strip || location.protocol === 'file:') return;
  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }
  const feedBase = new URL('https://tenders.filmstudio.moscow/kinonews/');
  async function loadFeed(base) {
    const response = await fetch(new URL('news.json', base), {
      cache: 'no-store',
      credentials: 'omit',
      signal: typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(8000) : undefined
    });
    if (!response.ok) throw new Error('News response ' + response.status);
    const rows = await response.json();
    if (!Array.isArray(rows) || !rows.every(row =>
      row && ['id', 'title', 'category', 'date', 'description', 'url', 'image']
        .every(key => typeof row[key] === 'string') &&
      /^(?:news-media\/[a-f0-9]{32}\.jpg|news-[a-z0-9-]+\.(?:jpg|png))$/.test(row.image) &&
      /^https?:\/\//i.test(row.url)
    )) throw new Error('Invalid news data');
    return rows;
  }
  try {
    let base = feedBase;
    let items;
    try {
      items = await loadFeed(base);
    } catch (_) {
      base = document.baseURI;
      items = await loadFeed(base);
    }
    const fragment = document.createDocumentFragment();
    items.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
    for (const item of items) {
      const url = new URL(item.url);
      if (!['https:', 'http:'].includes(url.protocol)) continue;
      const card = node('a', 'news-card');
      card.href = url.href;
      card.target = '_blank';
      card.rel = 'noopener';
      card.draggable = false;
      const image = node('div', 'news-image');
      const photo = node('img');
      photo.draggable = false;
      photo.alt = item.title;
      photo.loading = 'lazy';
      photo.decoding = 'async';
      photo.width = 900;
      photo.height = 900;
      if (base === feedBase) {
        photo.addEventListener('error', () => {
          photo.src = new URL(item.image, document.baseURI).href;
        }, { once: true });
      }
      photo.src = new URL(item.image, base).href;
      photo.style.cssText = 'display:block;width:100%;height:100%;object-fit:cover';
      image.append(photo);
      const meta = node('div', 'news-meta-row');
      const time = node('time', '', item.date.split('-').reverse().join('.'));
      time.dateTime = item.date;
      meta.append(node('span', 'news-category', item.category), time);
      card.append(image, meta, node('h3', '', item.title), node('p', '', item.description), node('span', 'news-more', 'Подробнее ↗'));
      fragment.append(card);
    }
    strip.replaceChildren(fragment);
  } catch (error) {
    console.warn('News feed unavailable; keeping existing cards.', error);
  }
})();
