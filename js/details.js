import {
  getProfile,
  getStatus,
  updateStatus
} from './storage.js';

import {
  createPoster,
  movieType,
  safeUrl
} from './movies.js';

const modal = document.querySelector('#modal');

let activeMovie = null;
let onStatusChange = () => {};


function safeEmbed(value) {
  if (!value || typeof value !== 'string') {
    return '';
  }

  try {
    const url = new URL(value.trim());

    const allowedHosts = [
      'kodikplayer.com',
      'www.youtube.com',
      'www.youtube-nocookie.com',
      'vk.com',
      'www.vk.com',
      'vk.ru',
      'www.vk.ru',
      'vkvideo.ru',
      'www.vkvideo.ru'
    ];

    if (
      url.protocol === 'https:' &&
      allowedHosts.includes(url.hostname)
    ) {
      return url.href;
    }

    console.warn('Player URL rejected:', url.hostname);
    return '';

  } catch (error) {
    console.error('Invalid player URL:', value);
    return '';
  }
}


export function openMovie(movie) {
  activeMovie = movie;

  document.querySelector('#detail-title').textContent =
    movie.title;

  document.querySelector('#detail-type').textContent =
    movieType(movie);

  document.querySelector('#detail-meta').textContent =
    [movie.year, movie.genre].filter(Boolean).join(' · ');

  document.querySelector('#detail-description').textContent =
    movie.description ||
    'Этот фильм выбран специально для тебя.';

  document.querySelector('#detail-poster').replaceChildren(
    createPoster(movie)
  );


  const link = document.querySelector('#watch-link');
  const watchUrl = safeUrl(movie.watchUrl);

  link.textContent = '↗ Открыть на сайте';
  link.hidden = !watchUrl;
  link.style.display = watchUrl ? '' : 'none';

  if (watchUrl) {
    link.href = watchUrl;
  } else {
    link.removeAttribute('href');
  }

  
  const embedUrl = safeEmbed(movie.playerUrl);
  console.log('Original URL:', movie.playerUrl);
  console.log('Validated URL:', embedUrl);
  console.log('Movie:', movie.title);
  const playButton = document.querySelector('#play-btn');

  playButton.hidden = !embedUrl;
  playButton.style.display = embedUrl ? '' : 'none';

  stopPlayer();

  document.querySelector('#detail-note').textContent =
    embedUrl
      ? 'Нажми «Смотреть здесь», чтобы открыть плеер.'
      : watchUrl
        ? 'Нажми «Открыть на сайте», чтобы посмотреть.'
        : 'Ссылка на просмотр пока не добавлена.';

  refreshButtons();

  modal.hidden = false;
  document.body.style.overflow = 'hidden';

  document.querySelector('#close').focus();
}

function refreshButtons() {
  if (!activeMovie) return;

  const saved = getStatus(activeMovie.id);

  document.querySelector('#watchlist-btn').textContent =
    saved.watchlist && !saved.watched
      ? '♥ Убрать из списка'
      : '♡ Хочу посмотреть';

  document.querySelector('#watched-btn').textContent =
    saved.watched
      ? '↶ Не просмотрено'
      : getProfile() === 'dad'
        ? '✓ Уже смотрел'
        : '✓ Уже смотрела';
}

function refreshAfterStatusChange() {
  if (!activeMovie) return;

  refreshButtons();

  document.querySelector('#detail-poster').replaceChildren(
    createPoster(activeMovie)
  );

  onStatusChange();
}


function stopPlayer() {
  document.querySelector('#player-frame').replaceChildren();
  document.querySelector('#player-area').hidden = true;
}

function playMovie() {
  if (!activeMovie) return;

  const url = safeEmbed(activeMovie.playerUrl);
  if (!url) return;

  const iframe = document.createElement('iframe');

  iframe.src = url;
  iframe.title = 'Видеоплеер: ' + activeMovie.title;

  iframe.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock';
  iframe.allowFullscreen = true;
  iframe.loading = 'eager';

  document.querySelector('#player-frame').replaceChildren(
    iframe
  );

  const area = document.querySelector('#player-area');

  area.hidden = false;

  area.scrollIntoView({
    behavior: 'smooth',
    block: 'nearest'
  });
}


export function closeMovie() {
  stopPlayer();

  modal.hidden = true;
  document.body.style.overflow = '';

  activeMovie = null;
}


export function setupDetails(renderMovies) {
  onStatusChange = renderMovies;

  document.querySelector('#watchlist-btn')
    .addEventListener('click', () => {
      if (!activeMovie) return;

      const saved = getStatus(activeMovie.id);

      updateStatus(activeMovie.id, {
        watchlist: !(saved.watchlist && !saved.watched),
        watched: false
      });

      refreshAfterStatusChange();
    });

  document.querySelector('#watched-btn')
    .addEventListener('click', () => {
      if (!activeMovie) return;

      const saved = getStatus(activeMovie.id);

      updateStatus(activeMovie.id, {
        watched: !saved.watched,
        watchlist: saved.watched ? saved.watchlist : false
      });

      refreshAfterStatusChange();
    });

  document.querySelector('#play-btn')
    .addEventListener('click', playMovie);

  document.querySelector('#close')
    .addEventListener('click', closeMovie);

  modal.querySelector('.backdrop')
    .addEventListener('click', closeMovie);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeMovie();
    }
  });
}
