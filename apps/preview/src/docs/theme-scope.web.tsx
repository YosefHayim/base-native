import { createElement, type ReactNode } from 'react'
import type { ThemeMode } from 'touchmade/theme-toggle'

interface ThemeScopeProps {
  // Null follows the page.
  themeMode: ThemeMode | null
  children: ReactNode
}

export function ThemeScope({ themeMode, children }: ThemeScopeProps) {
  return createElement(
    'div',
    {
      'data-theme-scope': themeMode,
      style: { display: 'flex', flex: 1, minWidth: 0 },
    },
    children,
  )
}
