import {
  setupMovies,
  loadMovies,
  renderMovies
} from './movies.js';

import {
  setupDetails,
  openMovie
} from './details.js';

import {
  setupProfiles
} from './profiles.js';

async function init() {
  setupMovies(openMovie);

  setupDetails(renderMovies);

  setupProfiles();

  try {
    await loadMovies();
  } catch (error) {
    console.error('Movie loading failed:', error);

    const empty = document.querySelector('#empty');

    empty.textContent =
      'Не удалось загрузить фильмы. Попробуй обновить страницу.';

    empty.hidden = false;
  }
}

init();


if (
  'serviceWorker' in navigator &&
  location.protocol === 'https:'
) {
  navigator.serviceWorker
    .register('sw.js')
    .catch(console.warn);
}
