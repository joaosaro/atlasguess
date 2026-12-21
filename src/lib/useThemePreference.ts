import { useCallback, useEffect, useState } from 'react'
import { applyTheme, readStoredTheme, storeTheme } from './theme'
import type { ThemePreference } from './theme'

export function useThemePreference() {
  const [theme, setThemeState] = useState<ThemePreference>('dark')

  useEffect(() => {
    const stored = readStoredTheme()
    setThemeState(stored)
    applyTheme(stored)
  }, [])

  const setTheme = useCallback((next: ThemePreference) => {
    setThemeState(next)
    applyTheme(next)
    storeTheme(next)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [setTheme, theme])

  return { theme, setTheme, toggleTheme }
}
