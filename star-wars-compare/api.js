const SWAPI_URL = 'https://swapi.info/api';
const CHARACTERS_URL = 'https://akabab.github.io/starwars-api/api/all.json';
const WOOKIEEPEDIA_API = 'https://starwars.fandom.com/api.php';

// Отримуємо офіційні фотографії з енциклопедії Star Wars (Wookieepedia) пакетним запитом
const fetchWikiImages = async (names) => {
  const imageMap = {};
  // Розбиваємо по 40 назв на запит (обмеження MediaWiki API на один запит)
  for (let i = 0; i < names.length; i += 40) {
    const chunk = names.slice(i, i + 40);
    const titlesParam = chunk.map((n) => encodeURIComponent(n)).join('|');
    const url = `${WOOKIEEPEDIA_API}?action=query&prop=pageimages&format=json&piprop=thumbnail&pithumbsize=400&redirects=1&origin=*&titles=${titlesParam}`;

    try {
      const res = await fetch(url);
      const data = await res.json();
      const pages = data?.query?.pages || {};
      const redirects = data?.query?.redirects || [];
      const normalized = data?.query?.normalized || [];

      // Збираємо карту назв із урахуванням редіректів (напр. "Star Destroyer" -> "Imperial I-class Star Destroyer")
      const titleToImage = {};
      Object.values(pages).forEach((page) => {
        if (page.title && page.thumbnail?.source) {
          titleToImage[page.title.toLowerCase()] = page.thumbnail.source;
        }
      });

      redirects.forEach((r) => {
        const img = titleToImage[r.to.toLowerCase()];
        if (img) titleToImage[r.from.toLowerCase()] = img;
      });

      normalized.forEach((n) => {
        const img = titleToImage[n.to.toLowerCase()];
        if (img) titleToImage[n.from.toLowerCase()] = img;
      });

      chunk.forEach((originalName) => {
        const found = titleToImage[originalName.toLowerCase()];
        if (found) {
          imageMap[originalName] = found;
        }
      });
    } catch (e) {
      console.log('Wiki image fetch error:', e.message);
    }
  }
  return imageMap;
};

export const fetchCategoryData = async (category) => {
  if (category === 'people') {
    const response = await fetch(CHARACTERS_URL);
    const data = await response.json();

    if (!Array.isArray(data)) return [];

    return data.map((item) => ({
      ...item,
      category: 'people',
      uid: `person_${item.id}`,
      heightCm: item.height ? Math.round(item.height * 100) : null,
      massKg: typeof item.mass === 'number' ? item.mass : null,
      birthYear: item.born
        ? `${Math.abs(item.born)} ${item.born < 0 ? 'BBY' : 'ABY'}`
        : '—',
      homeworldName: Array.isArray(item.homeworld)
        ? item.homeworld.join(', ')
        : item.homeworld || '—',
    }));
  }

  // Завантажуємо технічні характеристики зі SWAPI
  const response = await fetch(`${SWAPI_URL}/${category}`);
  const data = await response.json();

  if (!Array.isArray(data)) return [];

  // Отримуємо офіційні фотографії для всіх назв зі Wookieepedia
  const names = data.map((item) => item.name);
  const wikiImages = await fetchWikiImages(names);

  return data.map((item) => ({
    ...item,
    category,
    uid: item.url,
    image: wikiImages[item.name] || null,
  }));
};