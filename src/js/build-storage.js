const STORAGE_KEY = "buildFromData";

// Ignore malformed or outdated saved data so the tracker can still open.
export function getSavedBuilds() {
  try {
    const savedBuilds = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(savedBuilds)) return [];

    return savedBuilds.filter(
      (build) =>
        build &&
        typeof build === "object" &&
        typeof build.id === "string" &&
        typeof build["build-name"] === "string",
    );
  } catch {
    return [];
  }
}

export function saveBuilds(builds) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(builds));
    return true;
  } catch {
    return false;
  }
}