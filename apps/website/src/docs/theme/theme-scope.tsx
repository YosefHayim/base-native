import type { ReactNode } from 'react'
import type { ThemeMode } from 'touchmade/theme-toggle'

interface ThemeScopeProps {
  // Null follows the page.
  themeMode: ThemeMode | null
  id?: string
  children: ReactNode
}

// The native theme is fixed when the app starts, so only the web can show two.
export function ThemeScope({ children }: ThemeScopeProps) {
  return children
}
