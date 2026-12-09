const STORAGE_KEY = "buildFromData";

export function getSavedBuilds() {
  const savedBuilds = localStorage.getItem(STORAGE_KEY);
  return savedBuilds ? JSON.parse(savedBuilds) : [];
}

export function saveBuilds(builds) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(builds));
}