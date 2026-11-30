const STORAGE_KEY = 'family-cinema-status-v2';
const PROFILE_KEY = 'family-cinema-profile';
const OLD_KEY = 'moms-cinema-status-v1';

let activeProfile = localStorage.getItem(PROFILE_KEY);

if (!['mom', 'dad'].includes(activeProfile)) {
  activeProfile = null;
}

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
   
    const old = JSON.parse(localStorage.getItem(OLD_KEY));

    if (old && typeof old === 'object') {
      state.mom = old;
    }
  }
} catch (error) {
  console.error('Storage error:', error);
}


export function getProfile() {
  return activeProfile;
}

export function setProfile(profile) {
  if (!['mom', 'dad'].includes(profile)) return;

  activeProfile = profile;
  localStorage.setItem(PROFILE_KEY, profile);
}


export function getStatus(id) {
  return state[activeProfile]?.[id] || {
    watchlist: false,
    watched: false
  };
}

export function updateStatus(id, changes) {
  if (!activeProfile) return;

  const previous = getStatus(id);

  state[activeProfile][id] = {
    ...previous,
    ...changes
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Save failed:', error);
    alert('Не удалось сохранить изменения.');
  }
}
