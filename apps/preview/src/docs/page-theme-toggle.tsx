import type { ComponentProps } from 'react'
import {
  type ThemeChange,
  type ThemeMode,
  ThemeToggle,
} from 'touchmade/theme-toggle'

import { storeThemeMode } from './theme-document'
import { usePageTheme } from './use-page-theme'

type ThemeToggleSettings = ComponentProps<typeof ThemeToggle>

interface PageThemeToggleProps
  extends Omit<ThemeToggleSettings, 'colorMode' | 'onColorModeChange'> {
  colorMode?: ThemeMode
  onColorModeChange?: (themeMode: ThemeMode) => void
}

// The kit's button, connected to the theme of this whole page.
export function PageThemeToggle(settings: PageThemeToggleProps) {
  const pageTheme = usePageTheme()

  function changePageTheme(themeMode: ThemeMode, change?: ThemeChange) {
    storeThemeMode(themeMode, change)
    settings.onColorModeChange?.(themeMode)
  }

  return (
    <ThemeToggle
      {...settings}
      colorMode={pageTheme}
      onColorModeChange={changePageTheme}
    />
  )
}
