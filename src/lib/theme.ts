export type ThemePreference = 'dark' | 'light'

/** localStorage key for the player's theme choice. Dark is the default. */
export const THEME_STORAGE_KEY = 'atlasguess:theme'

/** Browser UI colour per theme (matches --color-bg in src/styles/tokens.css). */
export const THEME_COLORS: Record<ThemePreference, string> = {
  dark: '#161C1A',
  light: '#DCE6E1',
}

export function readStoredTheme(): ThemePreference {
  if (typeof window === 'undefined') {
    return 'dark'
  }

  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'light'
      ? 'light'
      : 'dark'
  } catch {
    return 'dark'
  }
}

export function storeTheme(theme: ThemePreference): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    return
  }
}

export function applyTheme(theme: ThemePreference): void {
  if (typeof document === 'undefined') {
    return
  }

  document.documentElement.setAttribute('data-theme', theme)
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', THEME_COLORS[theme])
}

/**
 * Runs in <head> before the first paint so a saved light theme never flashes
 * dark. Keep it dependency-free and in sync with readStoredTheme/applyTheme.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)})==='light'?'light':'dark';document.documentElement.setAttribute('data-theme',t);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?${JSON.stringify(
  THEME_COLORS.light,
)}:${JSON.stringify(THEME_COLORS.dark)});}catch(e){}})();`
