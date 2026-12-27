import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react'
import { Appearance, Platform } from 'react-native'

import { defaultLanguage, joinLanguages, type Language } from './language'
import {
  type AppTheme,
  type ColorMode,
  defaultTheme,
  joinThemes,
  type Theme,
} from './theme'
import { ThemeColorSheet } from './theme-color-sheet'
import { type Feeling, type Vibrate, vibrateWithPauses } from './vibration'

interface ThemeProviderProps {
  children: ReactNode
  theme?: AppTheme
  colorMode?: ColorMode
  language?: Language
  // Called when a control should be felt. Without it nothing vibrates.
  vibrate?: Vibrate
}

type DescribeLooks<Looks> = (theme: Theme) => Looks

const sharedAppTheme = createContext<AppTheme>(defaultTheme)
const sharedTheme = createContext<Theme>(defaultTheme.page)
const sharedColorMode = createContext<ColorMode | null>(null)
const sharedLanguage = createContext<Language>(defaultLanguage)
const sharedVibrate = createContext<Vibrate | null>(null)

// How the app looks and moves, what it says and what it feels like. A provider
// inside another one takes over everything it doesn't say itself.
export function ThemeProvider({
  children,
  theme: ownTheme,
  colorMode: ownColorMode,
  language: ownLanguage,
  vibrate: ownVibrate,
}: ThemeProviderProps) {
  const outerVibrate = useContext(sharedVibrate)
  const appTheme = useJoinedTheme(ownTheme)
  const colorMode = useJoinedColorMode(ownColorMode)
  const language = useJoinedLanguage(ownLanguage)

  const isOutermost = useContext(sharedColorMode) == null
  const hasOwnLook = isOutermost || ownTheme != null || ownColorMode != null
  const outerShownTheme = useTheme()
  const isDeviceDark = useIsDeviceDark()
  const isDark = colorMode == 'dark' || (colorMode == 'system' && isDeviceDark)
  let shownTheme = outerShownTheme

  if (hasOwnLook) {
    shownTheme = pickShownTheme({ isDark, isOutermost, theme: appTheme })
  }

  return (
    <sharedAppTheme.Provider value={appTheme}>
      <sharedColorMode.Provider value={colorMode}>
        <sharedTheme.Provider value={shownTheme}>
          <sharedLanguage.Provider value={language}>
            <sharedVibrate.Provider value={ownVibrate ?? outerVibrate}>
              {isOutermost && (
                <ThemeColorSheet colorMode={colorMode} theme={appTheme} />
              )}
              {children}
            </sharedVibrate.Provider>
          </sharedLanguage.Provider>
        </sharedTheme.Provider>
      </sharedColorMode.Provider>
    </sharedAppTheme.Provider>
  )
}

// The words of the controls, and how dates and numbers are written.
export function useLanguage(): Language {
  return useContext(sharedLanguage)
}

// Lets the person feel what happened, if the app connected a vibration.
export function useVibration(): Vibrate {
  const vibrate = useContext(sharedVibrate)

  return useCallback(
    function vibrateOnce(feeling: Feeling) {
      vibrateWithPauses(vibrate, feeling)
    },
    [vibrate],
  )
}

function useJoinedTheme(ownTheme: AppTheme | undefined): AppTheme {
  const outerTheme = useContext(sharedAppTheme)

  if (ownTheme == null) {
    return outerTheme
  }

  return joinThemes(outerTheme, ownTheme)
}

function useJoinedLanguage(ownLanguage: Language | undefined): Language {
  const outerLanguage = useContext(sharedLanguage)

  return useMemo(
    function pickLanguage() {
      if (ownLanguage == null) {
        return outerLanguage
      }

      return joinLanguages(outerLanguage, ownLanguage)
    },
    [outerLanguage, ownLanguage],
  )
}

// Both looks of the theme, for a control that shows the one that comes next.
export function useAppTheme(): AppTheme {
  return useContext(sharedAppTheme)
}

function useJoinedColorMode(ownColorMode: ColorMode | undefined): ColorMode {
  const outerColorMode = useContext(sharedColorMode)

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

// The same for the app's own theme: call it once, right after createTheme. For a
// theme inside another one, hand over joinThemes(outerTheme, innerTheme).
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
