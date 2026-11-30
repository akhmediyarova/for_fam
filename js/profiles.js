import {
  getProfile,
  setProfile
} from './storage.js';

import { resetMoviesView } from './movies.js';
import { closeMovie } from './details.js';

const profileScreen = document.querySelector('#profile-screen');
const switchButton = document.querySelector('#switch-profile');


export function updateProfileUI() {
  const profile = getProfile();

  if (!profile) {
    profileScreen.hidden = false;
    return;
  }

  profileScreen.hidden = true;

  const isMom = profile === 'mom';

  document.querySelector('#current-profile').textContent =
    isMom ? 'Мама ♡' : 'Папа ★';

  document.querySelector('.intro').textContent =
    isMom
      ? 'Подобрано с любовью твоей доченькой ♡'
      : 'Подобрано с любовью твоей дочкой ♡';

  resetMoviesView();
}

function selectProfile(profile) {
  if (!['mom', 'dad'].includes(profile)) return;

  closeMovie();
  setProfile(profile);

  updateProfileUI();
}


export function setupProfiles() {
  document.querySelectorAll('[data-profile]').forEach(button => {
    button.addEventListener('click', () => {
      selectProfile(button.dataset.profile);
    });
  });

  switchButton.addEventListener('click', () => {
    closeMovie();
    profileScreen.hidden = false;
  });

  updateProfileUI();
}
