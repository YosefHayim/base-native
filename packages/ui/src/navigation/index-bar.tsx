import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type GestureResponderHandlers,
  type LayoutChangeEvent,
  PanResponder,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { keepBetween } from '../device/keep-between'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useFadeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { IndexBarRail } from './index-bar-rail'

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

type IndexBarLayout = 'list' | 'rail'

interface IndexBarProps {
  groups: readonly IndexBarGroup[]
  layout?: IndexBarLayout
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

interface IndexGroupBlockProps {
  group: IndexBarGroup
  isLast: boolean
  isMarked: boolean
}

interface IndexRailProps {
  letters: readonly string[]
  shownLetter: string | null
  handlers: GestureResponderHandlers
  onPressLetter: (letter: string) => void
  onRailLayout: (event: LayoutChangeEvent) => void
}

interface IndexRailLetterProps {
  letter: string
  isMarked: boolean
  onPressLetter: (letter: string) => void
}

interface LetterFaceProps {
  pressed: boolean
}

const LIST_SHIFT_FADE = 0.55
const LIST_SHIFT_MILLISECONDS = 160

export function IndexBar({
  groups,
  layout = 'list',
  letters: railLetters,
  label,
  value,
  defaultValue,
  onValueChange,
  words: passedWords,
  style,
  entrance,
}: IndexBarProps) {
  const styles = useStyles(createStyles)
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
  const letters = readGroupLetters(groups)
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

  function showGroup(group: IndexBarGroup, place: number) {
    return (
      <IndexGroupBlock
        key={`${group.letter}-${place}`}
        group={group}
        isLast={place == orderedGroups.length - 1}
        isMarked={group.letter == shownLetter}
      />
    )
  }

  if (layout == 'rail') {
    return (
      <Entrance preset={entrance} style={[styles.railAlone, style]}>
        <IndexBarRail
          label={words.letters}
          letter={shownLetter}
          letters={railLetters ?? letters}
          usedLetters={letters}
          onSelectLetter={markLetter}
        />
      </Entrance>
    )
  }

  const listMotion = {
    opacity: listOpacity,
  }
  const rootLook = pickRootLook(style, styles)

  return (
    <Entrance preset={entrance} style={styles.entrance}>
      <View style={rootLook}>
        <Animated.View style={[styles.list, listMotion]}>
          {orderedGroups.map(showGroup)}
        </Animated.View>

        <View style={styles.railFrame}>
          <IndexRail
            handlers={readRailHandlers(railPan)}
            letters={letters}
            onPressLetter={markLetter}
            onRailLayout={handleRailLayout}
            shownLetter={shownLetter}
          />
        </View>
      </View>
    </Entrance>
  )
}

function IndexGroupBlock({ group, isLast, isMarked }: IndexGroupBlockProps) {
  const styles = useStyles(createStyles)

  function showName(name: string, place: number) {
    return (
      <Text key={`${place}-${name}`} style={styles.name}>
        {name}
      </Text>
    )
  }

  const groupLook = isLast == false && styles.groupDivider
  const headingLook = pickHeadingLook(isMarked, styles)

  return (
    <View style={groupLook}>
      <Text style={headingLook}>{group.letter}</Text>
      {group.names.map(showName)}
    </View>
  )
}

function IndexRail({
  letters,
  shownLetter,
  handlers,
  onPressLetter,
  onRailLayout,
}: IndexRailProps) {
  const styles = useStyles(createStyles)

  function showRailLetter(letter: string, place: number) {
    return (
      <IndexRailLetter
        key={`${letter}-${place}`}
        isMarked={letter == shownLetter}
        letter={letter}
        onPressLetter={onPressLetter}
      />
    )
  }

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
      style={styles.rail}
    >
      {letters.map(showRailLetter)}
    </View>
  )
}

function IndexRailLetter({
  letter,
  isMarked,
  onPressLetter,
}: IndexRailLetterProps) {
  const styles = useStyles(createStyles)

  function handleLetterPress() {
    onPressLetter(letter)
  }

  function pickHitLook({ pressed: isPressed }: LetterFaceProps) {
    if (isPressed) {
      return [styles.letterHit, styles.letterHitPressed]
    }

    return styles.letterHit
  }

  const plateLook = pickLetterPlate(isMarked, styles)
  const labelLook = pickLetterLabel(isMarked, styles)

  return (
    <Pressable
      accessibilityLabel={letter}
      accessibilityRole="button"
      aria-selected={isMarked}
      onPress={handleLetterPress}
      // Touches land on the rail so a drag can cross letters.
      pointerEvents="none"
      style={pickHitLook}
    >
      <View style={plateLook}>
        <Text style={labelLook}>{letter}</Text>
      </View>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    entrance: {
      width: '100%',
    },
    root: {
      alignItems: 'stretch',
      backgroundColor: design.background,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      flexDirection: 'row',
      overflow: 'hidden',
      width: '100%',
    },
    list: {
      flexGrow: 1,
      flexShrink: 1,
    },
    groupDivider: {
      borderBottomColor: design.border,
      borderBottomWidth: 1,
    },
    heading: {
      backgroundColor: design.secondary,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.captionGap,
    },
    headingMarked: {
      color: design.foreground,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.actionGap,
    },
    railFrame: {
      alignSelf: 'stretch',
      borderLeftColor: design.border,
      borderLeftWidth: 1,
      flexShrink: 0,
      width: design.controlHeightSmall,
    },
    rail: {
      flexGrow: 1,
    },
    railAlone: {
      height: '100%',
      justifyContent: 'center',
    },
    letterHit: {
      alignItems: 'center',
      flexGrow: 1,
      justifyContent: 'center',
    },
    letterHitPressed: {
      backgroundColor: design.accent,
    },
    letterPlate: {
      alignItems: 'center',
      height: design.controlHeightExtraSmall,
      justifyContent: 'center',
      width: design.controlHeightExtraSmall,
    },
    letterPlateMarked: {
      backgroundColor: design.primary,
      borderRadius: design.controlHeightExtraSmall / 2,
    },
    letterLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    letterLabelMarked: {
      color: design.primaryForeground,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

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

function readGroupLetters(groups: readonly IndexBarGroup[]): readonly string[] {
  function readLetter(group: IndexBarGroup) {
    return group.letter
  }

  return groups.map(readLetter)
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

function pickRootLook(
  style: StyleProp<ViewStyle> | undefined,
  styles: Styles,
): StyleProp<ViewStyle> {
  if (style == null) {
    return styles.root
  }

  return [styles.root, style]
}

function pickHeadingLook(
  isMarked: boolean,
  styles: Styles,
): StyleProp<TextStyle> {
  if (isMarked) {
    return [styles.heading, styles.headingMarked]
  }

  return styles.heading
}

function pickLetterPlate(
  isMarked: boolean,
  styles: Styles,
): StyleProp<ViewStyle> {
  if (isMarked) {
    return [styles.letterPlate, styles.letterPlateMarked]
  }

  return styles.letterPlate
}

function pickLetterLabel(
  isMarked: boolean,
  styles: Styles,
): StyleProp<TextStyle> {
  if (isMarked) {
    return [styles.letterLabel, styles.letterLabelMarked]
  }

  return styles.letterLabel
}

function readRailHandlers(
  pan: ReturnType<typeof PanResponder.create> | null,
): GestureResponderHandlers {
  if (pan == null) {
    return {}
  }

  return pan.panHandlers
}

prepareStyles(createStyles)
