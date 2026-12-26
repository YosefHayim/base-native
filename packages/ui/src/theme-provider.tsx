import {
  createContext,
  type ReactNode,
  useContext,
  useSyncExternalStore,
} from 'react'
import { Appearance, Platform } from 'react-native'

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

const sharedAppTheme = createContext<AppTheme>(defaultTheme)
const sharedTheme = createContext<Theme>(defaultTheme.page)
const sharedColorMode = createContext<ColorMode | null>(null)

export function ThemeProvider({
  children,
  theme = defaultTheme,
  colorMode,
}: ThemeProviderProps) {
  const outerColorMode = useContext(sharedColorMode)
  const isOutermost = outerColorMode == null
  const shownColorMode = pickColorMode(colorMode, outerColorMode)
  const isDeviceDark = useIsDeviceDark()
  const isDark =
    shownColorMode == 'dark' || (shownColorMode == 'system' && isDeviceDark)
  const shownTheme = pickShownTheme({ isDark, isOutermost, theme })

  return (
    <sharedAppTheme.Provider value={theme}>
      <sharedColorMode.Provider value={shownColorMode}>
        <sharedTheme.Provider value={shownTheme}>
          {isOutermost && (
            <ThemeColorSheet colorMode={shownColorMode} theme={theme} />
          )}
          {children}
        </sharedTheme.Provider>
      </sharedColorMode.Provider>
    </sharedAppTheme.Provider>
  )
}

// Both looks of the theme, for a control that shows the one that comes next.
export function useAppTheme(): AppTheme {
  return useContext(sharedAppTheme)
}

function pickColorMode(
  ownColorMode: ColorMode | undefined,
  outerColorMode: ColorMode | null,
): ColorMode {
  if (ownColorMode != null) {
    return ownColorMode
  }

  if (outerColorMode != null) {
    return outerColorMode
  }

  return 'system'
}

interface ThemeChoice {
  isDark: boolean
  isOutermost: boolean
  theme: AppTheme
}

// A web page has one style sheet, and it belongs to the outermost theme. A
// theme inside another one brings its own colors.
function pickShownTheme({ isDark, isOutermost, theme }: ThemeChoice): Theme {
  if (isOutermost && Platform.OS == 'web') {
    return theme.page
  }

  if (isDark) {
    return theme.dark
  }

  return theme.light
}

function useIsDeviceDark(): boolean {
  return useSyncExternalStore(followDevice, readIsDeviceDark, isServerDark)
}

function followDevice(updateScreen: () => void) {
  const subscription = Appearance.addChangeListener(updateScreen)

  return function stopFollowing() {
    subscription.remove()
  }
}

function readIsDeviceDark(): boolean {
  return Appearance.getColorScheme() == 'dark'
}

// The server cannot know the device, and the first screen must match its page.
function isServerDark(): boolean {
  return false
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
const preparedThemes = new Set<Theme>([defaultTheme.page])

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

  for (const shownTheme of [theme.page, theme.light, theme.dark]) {
    preparedThemes.add(shownTheme)

    for (const describeLooks of preparedLooks) {
      readLooks(describeLooks, shownTheme)
    }
  }
}
