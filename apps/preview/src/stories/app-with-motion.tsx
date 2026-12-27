import { createTheme, type SelectionMotion } from 'base-native/theme'
import { ThemeProvider } from 'base-native/theme-provider'
import type { ReactNode } from 'react'

interface AppWithMotionProps {
  children: ReactNode
  selection: SelectionMotion
}

const themes = {
  liquid: createTheme({ motion: { selection: 'liquid' } }),
  classic: createTheme({ motion: { selection: 'classic' } }),
}

export function AppWithMotion({ children, selection }: AppWithMotionProps) {
  return <ThemeProvider theme={themes[selection]}>{children}</ThemeProvider>
}
