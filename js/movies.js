import { getProfile, getStatus } from './storage.js';

let movies = [];
let currentTab = 'all';
let currentType = 'all';
let onMovieOpen = () => {};

const grid = document.querySelector('#movie-grid');
const search = document.querySelector('#search');


export function safeUrl(value) {
  if (!value || typeof value !== 'string') return '';

  try {
    const url = new URL(value, window.location.href);

    return ['https:', 'http:'].includes(url.protocol)
      ? url.href
      : '';
  } catch {
    return '';
  }
}

export function movieType(movie) {
  const types = {
    Movie: 'Фильм',
    Series: 'Сериал',
    TV: 'Сериал',
    Drama: 'Дорама',
    MiniDrama: 'Мини-дорама',

    'Фильм': 'Фильм',
    'Сериал': 'Сериал',
    'Дорама': 'Дорама',
    'Мини-дорама': 'Мини-дорама'
  };

  return types[movie.type] || 'Фильм';
}

function createNode(tag, className = '', text) {
  const element = document.createElement(tag);

  element.className = className;

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

export function createPoster(movie) {
  const watched = getStatus(movie.id).watched;

  const box = createNode(
    'div',
    watched ? 'poster watched' : 'poster'
  );

  const url = safeUrl(movie.poster);

  function fallback() {
    const element = createNode('div', 'fallback');

    element.append(
      createNode('small', '', 'FAMILY CINEMA'),
      createNode('b', '', movie.title),
      createNode('small', '', String(movie.year || ''))
    );

    return element;
  }

  if (url) {
    const image = createNode('img');

    image.src = url;
    image.alt = 'Постер: ' + movie.title;
    image.loading = 'lazy';

    image.onerror = () => {
      image.remove();
      box.prepend(fallback());
    };

    box.append(image);
  } else {
    box.append(fallback());
  }

  if (watched) {
    box.append(
      createNode('span', 'watched-mark', '✓ Просмотрено')
    );
  }

  return box;
}


function getProfileMovies() {
  const profile = getProfile();

  return movies.filter(movie => {
    if (
      !Array.isArray(movie.profiles) ||
      movie.profiles.length === 0
    ) {
      return profile === 'mom';
    }

    return movie.profiles.includes(profile);
  });
}

export function renderMovies() {
  const profileMovies = getProfileMovies();

  const watchlistCount = profileMovies.filter(movie => {
    const saved = getStatus(movie.id);
    return saved.watchlist && !saved.watched;
  }).length;

  const watchedCount = profileMovies.filter(
    movie => getStatus(movie.id).watched
  ).length;

  document.querySelector('#all-count').textContent =
    profileMovies.length;

  document.querySelector('#watchlist-count').textContent =
    watchlistCount;

  document.querySelector('#watched-count').textContent =
    watchedCount;

  const labels = {
    all: 'ПОДОБРАНО ДЛЯ ТЕБЯ',
    watchlist: 'ХОЧУ ПОСМОТРЕТЬ',
    watched: 'ПРОСМОТРЕННОЕ'
  };

  document.querySelector('#section-label').textContent =
    labels[currentTab];

  document.querySelectorAll('.tab').forEach(button => {
    const active = button.dataset.tab === currentTab;

    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });

  const query = search.value.trim().toLocaleLowerCase();

  const visible = profileMovies.filter(movie => {
    const saved = getStatus(movie.id);

    const matchesTab =
      currentTab === 'all' ||
      (
        currentTab === 'watchlist' &&
        saved.watchlist &&
        !saved.watched
      ) ||
      (
        currentTab === 'watched' &&
        saved.watched
      );

    const searchable = [
      movie.title,
      movie.genre,
      movie.year,
      movieType(movie)
    ]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase();
  
const matchesType =
  currentType === 'all' ||
  movieType(movie) === currentType;

return (
  matchesTab &&
  matchesType &&
  searchable.includes(query)
);
  });

  grid.replaceChildren();

  document.querySelector('#empty').hidden =
    visible.length > 0;

  for (const movie of visible) {
    const card = createNode('article', 'movie-card');
    const button = createNode('button', 'poster-button');

    button.type = 'button';
    button.setAttribute(
      'aria-label',
      'Открыть: ' + movie.title
    );

    button.append(createPoster(movie));

    button.addEventListener('click', () => {
      onMovieOpen(movie);
    });

    card.append(
      button,
      createNode('p', 'movie-name', movie.title),
      createNode(
        'span',
        'movie-meta',
        `${movie.year || ''} · ${movieType(movie)}`
      )
    );

    grid.append(card);
  }
}



export function resetMoviesView() {
  currentTab = 'all';
  currentType = 'all';

  search.value = '';

  document.querySelectorAll('.type-filter').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.type === 'all'
    );
  });

  renderMovies();
}


export function setupMovies(openMovie) {
  onMovieOpen = openMovie;

  document.querySelectorAll('.tab').forEach(button => {
    button.addEventListener('click', () => {
      currentTab = button.dataset.tab;
      renderMovies();
    });
  });

  search.addEventListener('input', renderMovies);
document.querySelectorAll('.type-filter').forEach(button => {
  button.addEventListener('click', () => {
    currentType = button.dataset.type;

    document.querySelectorAll('.type-filter').forEach(filter => {
      filter.classList.toggle(
        'active',
        filter.dataset.type === currentType
      );
    });

    renderMovies();
  });
});

}

export async function loadMovies() {
  const response = await fetch('movies.json', {
    cache: 'no-store'
  });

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
).reverse();


  renderMovies();
}
