import type { ThemeMode } from 'base-native/theme-toggle'
import type { ReactNode } from 'react'

interface ThemeScopeProps {
  themeMode: ThemeMode
  children: ReactNode
}

// The native theme is fixed when the app starts, so only the web can show two.
export function ThemeScope({ children }: ThemeScopeProps) {
  return children
}
