import { useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { KEEP_FINGER } from '../../device/keep-finger'
import { Text } from '../../words-and-labels/text/text'
import {
  findNeighborLetter,
  findUsedLetter,
  readLetterPlace,
  readLetterStep,
} from './letters'

interface IndexBarRailProps {
  label: string
  letters: readonly string[]
  usedLetters: readonly string[]
  letter: string | null
  onSelectLetter: (letter: string) => void
  style?: StyleProp<ViewStyle>
}

interface RailLetterProps {
  letter: string
  isUsed: boolean
  isMarked: boolean
}

// Only the letters, to stand beside any long list.
export function IndexBarRail({
  label,
  letters,
  usedLetters,
  letter,
  onSelectLetter,
  style,
}: IndexBarRailProps) {
  const styles = useStyles(createStyles)
  const upperEdge = useRef(0)
  const touchedLetter = useRef<string | null>(null)
  const [height, setHeight] = useState(0)
  const [bubbleTop, setBubbleTop] = useState<number | null>(null)

  const letterStep = readLetterStep(height, letters.length)
  const shownLetters = letters.filter(function hasRoom(_letter, place) {
    return place % letterStep == 0
  })

  // A few letters stay together in the middle of a tall list.
  const tallest = letters.length * LETTER_ROOM

  function handleLayout(event: LayoutChangeEvent) {
    setHeight(event.nativeEvent.layout.height)
  }

  function selectLetterUnderFinger(pageY: number) {
    const down = pageY - upperEdge.current
    const place = readLetterPlace({
      down,
      height,
      letterCount: letters.length,
    })
    const nextLetter = findUsedLetter(letters, usedLetters, place)

    setBubbleTop(Math.min(Math.max(down, 0), height))

    if (nextLetter == null || nextLetter == touchedLetter.current) {
      return
    }

    touchedLetter.current = nextLetter
    onSelectLetter(nextLetter)
  }

  function startSliding({ nativeEvent }: GestureResponderEvent) {
    upperEdge.current = nativeEvent.pageY - nativeEvent.locationY
    touchedLetter.current = null
    selectLetterUnderFinger(nativeEvent.pageY)

    return KEEP_FINGER
  }

  function keepSliding({ nativeEvent }: GestureResponderEvent) {
    selectLetterUnderFinger(nativeEvent.pageY)
  }

  function stopSliding() {
    setBubbleTop(null)
  }

  function selectNeighbor(step: 1 | -1) {
    const nextLetter = findNeighborLetter({
      letters,
      usedLetters,
      letter,
      step,
    })

    if (nextLetter != null) {
      onSelectLetter(nextLetter)
    }
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'increment') {
      selectNeighbor(1)
    }

    if (event.nativeEvent.actionName == 'decrement') {
      selectNeighbor(-1)
    }
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key == 'ArrowDown' || key == 'ArrowRight') {
      event.preventDefault()
      selectNeighbor(1)
    }

    if (key == 'ArrowUp' || key == 'ArrowLeft') {
      event.preventDefault()
      selectNeighbor(-1)
    }
  }

  function showLetter(shownLetter: string) {
    return (
      <RailLetter
        key={shownLetter}
        isMarked={shownLetter == letter}
        isUsed={usedLetters.includes(shownLetter)}
        letter={shownLetter}
      />
    )
  }

  return (
    <View
      accessibilityActions={ADJUST_ACTIONS}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      aria-valuetext={letter ?? ''}
      accessible={true}
      onAccessibilityAction={handleAccessibilityAction}
      onKeyDown={handleKeyDown}
      onLayout={handleLayout}
      onMoveShouldSetResponder={takeTouch}
      onResponderGrant={startSliding}
      onResponderMove={keepSliding}
      onResponderRelease={stopSliding}
      onResponderTerminate={stopSliding}
      onResponderTerminationRequest={keepTouch}
      onStartShouldSetResponder={takeTouch}
      style={[styles.rail, { maxHeight: tallest }, webTouchLook, style]}
      tabIndex={0}
    >
      {shownLetters.map(showLetter)}

      {bubbleTop != null && letter != null && (
        <View style={[styles.bubble, { top: bubbleTop - BUBBLE_SIDE / 2 }]}>
          <Text style={styles.bubbleLetter}>{letter}</Text>
        </View>
      )}
    </View>
  )
}

function RailLetter({ letter, isUsed, isMarked }: RailLetterProps) {
  const styles = useStyles(createStyles)

  return (
    <View pointerEvents="none" style={styles.place}>
      <Text
        allowFontScaling={false}
        style={[
          styles.letter,
          isUsed == false && styles.letterWithoutSection,
          isMarked && styles.letterMarked,
        ]}
      >
        {letter}
      </Text>
    </View>
  )
}

function takeTouch() {
  return true
}

// The list beside it must not take the finger over.
function keepTouch() {
  return false
}

export const RAIL_WIDTH = 28
const LETTER_ROOM = 22
const BUBBLE_SIDE = 48

interface WebTouchLook extends ViewStyle {
  touchAction: 'none'
  userSelect: 'none'
}

// Without it a browser scrolls the page under the sliding finger.
const webTouchLook: WebTouchLook = { touchAction: 'none', userSelect: 'none' }

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    rail: {
      width: RAIL_WIDTH,
      height: '100%',
      alignSelf: 'center',
      alignItems: 'stretch',
      justifyContent: 'center',
      ...drawInsideRing(design.radiusMedium, 2),
    },
    place: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    letter: {
      color: design.mutedForeground,
      fontSize: 11,
      fontWeight: '600',
      lineHeight: 14,
    },
    letterWithoutSection: {
      opacity: 0.4,
    },
    letterMarked: {
      color: design.primary,
      fontWeight: '800',
    },
    bubble: {
      position: 'absolute',
      end: RAIL_WIDTH + design.actionGap,
      width: BUBBLE_SIDE,
      height: BUBBLE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BUBBLE_SIDE / 2,
      backgroundColor: design.primary,
      pointerEvents: 'none',
    },
    bubbleLetter: {
      color: design.primaryForeground,
      fontSize: 22,
      fontWeight: '700',
    },
  })

  return styles
}

prepareStyles(createStyles)
