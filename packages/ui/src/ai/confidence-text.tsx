import { useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextLayoutEvent,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import type { Direction } from '../design/direction'
import { sharedDirection } from '../design/shared-direction'
import { AnimatedText, Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useWords } from '../hooks/use-words'
import { Phrase } from './confidence-text-phrase'
import {
  readConfidence,
  readTextDirection,
  type TextLine,
  Thread,
  ThreadLayer,
  useMovingNumber,
} from './confidence-text-threads'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    confidenceText: ConfidenceTextWords
  }
}

interface ConfidenceTextWords {
  fairlySure: string
  lessSure: string
  aGuess: string
  check: string
  dimWhatIsSure: string
}

const englishWords = {
  fairlySure: 'Fairly sure',
  lessSure: 'Less sure',
  aGuess: 'A guess',
  check: 'Check',
  dimWhatIsSure: 'Dim what is sure',
}

export type Confidence = 'sure' | 'likely' | 'unsure' | 'guess'
export type ConfidenceTextSize = 'sm' | 'md' | 'lg'

export interface ConfidencePart {
  text: string
  confidence?: Confidence
  reason?: string
  howToCheck?: string
}

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

interface ConfidenceTextProps {
  parts: readonly ConfidencePart[]
  openPart?: number | null
  defaultOpenPart?: number | null
  onOpenPartChange?: (partIndex: number | null) => void
  onCheck?: (partIndex: number) => void
  dimmed?: boolean
  defaultDimmed?: boolean
  onDimmedChange?: (isDimmed: boolean) => void
  filter?: boolean
  size?: ConfidenceTextSize
  likelyLabel?: string
  unsureLabel?: string
  guessLabel?: string
  checkLabel?: string
  filterLabel?: string
  style?: StyleProp<ViewStyle>
}

interface NoteProps {
  part: ConfidencePart | null
  levelLabel: string
  checkLabel: string
  onCheck: (() => void) | null
}

interface FilterSwitchProps {
  label: string
  isOn: boolean
  onPress: () => void
}

export function ConfidenceText({
  parts,
  openPart,
  defaultOpenPart = null,
  onOpenPartChange,
  onCheck,
  dimmed,
  defaultDimmed = false,
  onDimmedChange,
  filter: hasFilter = true,
  size = 'md',
  likelyLabel,
  unsureLabel,
  guessLabel,
  checkLabel,
  filterLabel,
  style,
}: ConfidenceTextProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('confidenceText', englishWords, {
    fairlySure: likelyLabel,
    lessSure: unsureLabel,
    aGuess: guessLabel,
    check: checkLabel,
    dimWhatIsSure: filterLabel,
  })
  const [lines, setLines] = useState<readonly TextLine[]>([])
  const [storedOpenPart, setStoredOpenPart] = useState(defaultOpenPart)
  const { isOpen: isDimmed, changeOpen: changeDimmed } = useControlledOpen(
    dimmed,
    defaultDimmed,
    onDimmedChange,
  )
  const dimming = useMovingNumber(Number(isDimmed), DIM_MILLISECONDS)

  const openPartIndex = pickOpenPart(openPart, storedOpenPart)
  const shownPart = findMarkedPart(parts, openPartIndex)
  const hasMarkedPart = parts.some(isMarked)
  const wholeText = parts.map(readText).join('')
  const direction = readTextDirection(wholeText)
  const textLook = [looks.text, pickTextSize(size, looks)]

  const sureOpacity = dimming.interpolate({
    inputRange: [0, 1],
    outputRange: [1, DIMMED_OPACITY],
  })

  function rememberLines(event: TextLayoutEvent) {
    setLines(event.nativeEvent.lines)
  }

  function changeOpenPart(nextPartIndex: number | null) {
    setStoredOpenPart(nextPartIndex)

    if (onOpenPartChange != null) {
      onOpenPartChange(nextPartIndex)
    }
  }

  function toggleDimmed() {
    changeDimmed(isDimmed == false)
  }

  function pickLevelLabel(confidence: Confidence): string {
    switch (confidence) {
      case 'sure':
        return ''

      case 'likely':
        return words.fairlySure

      case 'unsure':
        return words.lessSure

      case 'guess':
        return words.aGuess
    }
  }

  const shownLevelLabel = pickLevelLabel(readConfidence(shownPart))

  // A part is checked only where the app said how, and listens for the press.
  function pickCheckPress() {
    if (onCheck == null || openPartIndex == null) {
      return null
    }

    return function checkOpenPart() {
      onCheck(openPartIndex)
    }
  }

  function renderPart(part: ConfidencePart, partIndex: number) {
    const confidence = readConfidence(part)

    if (confidence == 'sure') {
      return (
        <AnimatedText key={partIndex} style={{ opacity: sureOpacity }}>
          {part.text}
        </AnimatedText>
      )
    }

    const isOpen = partIndex == openPartIndex

    function togglePart() {
      if (isOpen) {
        changeOpenPart(null)
        return
      }

      changeOpenPart(partIndex)
    }

    return (
      <Phrase
        isOpen={isOpen}
        key={partIndex}
        levelLabel={pickLevelLabel(confidence)}
        onPress={togglePart}
        text={part.text}
      />
    )
  }

  return (
    <sharedDirection.Provider value={direction}>
      <View
        dir={direction}
        style={[looks.frame, pickPhoneDirection(direction), style]}
      >
        <View>
          <ThreadLayer
            lines={lines}
            openPartIndex={openPartIndex}
            parts={parts}
            textLook={textLook}
          />

          <Text onTextLayout={rememberLines} style={textLook}>
            {parts.map(renderPart)}
          </Text>
        </View>

        <Announcement words={writeNoteWords(shownPart, shownLevelLabel)} />

        <Note
          checkLabel={words.check}
          levelLabel={shownLevelLabel}
          onCheck={pickCheckPress()}
          part={shownPart}
        />

        {hasFilter && hasMarkedPart && (
          <FilterSwitch
            isOn={isDimmed}
            label={words.dimWhatIsSure}
            onPress={toggleDimmed}
          />
        )}
      </View>
    </sharedDirection.Provider>
  )
}

function Note({ part, levelLabel, checkLabel, onCheck }: NoteProps) {
  const looks = useLooks(describeLooks)
  const isOpen = part != null
  const [fullHeight, setFullHeight] = useState(0)
  const opacity = useMovingNumber(Number(isOpen), OPEN_MILLISECONDS)
  const height = useMovingNumber(
    pickNoteHeight(isOpen, fullHeight),
    OPEN_MILLISECONDS,
  )
  const [lastNote, setLastNote] = useState({ part, levelLabel })

  // While the note closes, it still shows what it said.
  if (part != null && part != lastNote.part) {
    setLastNote({ part, levelLabel })
  }

  function rememberHeight(event: LayoutChangeEvent) {
    setFullHeight(event.nativeEvent.layout.height)
  }

  if (lastNote.part == null) {
    return null
  }

  const { reason, howToCheck } = lastNote.part
  const confidence = readConfidence(lastNote.part)

  return (
    <Animated.View
      aria-hidden={isOpen == false}
      inert={isOpen == false}
      style={[looks.noteWindow, { height, opacity }]}
    >
      <View onLayout={rememberHeight} style={looks.notePlace}>
        <View style={looks.noteThread}>
          <Thread confidence={confidence} direction="vertical" />
        </View>

        <View style={looks.note}>
          <Text style={looks.level}>{lastNote.levelLabel}</Text>

          {reason != null && <Text style={looks.reason}>{reason}</Text>}

          {howToCheck != null && (
            <View style={looks.check}>
              <Text style={looks.howToCheck}>{howToCheck}</Text>

              {onCheck != null && (
                <Button
                  entrance="none"
                  label={checkLabel}
                  onPress={onCheck}
                  size="sm"
                  variant="outline"
                />
              )}
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  )
}

function FilterSwitch({ label, isOn, onPress }: FilterSwitchProps) {
  const looks = useLooks(describeLooks)
  const sliding = useMovingNumber(Number(isOn), DIM_MILLISECONDS)

  const thumbStart = sliding.interpolate({
    inputRange: [0, 1],
    outputRange: [SWITCH_INSET, SWITCH_WIDTH - THUMB_SIDE - SWITCH_INSET],
  })

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="switch"
      accessibilityState={{ checked: isOn }}
      aria-checked={isOn}
      onPress={onPress}
      style={looks.filter}
    >
      <View style={looks.switchTrack}>
        <Animated.View style={[looks.switchOn, { opacity: sliding }]} />
        <Animated.View style={[looks.switchThumb, { start: thumbStart }]} />
      </View>

      <Text style={looks.filterLabel}>{label}</Text>
    </Pressable>
  )
}

const DIM_MILLISECONDS = 180
const OPEN_MILLISECONDS = 260
const DIMMED_OPACITY = 0.35

const SWITCH_WIDTH = 26
const SWITCH_HEIGHT = 16
const SWITCH_INSET = 2
const THUMB_SIDE = 12

const LINE_SPACING = 1.7
const NOTE_LINE_SPACING = 1.5
const NOTE_TOP = 14

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    text: {
      color: design.foreground,
      letterSpacing: -0.1,
    },
    textSmall: describeTextSize(design.labelSize),
    textMedium: describeTextSize(design.bodySize),
    textLarge: describeTextSize(design.titleSize),
    noteWindow: {
      overflow: 'hidden',
    },
    // Out of the flow, so it has its full height while the window is still low.
    notePlace: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      flexDirection: 'row',
      paddingTop: NOTE_TOP,
      gap: 14,
    },
    noteThread: {
      width: 2,
    },
    note: {
      flex: 1,
      gap: 2,
    },
    level: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: Math.round(design.labelSize * NOTE_LINE_SPACING),
    },
    reason: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: Math.round(design.labelSize * NOTE_LINE_SPACING),
    },
    check: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginTop: 6,
    },
    howToCheck: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: Math.round(design.labelSize * NOTE_LINE_SPACING),
    },
    filter: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      minHeight: design.controlHeight,
      marginTop: 10,
    },
    filterLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    switchTrack: {
      width: SWITCH_WIDTH,
      height: SWITCH_HEIGHT,
      overflow: 'hidden',
      borderRadius: SWITCH_HEIGHT,
      backgroundColor: design.emptyControl,
    },
    switchOn: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      backgroundColor: design.chosenControl,
    },
    switchThumb: {
      position: 'absolute',
      top: SWITCH_INSET,
      width: THUMB_SIDE,
      height: THUMB_SIDE,
      borderRadius: THUMB_SIDE,
      backgroundColor: design.background,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function describeTextSize(fontSize: number) {
  return { fontSize, lineHeight: Math.round(fontSize * LINE_SPACING) }
}

function pickTextSize(size: ConfidenceTextSize, looks: Looks) {
  switch (size) {
    case 'sm':
      return looks.textSmall

    case 'md':
      return looks.textMedium

    case 'lg':
      return looks.textLarge
  }
}

// null is an answer of the app too: it holds the note closed.
function pickOpenPart(
  heldPart: number | null | undefined,
  storedPart: number | null,
): number | null {
  if (heldPart === undefined) {
    return storedPart
  }

  return heldPart
}

function findMarkedPart(
  parts: readonly ConfidencePart[],
  partIndex: number | null,
): ConfidencePart | null {
  if (partIndex == null) {
    return null
  }

  const part = parts[partIndex]

  if (part == null || isMarked(part) == false) {
    return null
  }

  return part
}

function isMarked(part: ConfidencePart): boolean {
  return readConfidence(part) != 'sure'
}

function readText(part: ConfidencePart): string {
  return part.text
}

// A phone reads the direction from the style, and the web from `dir`.
function pickPhoneDirection(direction: Direction): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction }
}

function writeNoteWords(part: ConfidencePart | null, levelLabel: string) {
  if (part == null) {
    return ''
  }

  const { reason = '', howToCheck = '' } = part

  return `${levelLabel}: ${reason} ${howToCheck}`
}

function pickNoteHeight(isOpen: boolean, fullHeight: number): number {
  if (isOpen) {
    return fullHeight
  }

  return 0
}

prepareLooks(describeLooks)
