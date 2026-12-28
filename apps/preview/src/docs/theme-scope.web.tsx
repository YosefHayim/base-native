import { createElement, type ReactNode } from 'react'
import type { ThemeMode } from 'touchmade/theme-toggle'

interface ThemeScopeProps {
  // Null follows the page.
  themeMode: ThemeMode | null
  id?: string
  children: ReactNode
}

export function ThemeScope({ themeMode, id, children }: ThemeScopeProps) {
  return createElement(
    'div',
    {
      'data-theme-scope': themeMode,
      id,
      style: { display: 'flex', flex: 1, minWidth: 0 },
      // A link can choose the theme before React wakes up: see EarlyChoices.
      suppressHydrationWarning: true,
    },
    children,
  )
}
