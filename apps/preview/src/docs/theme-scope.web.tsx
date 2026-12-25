import type { ThemeMode } from 'base-native/theme-toggle'
import { createElement, type ReactNode } from 'react'

interface ThemeScopeProps {
  themeMode: ThemeMode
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
