import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type GestureResponderHandlers,
  type LayoutChangeEvent,
  PanResponder,
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import type { SomeWords } from '../design/language'
import { useVibration } from '../design/touchmade'
import { keepBetween } from '../device/keep-between'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useFadeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'

export interface IndexBarGroup {
  letter: string
  names: readonly string[]
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    indexBar: IndexBarWords
  }
}

interface IndexBarWords {
  letters: string
}

const englishWords = {
  // Only heard, with a screen reader.
  letters: 'Letters',
}

export interface IndexBarProps {
  groups: readonly IndexBarGroup[]
  layout?: 'list' | 'rail'
  letters?: readonly string[]
  label?: string
  value?: string
  defaultValue?: string
  onValueChange?: (letter: string) => void
  words?: SomeWords<IndexBarWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface IndexBarSession {
  letters: readonly string[]
  railHeight: number
  markLetter: (letter: string) => void
}

const LIST_SHIFT_FADE = 0.55
const LIST_SHIFT_MILLISECONDS = 160

// The chosen letter, the order of the groups, and the drag along the rail.
export function useIndexBar({
  groups,
  label,
  value,
  defaultValue,
  onValueChange,
  words: passedWords,
}: IndexBarProps) {
  const words = useWords('indexBar', englishWords, {
    ...passedWords,
    letters: label ?? passedWords?.letters,
  })
  const vibrate = useVibration()
  const session = useRef<IndexBarSession | null>(null)
  const railHeightRef = useRef(0)
  const seenLetter = useRef<string | null>(null)

  function readStartingLetter(): string | null {
    if (defaultValue != null) {
      return defaultValue
    }

    return readFirstLetter(groups)
  }

  const fadeScale = useFadeScale()
  const [currentLetter, changeLetter] = useOwnValue(
    value,
    readStartingLetter,
    onValueChange,
  )
  const listOpacity = useAnimatedValue(1)
  const [railPan, setRailPan] = useState<ReturnType<
    typeof PanResponder.create
  > | null>(null)

  useLayoutEffect(function connectRailPan() {
    function canClaimRailTouch() {
      return true
    }

    function canReleaseRail() {
      return false
    }

    function markLetterFromEvent(event: GestureResponderEvent) {
      const railSession = session.current

      if (railSession == null) {
        return
      }

      const down = event.nativeEvent.locationY
      const letter = readLetterAtDown(
        railSession.letters,
        down,
        railSession.railHeight,
      )

      if (letter == null) {
        return
      }

      railSession.markLetter(letter)
    }

    function markLetterAtGrant(event: GestureResponderEvent) {
      markLetterFromEvent(event)

      return true
    }

    setRailPan(
      PanResponder.create({
        onMoveShouldSetPanResponder: canClaimRailTouch,
        onMoveShouldSetPanResponderCapture: canClaimRailTouch,
        onPanResponderGrant: markLetterAtGrant,
        onPanResponderMove: markLetterFromEvent,
        onPanResponderTerminationRequest: canReleaseRail,
        onStartShouldSetPanResponder: canClaimRailTouch,
        onStartShouldSetPanResponderCapture: canClaimRailTouch,
      }),
    )
  }, [])

  const letters = groups.map(function readLetter(group) {
    return group.letter
  })
  const shownLetter = currentLetter ?? readFirstLetter(groups)
  const orderedGroups = readOrderedGroups(groups, shownLetter)

  function markLetter(letter: string) {
    if (letter != shownLetter) {
      vibrate('tick')
    }

    changeLetter(letter)
  }

  useLayoutEffect(function rememberRailSession() {
    session.current = {
      letters,
      railHeight: railHeightRef.current,
      markLetter,
    }
  })

  useEffect(
    function fadeOrderedGroups() {
      const priorLetter = seenLetter.current

      seenLetter.current = shownLetter

      const isFirstPaint = priorLetter == null

      if (isFirstPaint) {
        return
      }

      if (priorLetter == shownLetter) {
        return
      }

      listOpacity.setValue(LIST_SHIFT_FADE)

      const fade = Animated.timing(listOpacity, {
        toValue: 1,
        duration: LIST_SHIFT_MILLISECONDS * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      fade.start()

      return function stopListFade() {
        fade.stop()
      }
    },
    [fadeScale, listOpacity, shownLetter],
  )

  function handleRailLayout(event: LayoutChangeEvent) {
    const nextHeight = event.nativeEvent.layout.height

    railHeightRef.current = nextHeight

    const railSession = session.current

    if (railSession == null) {
      return
    }

    railSession.railHeight = nextHeight
  }

  return {
    words,
    letters,
    shownLetter,
    orderedGroups,
    markLetter,
    listOpacity,
    railHandlers: readRailHandlers(railPan),
    handleRailLayout,
  }
}

interface IndexRailAreaProps {
  children: ReactNode
  handlers: GestureResponderHandlers
  onRailLayout: (event: LayoutChangeEvent) => void
  style: StyleProp<ViewStyle>
}

// A finger can be dragged down this area, across the letters.
export function IndexRailArea({
  children,
  handlers,
  onRailLayout,
  style,
}: IndexRailAreaProps) {
  return (
    <View
      onLayout={onRailLayout}
      onMoveShouldSetResponder={handlers.onMoveShouldSetResponder}
      onMoveShouldSetResponderCapture={handlers.onMoveShouldSetResponderCapture}
      onResponderEnd={handlers.onResponderEnd}
      onResponderGrant={handlers.onResponderGrant}
      onResponderMove={handlers.onResponderMove}
      onResponderReject={handlers.onResponderReject}
      onResponderRelease={handlers.onResponderRelease}
      onResponderStart={handlers.onResponderStart}
      onResponderTerminate={handlers.onResponderTerminate}
      onResponderTerminationRequest={handlers.onResponderTerminationRequest}
      onStartShouldSetResponder={handlers.onStartShouldSetResponder}
      onStartShouldSetResponderCapture={
        handlers.onStartShouldSetResponderCapture
      }
      style={style}
    >
      {children}
    </View>
  )
}

interface IndexLetterButtonProps {
  children: ReactNode
  letter: string
  isMarked: boolean
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  onPressLetter: (letter: string) => void
}

export function IndexLetterButton({
  children,
  letter,
  isMarked,
  style,
  pressedStyle,
  onPressLetter,
}: IndexLetterButtonProps) {
  return (
    <Pressable
      accessibilityLabel={letter}
      accessibilityRole="button"
      aria-selected={isMarked}
      onPress={function pickLetter() {
        onPressLetter(letter)
      }}
      // Touches land on the rail so a drag can cross letters.
      pointerEvents="none"
      style={function pickHitLook({ pressed }) {
        return [style, pressed && pressedStyle]
      }}
    >
      {children}
    </Pressable>
  )
}

// The chosen group leads. Groups that followed it stay next, then earlier ones.
export function placeLetterGroupFirst(
  groups: readonly IndexBarGroup[],
  letter: string,
): readonly IndexBarGroup[] {
  const chosenPlace = groups.findIndex(function hasChosenLetter(group) {
    return group.letter == letter
  })

  if (chosenPlace < 0) {
    return groups
  }

  if (chosenPlace == 0) {
    return groups
  }

  const fromChosen = groups.slice(chosenPlace)
  const beforeChosen = groups.slice(0, chosenPlace)

  return fromChosen.concat(beforeChosen)
}

function readFirstLetter(groups: readonly IndexBarGroup[]): string | null {
  const firstGroup = groups[0]

  if (firstGroup == null) {
    return null
  }

  return firstGroup.letter
}

function readOrderedGroups(
  groups: readonly IndexBarGroup[],
  letter: string | null,
): readonly IndexBarGroup[] {
  if (letter == null) {
    return groups
  }

  return placeLetterGroupFirst(groups, letter)
}

function readLetterAtDown(
  letters: readonly string[],
  down: number,
  railHeight: number,
): string | null {
  if (letters.length == 0) {
    return null
  }

  if (railHeight <= 0) {
    return null
  }

  const slot = railHeight / letters.length
  const unclampedPlace = Math.floor(down / slot)
  const lastPlace = letters.length - 1
  const place = keepBetween(unclampedPlace, 0, lastPlace)
  const letter = letters[place]

  if (letter == null) {
    return null
  }

  return letter
}

function readRailHandlers(
  pan: ReturnType<typeof PanResponder.create> | null,
): GestureResponderHandlers {
  if (pan == null) {
    return {}
  }

  return pan.panHandlers
}
