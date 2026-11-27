import { useCallback, useState } from 'react';

// Modo día / noche. La noche (Gruvbox oscuro) es el tema de siempre y el
// predeterminado; el día se activa con data-theme="light" en <html> y se
// recuerda en este navegador. index.html lee la misma clave antes de pintar,
// para que la página no parpadee en oscuro al cargar.
export const THEME_KEY = 'taiplay-tema';
const THEME_COLOR = { dark: '#1d2021', light: '#f2e9c4' };

const current = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light') root.dataset.theme = 'light';
  else delete root.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
  try {
    if (theme === 'light') localStorage.setItem(THEME_KEY, 'light');
    else localStorage.removeItem(THEME_KEY);
  } catch {
    // Sin localStorage (modo privado estricto): el tema dura lo que la pestaña.
  }
}

export function useTheme() {
  const [theme, setTheme] = useState(current);
  const toggle = useCallback(() => {
    const next = current() === 'light' ? 'dark' : 'light';
    applyTheme(next);
    setTheme(next);
  }, []);
  return { theme, toggle };
}
