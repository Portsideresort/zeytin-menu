const cards = Array.from(document.querySelectorAll('.grid button'));
const languages = document.querySelectorAll('nav a');
const viewer = document.querySelector('dialog');
const photo = viewer.querySelector('img');
const strings = {
  de: {
    menu: 'Nachtkarte', drinks: 'Softdrinks sind kostenlos', lang: 'Sprache',
    complimentary: 'Alle Speisen sind jede Nacht kostenlos',
    items: cards.map(card => card.querySelector('.name').textContent),
    sauce: 'Mit der Sauce des Tages', fruit: 'Apfel, Birne und Orange',
    note: 'Die Abbildungen dienen als Serviervorschlag.',
    zoom: 'Bild vergrößern', close: 'Schließen', prev: 'Vorheriges Gericht', next: 'Nächstes Gericht'
  },
  tr: {
    menu: 'Gece Menüsü', drinks: 'Soft içecekler ücretsizdir', lang: 'Dil',
    complimentary: 'Tüm menü her gece ücretsiz',
    items: ['Gecenin Çorbası', 'Cheeseburger', 'Hamburger', 'Tavuk Nugget', 'Patates Kızartması',
            'Soğan Halkası', 'Spagetti', 'Günün Salatası', 'Mevsim Meyveleri'],
    sauce: 'Günün sosuyla birlikte', fruit: 'Elma, armut ve portakal',
    note: 'Görseller temsilidir.',
    zoom: 'Görseli büyüt', close: 'Kapat', prev: 'Önceki yemek', next: 'Sonraki yemek'
  },
  en: {
    menu: 'Late Night Menu', drinks: 'Soft drinks are complimentary', lang: 'Language',
    complimentary: 'All dishes are complimentary every night',
    items: ['Soup of the Night', 'Cheeseburger', 'Hamburger', 'Chicken Nuggets', 'French Fries',
            'Onion Rings', 'Spaghetti', 'Salad of the Day', 'Seasonal Fruit'],
    sauce: 'With the sauce of the day', fruit: 'Apple, pear and orange',
    note: 'Images are for illustration only.',
    zoom: 'Enlarge image', close: 'Close', prev: 'Previous dish', next: 'Next dish'
  },
  ru: {
    menu: 'Ночное меню', drinks: 'Прохладительные напитки бесплатно', lang: 'Язык',
    complimentary: 'Каждую ночь всё меню бесплатно',
    items: ['Суп вечера', 'Чизбургер', 'Гамбургер', 'Куриные наггетсы', 'Картофель фри',
            'Луковые кольца', 'Спагетти', 'Салат дня', 'Сезонные фрукты'],
    sauce: 'С соусом дня', fruit: 'Яблоко, груша и апельсин',
    note: 'Внешний вид блюд может отличаться от изображений.',
    zoom: 'Увеличить изображение', close: 'Закрыть', prev: 'Предыдущее блюдо', next: 'Следующее блюдо'
  }
};

function setLanguage() {
  const requested = new URLSearchParams(location.search).get('lang');
  const lang = Object.hasOwn(strings, requested) ? requested : 'de';
  const copy = strings[lang];
  document.documentElement.lang = lang;
  document.title = 'Zeytin · ' + copy.menu + ' | Port Side Resort Hotel';
  document.querySelector('nav').setAttribute('aria-label', copy.lang);
  languages.forEach(link => {
    if (link.lang === lang) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  document.querySelector('h2').textContent = copy.menu;
  document.querySelector('.complimentary').textContent = copy.complimentary;
  document.querySelector('.drinks span').textContent = copy.drinks;
  document.querySelector('footer small').textContent = copy.note;
  cards.forEach((card, index) => {
    card.querySelector('.name').textContent = copy.items[index];
    const detail = card.querySelector('[data-detail]');
    if (detail) detail.textContent = copy[detail.dataset.detail];
    card.setAttribute('aria-label', [copy.items[index], detail?.textContent, copy.zoom].filter(Boolean).join('. '));
    card.setAttribute('aria-haspopup', 'dialog');
  });
  for (const name of ['prev','next','close']) {
    viewer.querySelector('.' + name).setAttribute('aria-label', copy[name]);
  }
}

languages.forEach(link => link.addEventListener('click', event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.replaceState(null, '', link.href);
  setLanguage();
}));
setLanguage();

let current = 0;
function showDish(index) {
  current = (index + cards.length) % cards.length;
  const card = cards[current];
  const src = card.querySelector('img').src;
  const title = card.querySelector('.name').textContent;
  viewer.querySelector('h3').textContent = title;
  viewer.querySelector('small').textContent = card.querySelector('small')?.textContent || '';
  photo.src = src;
  photo.alt = title;
  // Keep the thumbnail visible while the full-size image loads on hotel Wi-Fi.
  const large = new Image();
  large.onload = () => {
    if (current === cards.indexOf(card) && viewer.open) photo.src = large.src;
  };
  large.src = src.replace('.webp', '-large.webp');
  if (!viewer.open) viewer.showModal();
}
cards.forEach((card, index) => card.addEventListener('click', () => showDish(index)));
viewer.querySelector('.prev').addEventListener('click', () => showDish(current - 1));
viewer.querySelector('.next').addEventListener('click', () => showDish(current + 1));
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showDish(current - 1);
  if (event.key === 'ArrowRight') showDish(current + 1);
});
let start;
photo.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
photo.addEventListener('touchend', event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.4)) showDish(current + (dx < 0 ? 1 : -1));
  start = null;
});
