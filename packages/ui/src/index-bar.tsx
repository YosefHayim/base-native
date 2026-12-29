import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type GestureResponderHandlers,
  type LayoutChangeEvent,
  PanResponder,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks, useVibration } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { IndexBarRail } from './index-bar-rail'
import type { SomeWords } from './language'
import { Text } from './text'
import { useFadeScale } from './use-reduced-motion'
import { useWords } from './use-words'

export interface IndexBarGroup {
  letter: string
  names: readonly string[]
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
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
  words: ownWords,
  style,
  entrance,
}: IndexBarProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('indexBar', englishWords, {
    ...ownWords,
    letters: label ?? ownWords?.letters,
  })
  const vibrate = useVibration()
  const session = useRef<IndexBarSession | null>(null)
  const railHeightRef = useRef(0)
  const seenLetter = useRef<string | null>(null)

  function createHeldLetter(): string | null {
    const hasDefault = defaultValue != null

    if (hasDefault) {
      return defaultValue
    }

    return readFirstLetter(groups)
  }

  function createListOpacity() {
    return new Animated.Value(1)
  }

  const fadeScale = useFadeScale()
  const [heldLetter, setHeldLetter] = useState(createHeldLetter)
  const [listOpacity] = useState(createListOpacity)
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

      const isMissingSession = railSession == null

      if (isMissingSession) {
        return
      }

      const down = event.nativeEvent.locationY
      const letter = readLetterAtDown(
        railSession.letters,
        down,
        railSession.railHeight,
      )

      const isMissingLetter = letter == null

      if (isMissingLetter) {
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
  const shownLetter = readShownLetter(value, heldLetter, groups)
  const orderedGroups = readOrderedGroups(groups, shownLetter)

  function markLetter(letter: string) {
    if (letter != shownLetter) {
      vibrate('tick')
    }

    const isUncontrolled = value == null

    if (isUncontrolled) {
      setHeldLetter(letter)
    }

    const isMissingListener = onValueChange == null

    if (isMissingListener) {
      return
    }

    onValueChange(letter)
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

      const isSameLetter = priorLetter == shownLetter

      if (isSameLetter) {
        return
      }

      const isNativeDriver = canUseNativeDriver()

      listOpacity.setValue(LIST_SHIFT_FADE)

      const fade = Animated.timing(listOpacity, {
        toValue: 1,
        duration: LIST_SHIFT_MILLISECONDS * fadeScale,
        useNativeDriver: isNativeDriver,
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
    const isMissingSession = railSession == null

    if (isMissingSession) {
      return
    }

    railSession.railHeight = nextHeight
  }

  function showGroup(group: IndexBarGroup, place: number) {
    const isMarked = group.letter == shownLetter
    const isLast = place == orderedGroups.length - 1

    return (
      <IndexGroupBlock
        key={`${group.letter}-${place}`}
        group={group}
        isLast={isLast}
        isMarked={isMarked}
      />
    )
  }

  if (layout == 'rail') {
    return (
      <Entrance preset={entrance} style={[looks.railAlone, style]}>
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
  const rootLook = pickRootLook(style, looks)

  return (
    <Entrance preset={entrance} style={looks.entrance}>
      <View style={rootLook}>
        <Animated.View style={[looks.list, listMotion]}>
          {orderedGroups.map(showGroup)}
        </Animated.View>

        <View style={looks.railFrame}>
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
  const looks = useLooks(describeLooks)

  function showName(name: string, place: number) {
    return (
      <Text key={`${place}-${name}`} style={looks.name}>
        {name}
      </Text>
    )
  }

  const groupLook = pickGroupLook(isLast, looks)
  const headingLook = pickHeadingLook(isMarked, looks)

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
  const looks = useLooks(describeLooks)

  function showRailLetter(letter: string, place: number) {
    const isMarked = letter == shownLetter

    return (
      <IndexRailLetter
        key={`${letter}-${place}`}
        isMarked={isMarked}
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
      style={looks.rail}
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
  const looks = useLooks(describeLooks)

  function handleLetterPress() {
    onPressLetter(letter)
  }

  function pickHitLook({ pressed: isPressed }: LetterFaceProps) {
    if (isPressed) {
      return [looks.letterHit, looks.letterHitPressed]
    }

    return looks.letterHit
  }

  const plateLook = pickLetterPlate(isMarked, looks)
  const labelLook = pickLetterLabel(isMarked, looks)

  return (
    <Pressable
      accessibilityLabel={letter}
      accessibilityRole="button"
      accessibilityState={{ selected: isMarked }}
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

// The chosen group leads. Groups that followed it stay next, then earlier ones.
export function placeLetterGroupFirst(
  groups: readonly IndexBarGroup[],
  letter: string,
): readonly IndexBarGroup[] {
  const chosenPlace = groups.findIndex(function hasChosenLetter(group) {
    return group.letter == letter
  })

  const isMissing = chosenPlace < 0

  if (isMissing) {
    return groups
  }

  const isAlreadyFirst = chosenPlace == 0

  if (isAlreadyFirst) {
    return groups
  }

  const fromChosen = groups.slice(chosenPlace)
  const beforeChosen = groups.slice(0, chosenPlace)

  return fromChosen.concat(beforeChosen)
}

function readFirstLetter(groups: readonly IndexBarGroup[]): string | null {
  const firstGroup = groups[0]
  const isMissing = firstGroup == null

  if (isMissing) {
    return null
  }

  return firstGroup.letter
}

function readShownLetter(
  markedLetter: string | undefined,
  heldLetter: string | null,
  groups: readonly IndexBarGroup[],
): string | null {
  const isControlled = markedLetter != null

  if (isControlled) {
    return markedLetter
  }

  const hasHeld = heldLetter != null

  if (hasHeld) {
    return heldLetter
  }

  return readFirstLetter(groups)
}

function readOrderedGroups(
  groups: readonly IndexBarGroup[],
  letter: string | null,
): readonly IndexBarGroup[] {
  const isMissing = letter == null

  if (isMissing) {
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
  const isEmpty = letters.length == 0

  if (isEmpty) {
    return null
  }

  const isFlat = railHeight <= 0

  if (isFlat) {
    return null
  }

  const slot = railHeight / letters.length
  const unclampedPlace = Math.floor(down / slot)
  const lastPlace = letters.length - 1
  const place = clampLetterPlace(unclampedPlace, lastPlace)
  const letter = letters[place]
  const isMissing = letter == null

  if (isMissing) {
    return null
  }

  return letter
}

function clampLetterPlace(place: number, lastPlace: number): number {
  const isBeforeStart = place < 0

  if (isBeforeStart) {
    return 0
  }

  const isAfterEnd = place > lastPlace

  if (isAfterEnd) {
    return lastPlace
  }

  return place
}

function pickRootLook(
  style: StyleProp<ViewStyle> | undefined,
  looks: Looks,
): StyleProp<ViewStyle> {
  const isMissing = style == null

  if (isMissing) {
    return looks.root
  }

  return [looks.root, style]
}

function pickGroupLook(isLast: boolean, looks: Looks): StyleProp<ViewStyle> {
  if (isLast) {
    return undefined
  }

  return looks.groupDivider
}

function pickHeadingLook(
  isMarked: boolean,
  looks: Looks,
): StyleProp<TextStyle> {
  if (isMarked) {
    return [looks.heading, looks.headingMarked]
  }

  return looks.heading
}

function pickLetterPlate(
  isMarked: boolean,
  looks: Looks,
): StyleProp<ViewStyle> {
  if (isMarked) {
    return [looks.letterPlate, looks.letterPlateMarked]
  }

  return looks.letterPlate
}

function pickLetterLabel(
  isMarked: boolean,
  looks: Looks,
): StyleProp<TextStyle> {
  if (isMarked) {
    return [looks.letterLabel, looks.letterLabelMarked]
  }

  return looks.letterLabel
}

function readRailHandlers(
  pan: ReturnType<typeof PanResponder.create> | null,
): GestureResponderHandlers {
  const isPanMissing = pan == null

  if (isPanMissing) {
    return {}
  }

  return pan.panHandlers
}

function canUseNativeDriver(): boolean {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return false
  }

  return true
}

prepareLooks(describeLooks)
