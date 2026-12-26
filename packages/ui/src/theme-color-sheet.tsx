import type { AppTheme, ColorMode } from './theme'

interface ThemeColorSheetProps {
  theme: AppTheme
  colorMode: ColorMode
}

// Only the web needs a style sheet. On a phone the theme holds the colors.
export function ThemeColorSheet(_props: ThemeColorSheetProps) {
  return null
}
