/**
 * Dark / Light theme toggle persisted in localStorage.
 * Defaults to Dark Navy + Teal ("dark").
 */

const STORAGE_KEY = "portfolio-theme";

function resolveInitialTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted environments.
  }
  return "dark";
}

function applyTheme(theme, root = document) {
  const next = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);

  const button = root.getElementById("theme-toggle");
  const icon = root.getElementById("theme-toggle-icon");

  if (icon) {
    icon.className = next === "light" ? "bi bi-moon-stars-fill" : "bi bi-sun-fill";
  }
  if (button) {
    const label = next === "light" ? "Switch to dark theme" : "Switch to light theme";
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
  }
}

export function initThemeToggle(root = document) {
  applyTheme(resolveInitialTheme(), root);

  const button = root.getElementById("theme-toggle");
  if (!button || button.dataset.themeBound === "true") {
    return;
  }

  button.dataset.themeBound = "true";
  button.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "light" ? "dark" : "light";
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors.
    }
    applyTheme(next, root);
  });
}
