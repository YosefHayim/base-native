import type { AppTheme } from 'base-native/theme'
import { ThemeProvider } from 'base-native/theme-provider'
import type { ReactNode } from 'react'

interface ShownThemeProps {
  theme: AppTheme
  children: ReactNode
}

// The components inside wear the theme from the theme bar. The words and the
// menu of the page stay outside and keep the look of the docs.
export function ShownTheme({ theme, children }: ShownThemeProps) {
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>
}
