import { type AppTheme, type ColorMode, createThemeStyleSheet } from './theme'

interface ThemeColorSheetProps {
  theme: AppTheme
  colorMode: ColorMode
}

export function ThemeColorSheet({ theme, colorMode }: ThemeColorSheetProps) {
  return <style>{createThemeStyleSheet(theme, colorMode)}</style>
}
