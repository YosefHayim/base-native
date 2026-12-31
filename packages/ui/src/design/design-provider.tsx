import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react'
import { Appearance, Platform } from 'react-native'
// Every component needs this file, so every component gets these types too.
import type {} from '../device/older-react-native'
import { followSpaceKey } from '../device/space-press'
import { DesignColorSheet } from './design/color-sheet'
import {
  type AppDesign,
  type ColorMode,
  type Design,
  defaultDesign,
  joinDesigns,
} from './design/design'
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

type CreateStyles<Styles> = (design: Design) => Styles

const SharedAppDesign = createContext<AppDesign>(defaultDesign)
const SharedDesign = createContext<Design>(defaultDesign.page)
const SharedColorMode = createContext<ColorMode | null>(null)
const SharedLanguage = createContext<Language>(defaultLanguage)
const SharedVibrate = createContext<Vibrate | null>(null)

// Every component reads the design, so this works with and without a provider.
followSpaceKey()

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

export function useStyles<Styles>(createStyles: CreateStyles<Styles>): Styles {
  const design = useDesign()

  return readStyles(createStyles, design)
}

const keptStyles = new WeakMap<Design, Map<unknown, unknown>>()

// The styles are kept, so a hundred buttons share one set and only a new design
// makes a new one.
function readStyles<Styles>(
  createStyles: CreateStyles<Styles>,
  design: Design,
): Styles {
  let stylesOfDesign = keptStyles.get(design)

  if (stylesOfDesign == null) {
    stylesOfDesign = new Map()
    keptStyles.set(design, stylesOfDesign)
  }

  if (stylesOfDesign.has(createStyles) == false) {
    stylesOfDesign.set(createStyles, createStyles(design))
  }

  // The map holds, for each function, exactly what that function returned.
  return stylesOfDesign.get(createStyles) as Styles
}

const preparedStyles = new Set<CreateStyles<unknown>>()
const preparedDesigns = new Set<Design>([defaultDesign.page])

// A page that is built ahead of time collects its styles before anything is
// drawn. So each control hands them over when its file is loaded.
export function prepareStyles(createStyles: CreateStyles<unknown>) {
  if (Platform.OS != 'web') {
    return
  }

  preparedStyles.add(createStyles)

  for (const design of preparedDesigns) {
    readStyles(createStyles, design)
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

    for (const createStyles of preparedStyles) {
      readStyles(createStyles, shownDesign)
    }
  }
}
