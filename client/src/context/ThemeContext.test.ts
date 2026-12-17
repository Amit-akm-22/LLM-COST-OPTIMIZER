import { describe, expect, it } from 'vitest';
import {
  applyThemeToDocument,
  readInitialTheme,
  THEME_STORAGE_KEY,
} from './themeUtils';

describe('ThemeContext dark/light mode helpers', () => {
  it('defaults to dark mode when no preference or invalid value is stored', () => {
    const emptyStorage = { getItem: () => null, setItem: () => {} };
    const invalidStorage = { getItem: () => 'sepia', setItem: () => {} };
    const throwingStorage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {},
    };

    expect(readInitialTheme(emptyStorage)).toBe('dark');
    expect(readInitialTheme(invalidStorage)).toBe('dark');
    expect(readInitialTheme(throwingStorage)).toBe('dark');
  });

  it('restores saved light or dark preference from storage', () => {
    const lightStorage = { getItem: () => 'light', setItem: () => {} };
    const darkStorage = { getItem: () => 'dark', setItem: () => {} };

    expect(readInitialTheme(lightStorage)).toBe('light');
    expect(readInitialTheme(darkStorage)).toBe('dark');
  });

  it('applies dark class, colorScheme, and persistence cleanly when toggling themes', () => {
    const classes = new Set<string>();
    const mockRoot = {
      classList: {
        toggle: (token: string, force?: boolean) => {
          if (force) {
            classes.add(token);
            return true;
          }
          classes.delete(token);
          return false;
        },
      },
      style: { colorScheme: '' },
    };

    const persisted = new Map<string, string>();
    const mockStorage = {
      getItem: (k: string) => persisted.get(k) ?? null,
      setItem: (k: string, v: string) => {
        persisted.set(k, v);
      },
    };

    applyThemeToDocument('dark', mockRoot, mockStorage);
    expect(classes.has('dark')).toBe(true);
    expect(mockRoot.style.colorScheme).toBe('dark');
    expect(persisted.get(THEME_STORAGE_KEY)).toBe('dark');

    applyThemeToDocument('light', mockRoot, mockStorage);
    expect(classes.has('dark')).toBe(false);
    expect(mockRoot.style.colorScheme).toBe('light');
    expect(persisted.get(THEME_STORAGE_KEY)).toBe('light');
  });
});
