'use strict';

const STORAGE_KEY = 'family-cinema-status-v2';
const PROFILE_KEY = 'family-cinema-profile';

let activeProfile = localStorage.getItem(PROFILE_KEY);

if (!['mom', 'dad'].includes(activeProfile)) {
  activeProfile = null;
}

const grid = document.querySelector('#movie-grid');
const search = document.querySelector('#search');
const modal = document.querySelector('#modal');

let movies = [];
let tab = 'all';
let activeMovie = null;

let state = {
  mom: {},
  dad: {}
};

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

  if (saved && typeof saved === 'object') {
    state.mom = saved.mom || {};
    state.dad = saved.dad || {};
  } else {

    const old = JSON.parse(
      localStorage.getItem('moms-cinema-status-v1')
    );

    if (old && typeof old === 'object') {
      state.mom = old;
    }
  }
} catch (error) {
  console.error('Could not load saved history:', error);
}


try {
  state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
} catch {
  state = {};
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    alert('Не удалось сохранить изменения. Проверь свободное место на устройстве.');
  }
}

function status(id) {
  return state[activeProfile]?.[id] || {
    watchlist: false,
    watched: false
  };
}

function safeEmbed(value) {
  try {
    const url = new URL(value);
    const allowedHosts = [
      'kodikplayer.com',
      'www.youtube-nocookie.com',
      'www.youtube.com'
    ];

    return url.protocol === 'https:' && allowedHosts.includes(url.hostname)
      ? url.href
      : '';
  } catch {
    return '';
  }
}


function safeUrl(value) {
  if (!value || typeof value !== 'string') {
    return '';
  }

  try {
    const url = new URL(value, window.location.href);

    if (url.protocol === 'https:' || url.protocol === 'http:') {
      return url.href;
    }

    return '';
  } catch {
    return '';
  }
}


function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function fallback(movie) {
  const element = node('div', 'fallback');
  element.append(node('small', '', 'MOM’S CINEMA'));
  element.append(node('b', '', movie.title));
  element.append(node('small', '', String(movie.year || '')));
  return element;
}

function poster(movie) {
  const watched = status(movie.id).watched;
  const box = node('div', 'poster' + (watched ? ' watched' : ''));
  const url = safeUrl(movie.poster);

  if (url) {
    const img = node('img');
    img.src = url;
    img.alt = 'Постер: ' + movie.title;
    img.loading = 'lazy';
    img.onerror = () => {
      img.remove();
      box.prepend(fallback(movie));
    };
    box.append(img);
  } else {
    box.append(fallback(movie));
  }

  if (watched) {
    box.append(node('span', 'watched-mark', '✓ Просмотрено'));
  }

  return box;
}


function movieType(movie) {
  const types = {
    Movie: 'Фильм',
    Series: 'Сериал',
    TV: 'Сериал',
    Drama: 'Дорама',
    'Фильм': 'Фильм',
    'Сериал': 'Сериал',
    'Дорама': 'Дорама'
  };

  return types[movie.type] || 'Фильм';
}


function render() {
const profileMovies = movies.filter(movie => {
  if (!Array.isArray(movie.profiles)) {
    return activeProfile === 'mom';
  }

  return movie.profiles.includes(activeProfile);
});
document.querySelector('#all-count').textContent =
  profileMovies.length;

document.querySelector('#watchlist-count').textContent =
  profileMovies.filter(movie =>
    status(movie.id).watchlist && !status(movie.id).watched
  ).length;

document.querySelector('#watched-count').textContent =
  profileMovies.filter(movie =>
    status(movie.id).watched
  ).length;

  const sectionLabels = {
    all: 'ПОДОБРАНО ДЛЯ ТЕБЯ',
    watchlist: 'ХОЧУ ПОСМОТРЕТЬ',
    watched: 'ПРОСМОТРЕННОЕ'
  };

  document.querySelector('#section-label').textContent = sectionLabels[tab];

  for (const button of document.querySelectorAll('.tab')) {
    const active = button.dataset.tab === tab;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  }

  grid.replaceChildren();

  const query = search.value.trim().toLocaleLowerCase();

  const visible = profileMovies.filter(movie => {
    const saved = status(movie.id);

    const matchesTab = tab === 'all'
      || (tab === 'watchlist' && saved.watchlist && !saved.watched)
      || (tab === 'watched' && saved.watched);

    const matchesSearch = (movie.title + ' ' + movie.genre)
      .toLocaleLowerCase()
      .includes(query);

    return matchesTab && matchesSearch;
  });

  document.querySelector('#empty').hidden = visible.length > 0;

  for (const movie of visible) {
    const card = node('article', 'movie-card');
    const button = node('button', 'poster-button');

    button.type = 'button';
    button.setAttribute('aria-label', 'Открыть: ' + movie.title);

    button.append(poster(movie));
    button.addEventListener('click', () => openMovie(movie));

    card.append(
      button,
      node('p', 'movie-name', movie.title),
      node('span', 'movie-meta', `${movie.year || ''} · ${movieType(movie)}`)
    );

    grid.append(card);
  }
}

function openMovie(movie) {
  activeMovie = movie;

  document.querySelector('#detail-title').textContent = movie.title;
  document.querySelector('#detail-type').textContent = movieType(movie);

  document.querySelector('#detail-meta').textContent = [movie.year, movie.genre]
    .filter(Boolean)
    .join(' · ');

  document.querySelector('#detail-description').textContent =
    movie.description || 'Этот фильм выбран специально для тебя.';

  document.querySelector('#detail-poster').replaceChildren(poster(movie));

  const link = document.querySelector('#watch-link');
  const embed = safeEmbed(movie.playerUrl);
  const href = safeUrl(movie.watchUrl) || embed;

  document.querySelector('#play-btn').hidden = !embed;
  document.querySelector('#player-area').hidden = true;
  document.querySelector('#player-frame').replaceChildren();

  link.classList.toggle('disabled', !href);

  link.textContent = href
    ? (embed ? '↗ Открыть на сайте' : '▶ Смотреть ↗')
    : 'Ссылка скоро появится';

  document.querySelector('#detail-note').textContent = embed
    ? 'Нажми «Смотреть здесь», чтобы открыть видеоплеер.'
    : 'Кнопка «Смотреть» откроет сайт с этим фильмом.';

  if (href) {
    link.href = href;
    link.removeAttribute('aria-disabled');
  } else {
    link.removeAttribute('href');
    link.setAttribute('aria-disabled', 'true');
  }

  refreshButtons();

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  document.querySelector('#close').focus();
}

function refreshButtons() {
  if (!activeMovie) return;

  const saved = status(activeMovie.id);

  document.querySelector('#watchlist-btn').textContent =
    saved.watchlist && !saved.watched
      ? '♥ Убрать из списка'
      : '♡ Хочу посмотреть';

  document.querySelector('#watched-btn').textContent = saved.watched
    ? '↶ Не просмотрено'
    : '✓ Уже смотрела';
}

function closeMovie() {
  document.querySelector('#player-frame').replaceChildren();
  document.querySelector('#player-area').hidden = true;

  modal.hidden = true;
  document.body.style.overflow = '';
  activeMovie = null;
}

document.querySelector('#play-btn').addEventListener('click', () => {
  if (!activeMovie) return;

  const url = safeEmbed(activeMovie.playerUrl);
  if (!url) return;

  const frame = document.createElement('iframe');

  frame.src = url;
  frame.title = 'Видеоплеер: ' + activeMovie.title;
  frame.allow = 'autoplay; fullscreen; picture-in-picture';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.loading = 'eager';

  document.querySelector('#player-frame').replaceChildren(frame);

  const area = document.querySelector('#player-area');
  area.hidden = false;
  area.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

document.querySelector('#watchlist-btn').addEventListener('click', () => {
  if (!activeMovie) return;

  const saved = status(activeMovie.id);

  state[activeProfile][activeMovie.id] = {
    ...saved,
    watchlist: !(saved.watchlist && !saved.watched),
    watched: false
  };

  save();
  render();
  openMovie(activeMovie);
});

document.querySelector('#watched-btn').addEventListener('click', () => {
  if (!activeMovie) return;

  const saved = status(activeMovie.id);

  state[activeProfile][activeMovie.id] = {
    ...saved,
    watched: !saved.watched,
    watchlist: saved.watched ? saved.watchlist : false
  };

  save();
  render();
  openMovie(activeMovie);
});

document.querySelector('#close').addEventListener('click', closeMovie);

modal.querySelector('.backdrop').addEventListener('click', closeMovie);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !modal.hidden) {
    closeMovie();
  }
});

for (const button of document.querySelectorAll('.tab')) {
  button.addEventListener('click', () => {
    tab = button.dataset.tab;
    render();
  });
}

search.addEventListener('input', render);

async function init() {
  try {
    const response = await fetch('movies.json', { cache: 'no-store' });

    if (!response.ok) {
      throw new Error('Could not load movies.json');
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error('movies.json must contain an array');
    }

    movies = data.filter(movie =>
      movie &&
      typeof movie.id === 'string' &&
      typeof movie.title === 'string'
    );

    render();
  } catch (error) {
    document.querySelector('#empty').textContent =
      'Не удалось загрузить фильмы. Открой сайт через локальный сервер или опубликованную ссылку.';

    document.querySelector('#empty').hidden = false;
    console.error(error);
  }
}

const profileScreen = document.querySelector('#profile-screen');
const switchProfile = document.querySelector('#switch-profile');

function updateProfileUI() {
  if (!activeProfile) {
    profileScreen.hidden = false;
    return;
  }

  profileScreen.hidden = true;

  const isMom = activeProfile === 'mom';

  document.querySelector('#current-profile').textContent =
    isMom ? 'Мама ♡' : 'Папа ★';

  document.querySelector('.intro').textContent = isMom
    ? 'Подобрано с любовью твоей доченькой ♡'
    : 'Подобрано с любовью твоей дочкой ♡';

  render();
}

function selectProfile(profile) {
  if (!['mom', 'dad'].includes(profile)) return;

  activeProfile = profile;
  localStorage.setItem(PROFILE_KEY, profile);

  if (!modal.hidden) {
    closeMovie();
  }

  tab = 'all';
  search.value = '';

  updateProfileUI();
}

document.querySelectorAll('[data-profile]').forEach(button => {
  button.addEventListener('click', () => {
    selectProfile(button.dataset.profile);
  });
});

switchProfile.addEventListener('click', () => {
  if (!modal.hidden) {
    closeMovie();
  }

  profileScreen.hidden = false;
});

updateProfileUI();

init();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(console.warn);
}