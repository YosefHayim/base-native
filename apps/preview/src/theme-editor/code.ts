import { defaultSettings, type ThemeSettings } from './settings'

export function writeThemeCode(settings: ThemeSettings) {
  const themeLines = listThemeLines(settings)
  const themeWords: string[] = []

  if (themeLines.length > 0) {
    themeWords.push('theme={theme}')
  }

  if (settings.colorMode != defaultSettings.colorMode) {
    themeWords.push(`colorMode="${settings.colorMode}"`)
  }

  const providerTag = ['ThemeProvider', ...themeWords].join(' ')

  const appLines = [
    'export function App() {',
    '  return (',
    `    <${providerTag}>`,
    '      <Home />',
    '    </ThemeProvider>',
    '  )',
    '}',
  ]

  if (themeLines.length == 0) {
    return [PROVIDER_IMPORT, '', ...appLines].join('\n')
  }

  return [
    THEME_IMPORT,
    PROVIDER_IMPORT,
    '',
    'const theme = createTheme({',
    ...themeLines,
    '})',
    '',
    ...appLines,
  ].join('\n')
}

function listThemeLines({ brand, corners, density }: ThemeSettings) {
  const lines: string[] = []

  if (brand != null) {
    lines.push(`  brand: '${brand}',`)
  }

  if (corners != defaultSettings.corners) {
    lines.push(`  corners: '${corners}',`)
  }

  if (density != defaultSettings.density) {
    lines.push(`  density: '${density}',`)
  }

  return lines
}

const THEME_IMPORT = "import { createTheme } from 'base-native/theme'"
const PROVIDER_IMPORT =
  "import { ThemeProvider } from 'base-native/theme-provider'"
