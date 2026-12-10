const THEME_KEY = "site-color-theme";
const buttons = document.querySelectorAll("[data-set-theme]");

function applyTheme(themeName) {
  document.documentElement.setAttribute("data-theme", themeName);
  localStorage.setItem(THEME_KEY, themeName);

  buttons.forEach((btn) => {
    const isActive = btn.dataset.setTheme === themeName;
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

buttons.forEach((btn) => {
  btn.addEventListener("click", () => applyTheme(btn.dataset.setTheme));
});

// Load saved theme on startup (defaults to "midnight")
const savedTheme = localStorage.getItem(THEME_KEY) || "midnight";
applyTheme(savedTheme);
