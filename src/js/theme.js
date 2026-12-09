const THEME_KEY = "site-theme";

function readSavedTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    return savedTheme === "light" || savedTheme === "dark" ? savedTheme : null;
  } catch {
    return null;
  }
}

function getInitialTheme() {
  const savedTheme = readSavedTheme();
  if (savedTheme) return savedTheme;

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme, shouldSave = false) {
  document.documentElement.dataset.theme = theme;

  const toggle = document.querySelector("#theme-toggle");
  toggle?.setAttribute("aria-pressed", String(theme === "dark"));

  if (shouldSave) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // The chosen theme still applies for this page view.
    }
  }
}

export function initializeTheme() {
  const toggle = document.querySelector("#theme-toggle");
  if (!toggle) return;

  applyTheme(getInitialTheme());
  toggle.addEventListener("click", () => {
    const nextTheme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme, true);
  });
}