'use strict';

(function () {
  const TF = (window.ToyFactory = window.ToyFactory || {});
  const SAVE_KEY = 'toy-factory-save-v1';
  const DEFAULT_THEME = 'dark';
  const THEMES = {
    'dark': { label: 'Escuro (padrão)', color: '#0E1525', scheme: 'dark' },
    'light': { label: 'Claro', color: '#F3F5F9', scheme: 'light' },
    'high-contrast': { label: 'Alto contraste', color: '#000000', scheme: 'dark' }
  };

  function isValidTheme(value) {
    return typeof value === 'string' && Object.prototype.hasOwnProperty.call(THEMES, value);
  }

  function getContrastQuery() {
    try { return window.matchMedia('(prefers-contrast: more)'); } catch (error) { return null; }
  }

  function getSystemTheme() {
    const query = getContrastQuery();
    return query && query.matches ? 'high-contrast' : DEFAULT_THEME;
  }

  function readSavedChoice() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (data && typeof data === 'object' && isValidTheme(data.theme) && data.themeAuto !== true) return data.theme;
    } catch (error) { /* storage unavailable or unreadable save */ }
    return null;
  }

  function resolveInitialTheme() {
    return readSavedChoice() || getSystemTheme();
  }

  function setMeta(name, content) {
    const meta = document.querySelector('meta[name="' + name + '"]');
    if (meta) meta.setAttribute('content', content);
  }

  function applyTheme(id) {
    const theme = THEMES[isValidTheme(id) ? id : DEFAULT_THEME];
    const root = document.documentElement;
    root.setAttribute('data-theme', isValidTheme(id) ? id : DEFAULT_THEME);
    root.style.colorScheme = theme.scheme;
    setMeta('theme-color', theme.color);
    setMeta('color-scheme', theme.scheme);
  }

  TF.theme = {
    THEMES: THEMES,
    DEFAULT_THEME: DEFAULT_THEME,
    isValidTheme: isValidTheme,
    getContrastQuery: getContrastQuery,
    getSystemTheme: getSystemTheme,
    apply: applyTheme
  };

  applyTheme(resolveInitialTheme());
})();
