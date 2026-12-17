import { createContext } from 'react';

export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'tokenpilot.theme.v1';

export interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

interface DocumentRootLike {
  classList: {
    toggle: (token: string, force?: boolean) => boolean | void;
  };
  style: {
    colorScheme: string;
  };
}

export function readInitialTheme(storage?: StorageLike | null): ThemeMode {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    const saved = store?.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage restriction
  }
  return 'dark';
}

export function applyThemeToDocument(
  theme: ThemeMode,
  root?: DocumentRootLike | null,
  storage?: StorageLike | null,
): void {
  const targetRoot = root ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (targetRoot) {
    targetRoot.classList.toggle('dark', theme === 'dark');
    targetRoot.style.colorScheme = theme;
  }
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    store?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage restriction
  }
}
