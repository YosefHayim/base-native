import { createContext, type ReactNode, useContext } from 'react'
import { Platform, useColorScheme } from 'react-native'

import {
  type AppTheme,
  type ColorMode,
  defaultTheme,
  type Theme,
} from './theme'
import { ThemeColorSheet } from './theme-color-sheet'

interface ThemeProviderProps {
  children: ReactNode
  theme?: AppTheme
  colorMode?: ColorMode
}

type DescribeLooks<Looks> = (theme: Theme) => Looks

const sharedTheme = createContext<Theme>(defaultTheme.light)

export function ThemeProvider({
  children,
  theme = defaultTheme,
  colorMode = 'system',
}: ThemeProviderProps) {
  const deviceScheme = useColorScheme()
  const isDark =
    colorMode == 'dark' || (colorMode == 'system' && deviceScheme == 'dark')
  const shownTheme = pickShownTheme(theme, isDark)

  return (
    <sharedTheme.Provider value={shownTheme}>
      <ThemeColorSheet colorMode={colorMode} theme={theme} />
      {children}
    </sharedTheme.Provider>
  )
}

function pickShownTheme(theme: AppTheme, isDark: boolean): Theme {
  if (isDark) {
    return theme.dark
  }

  return theme.light
}

export function useTheme(): Theme {
  return useContext(sharedTheme)
}

export function useLooks<Looks>(describeLooks: DescribeLooks<Looks>): Looks {
  const theme = useTheme()

  return readLooks(describeLooks, theme)
}

const keptLooks = new WeakMap<Theme, Map<unknown, unknown>>()

// The styles are kept, so a hundred buttons share one set and only a new theme
// makes a new one.
function readLooks<Looks>(
  describeLooks: DescribeLooks<Looks>,
  theme: Theme,
): Looks {
  let looksOfTheme = keptLooks.get(theme)

  if (looksOfTheme == null) {
    looksOfTheme = new Map()
    keptLooks.set(theme, looksOfTheme)
  }

  if (looksOfTheme.has(describeLooks) == false) {
    looksOfTheme.set(describeLooks, describeLooks(theme))
  }

  // The map holds, for each function, exactly what that function returned.
  return looksOfTheme.get(describeLooks) as Looks
}

const preparedLooks = new Set<DescribeLooks<unknown>>()
const preparedThemes = new Set<Theme>([defaultTheme.light])

// A page that is built ahead of time collects its styles before anything is
// drawn. So each control hands them over when its file is loaded.
export function prepareLooks(describeLooks: DescribeLooks<unknown>) {
  if (Platform.OS != 'web') {
    return
  }

  preparedLooks.add(describeLooks)

  for (const theme of preparedThemes) {
    readLooks(describeLooks, theme)
  }
}

// The same for the app's own theme: call it once, right after createTheme.
export function prepareTheme(theme: AppTheme) {
  if (Platform.OS != 'web') {
    return
  }

  preparedThemes.add(theme.light)

  for (const describeLooks of preparedLooks) {
    readLooks(describeLooks, theme.light)
  }
}
