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

const SharedAppDesign = createContext<AppDesign>(defaultDesign)
const SharedDesign = createContext<Design>(defaultDesign.page)
const SharedColorMode = createContext<ColorMode | null>(null)
const SharedLanguage = createContext<Language>(defaultLanguage)
const SharedVibrate = createContext<Vibrate | null>(null)

// How the app looks and moves, what it says and what it feels like. A provider
// inside another one takes over everything it doesn't say itself.
export function DesignProvider({
  children,
  design: passedDesign,
  colorMode: passedColorMode,
  language: passedLanguage,
  vibrate: passedVibrate,
}: DesignProviderProps) {
  const outerVibrate = useContext(SharedVibrate)
  const appDesign = useJoinedDesign(passedDesign)
  const colorMode = useJoinedColorMode(passedColorMode)
  const language = useJoinedLanguage(passedLanguage)

  const isOutermost = useContext(SharedColorMode) == null
  const hasOwnLook =
    isOutermost || passedDesign != null || passedColorMode != null
  const outerShownDesign = useDesign()
  const isDeviceDark = useIsDeviceDark()
  const isDark = colorMode == 'dark' || (colorMode == 'system' && isDeviceDark)
  let shownDesign = outerShownDesign

  if (hasOwnLook) {
    shownDesign = pickShownDesign({ isDark, isOutermost, design: appDesign })
  }

  return (
    <SharedAppDesign value={appDesign}>
      <SharedColorMode value={colorMode}>
        <SharedDesign value={shownDesign}>
          <SharedLanguage value={language}>
            <SharedVibrate value={passedVibrate ?? outerVibrate}>
              {isOutermost && (
                <DesignColorSheet colorMode={colorMode} design={appDesign} />
              )}
              {children}
            </SharedVibrate>
          </SharedLanguage>
        </SharedDesign>
      </SharedColorMode>
    </SharedAppDesign>
  )
}

// The words of the controls, and how dates and numbers are written.
export function useLanguage(): Language {
  return useContext(SharedLanguage)
}

// Lets the person feel what happened, if the app connected a vibration.
export function useVibration(): Vibrate {
  const vibrate = useContext(SharedVibrate)

  return useCallback(
    function vibrateOnce(feeling: Feeling) {
      vibrateWithPauses(vibrate, feeling)
    },
    [vibrate],
  )
}

function useJoinedDesign(passedDesign: AppDesign | undefined): AppDesign {
  const outerDesign = useContext(SharedAppDesign)

  if (passedDesign == null) {
    return outerDesign
  }

  return joinDesigns(outerDesign, passedDesign)
}

function useJoinedLanguage(passedLanguage: Language | undefined): Language {
  const outerLanguage = useContext(SharedLanguage)

  return useMemo(
    function pickLanguage() {
      if (passedLanguage == null) {
        return outerLanguage
      }

      return joinLanguages(outerLanguage, passedLanguage)
    },
    [outerLanguage, passedLanguage],
  )
}

// Both looks of the design, for a control that shows the one that comes next.
export function useAppDesign(): AppDesign {
  return useContext(SharedAppDesign)
}

function useJoinedColorMode(passedColorMode: ColorMode | undefined): ColorMode {
  const outerColorMode = useContext(SharedColorMode)

  if (passedColorMode != null) {
    return passedColorMode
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
  return useContext(SharedDesign)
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
