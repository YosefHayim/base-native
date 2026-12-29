import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react'
import { Appearance, Platform } from 'react-native'
import {
  type AppDesign,
  type ColorMode,
  type Design,
  defaultDesign,
  joinDesigns,
} from './design'
import { DesignColorSheet } from './design-color-sheet'
import { defaultLanguage, joinLanguages, type Language } from './language'
import { type Feeling, type Vibrate, vibrateWithPauses } from './vibration'

interface DesignProviderProps {
  children: ReactNode
  design?: AppDesign
  colorMode?: ColorMode
  language?: Language
  // Called when a control should be felt. Without it nothing vibrates.
  vibrate?: Vibrate
}

type DescribeLooks<Looks> = (design: Design) => Looks

const sharedAppDesign = createContext<AppDesign>(defaultDesign)
const sharedDesign = createContext<Design>(defaultDesign.page)
const sharedColorMode = createContext<ColorMode | null>(null)
const sharedLanguage = createContext<Language>(defaultLanguage)
const sharedVibrate = createContext<Vibrate | null>(null)

// How the app looks and moves, what it says and what it feels like. A provider
// inside another one takes over everything it doesn't say itself.
export function DesignProvider({
  children,
  design: ownDesign,
  colorMode: ownColorMode,
  language: ownLanguage,
  vibrate: ownVibrate,
}: DesignProviderProps) {
  const outerVibrate = useContext(sharedVibrate)
  const appDesign = useJoinedDesign(ownDesign)
  const colorMode = useJoinedColorMode(ownColorMode)
  const language = useJoinedLanguage(ownLanguage)

  const isOutermost = useContext(sharedColorMode) == null
  const hasOwnLook = isOutermost || ownDesign != null || ownColorMode != null
  const outerShownDesign = useDesign()
  const isDeviceDark = useIsDeviceDark()
  const isDark = colorMode == 'dark' || (colorMode == 'system' && isDeviceDark)
  let shownDesign = outerShownDesign

  if (hasOwnLook) {
    shownDesign = pickShownDesign({ isDark, isOutermost, design: appDesign })
  }

  return (
    <sharedAppDesign.Provider value={appDesign}>
      <sharedColorMode.Provider value={colorMode}>
        <sharedDesign.Provider value={shownDesign}>
          <sharedLanguage.Provider value={language}>
            <sharedVibrate.Provider value={ownVibrate ?? outerVibrate}>
              {isOutermost && (
                <DesignColorSheet colorMode={colorMode} design={appDesign} />
              )}
              {children}
            </sharedVibrate.Provider>
          </sharedLanguage.Provider>
        </sharedDesign.Provider>
      </sharedColorMode.Provider>
    </sharedAppDesign.Provider>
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

function useJoinedDesign(ownDesign: AppDesign | undefined): AppDesign {
  const outerDesign = useContext(sharedAppDesign)

  if (ownDesign == null) {
    return outerDesign
  }

  return joinDesigns(outerDesign, ownDesign)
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

// Both looks of the design, for a control that shows the one that comes next.
export function useAppDesign(): AppDesign {
  return useContext(sharedAppDesign)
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

interface DesignChoice {
  isDark: boolean
  isOutermost: boolean
  design: AppDesign
}

// A web page has one style sheet, and it belongs to the outermost design. A
// design inside another one brings its own colors.
function pickShownDesign({
  isDark,
  isOutermost,
  design,
}: DesignChoice): Design {
  if (isOutermost && Platform.OS == 'web') {
    return design.page
  }

  if (isDark) {
    return design.dark
  }

  return design.light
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

export function useDesign(): Design {
  return useContext(sharedDesign)
}

export function useLooks<Looks>(describeLooks: DescribeLooks<Looks>): Looks {
  const design = useDesign()

  return readLooks(describeLooks, design)
}

const keptLooks = new WeakMap<Design, Map<unknown, unknown>>()

// The styles are kept, so a hundred buttons share one set and only a new design
// makes a new one.
function readLooks<Looks>(
  describeLooks: DescribeLooks<Looks>,
  design: Design,
): Looks {
  let looksOfDesign = keptLooks.get(design)

  if (looksOfDesign == null) {
    looksOfDesign = new Map()
    keptLooks.set(design, looksOfDesign)
  }

  if (looksOfDesign.has(describeLooks) == false) {
    looksOfDesign.set(describeLooks, describeLooks(design))
  }

  // The map holds, for each function, exactly what that function returned.
  return looksOfDesign.get(describeLooks) as Looks
}

const preparedLooks = new Set<DescribeLooks<unknown>>()
const preparedDesigns = new Set<Design>([defaultDesign.page])

// A page that is built ahead of time collects its styles before anything is
// drawn. So each control hands them over when its file is loaded.
export function prepareLooks(describeLooks: DescribeLooks<unknown>) {
  if (Platform.OS != 'web') {
    return
  }

  preparedLooks.add(describeLooks)

  for (const design of preparedDesigns) {
    readLooks(describeLooks, design)
  }
}

// The same for the app's own design: call it once, right after createDesign. For a
// design inside another one, hand over joinDesigns(outerDesign, innerDesign).
export function prepareDesign(design: AppDesign) {
  if (Platform.OS != 'web') {
    return
  }

  for (const shownDesign of [design.page, design.light, design.dark]) {
    preparedDesigns.add(shownDesign)

    for (const describeLooks of preparedLooks) {
      readLooks(describeLooks, shownDesign)
    }
  }
}
