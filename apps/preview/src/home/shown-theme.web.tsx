import type { AppTheme, Theme } from 'base-native/theme'
import { ThemeProvider } from 'base-native/theme-provider'
import { createElement, type ReactNode } from 'react'

interface ShownThemeProps {
  theme: AppTheme
  children: ReactNode
}

// A theme inside another one normally carries the light or the dark colors
// themselves. A page that is built ahead of time doesn't know which the reader
// chose, so here both sides keep the names that the style sheet below fills in.
export function ShownTheme({ theme, children }: ShownThemeProps) {
  const namedTheme = { light: theme.page, dark: theme.page, page: theme.page }

  return (
    <ThemeProvider>
      <ThemeProvider theme={namedTheme}>
        <style>{writeShownColors(theme)}</style>
        {createElement(
          'div',
          { 'data-shown-theme': '', style: looks },
          children,
        )}
      </ThemeProvider>
    </ThemeProvider>
  )
}

function writeShownColors(theme: AppTheme): string {
  const lightColors = writeColors(theme.light)
  const darkColors = writeColors(theme.dark)

  return `[data-shown-theme]{${lightColors}}[data-theme=dark] [data-shown-theme]{${darkColors}}`
}

function writeColors(theme: Theme): string {
  const colors = Object.entries(theme).filter(function isColor([, setting]) {
    return typeof setting == 'string'
  })

  const lines = colors.map(function writeColor([colorName, color]) {
    return `--bn-${colorName}:${color}`
  })

  return lines.join(';')
}

const looks = { display: 'contents' }
