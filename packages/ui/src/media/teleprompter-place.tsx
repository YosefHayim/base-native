import { useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { neverScrolls } from '../device/web-touches'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { keepInText, readPlaceAfterKey } from './teleprompter-pace'

interface PlaceLineProps {
  place: number
  wordCount: number
  label: string
  spokenPlace: string
  onHoldChange: (isHeld: boolean) => void
  onChange: (place: number) => void
}

// How far the speech is, as a line that a finger or a key can move along.
export function PlaceLine({
  place,
  wordCount,
  label,
  spokenPlace,
  onHoldChange,
  onChange,
}: PlaceLineProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  // Where the line begins on the screen, known once a finger is down.
  const lineStartX = useRef(0)

  const spokenShare = readSpokenShare()
  const filledPart = { width: `${spokenShare * 100}%` } as const
  const knobPlace = { start: `${spokenShare * 100}%` } as const

  function readSpokenShare(): number {
    if (wordCount == 0) {
      return 0
    }

    return place / wordCount
  }

  function changePlace(nextPlace: number) {
    onChange(keepInText(nextPlace, wordCount))
  }

  function moveToFinger(pageX: number) {
    let along = pageX - lineStartX.current

    if (isRightToLeft) {
      along = width - along
    }

    if (width > 0) {
      changePlace((along / width) * wordCount)
    }
  }

  function hold(event: GestureResponderEvent) {
    const { locationX, pageX } = event.nativeEvent

    lineStartX.current = pageX - locationX
    onHoldChange(true)
    moveToFinger(pageX)

    // On Android, a list around it would take the finger away without this.
    return true
  }

  function follow(event: GestureResponderEvent) {
    moveToFinger(event.nativeEvent.pageX)
  }

  function letGo() {
    onHoldChange(false)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextPlace = readPlaceAfterKey({
      key: event.nativeEvent.key,
      place,
      wordCount,
      isRightToLeft,
    })

    if (nextPlace == null) {
      return
    }

    // These keys would also scroll the page.
    event.preventDefault()
    changePlace(nextPlace)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changePlace(place + WORDS_PER_ACTION)
        return

      case 'decrement':
        changePlace(place - WORDS_PER_ACTION)
    }
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <View
      accessibilityActions={ADJUST_ACTIONS}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessibilityValue={{
        min: 0,
        max: wordCount,
        now: Math.round(place),
        text: spokenPlace,
      }}
      accessible
      onAccessibilityAction={handleAccessibilityAction}
      onKeyDown={handleKeyDown}
      onLayout={rememberWidth}
      onResponderGrant={hold}
      onResponderMove={follow}
      onResponderRelease={letGo}
      onResponderTerminate={letGo}
      onResponderTerminationRequest={keepTouch}
      onStartShouldSetResponder={takeTouch}
      style={looks.touchArea}
      tabIndex={0}
    >
      <View style={looks.line}>
        <View style={[looks.spokenLine, filledPart]} />
      </View>
      <View style={[looks.knob, knobPlace]} />
    </View>
  )
}

const WORDS_PER_ACTION = 10
const KNOB_SIDE = 12
const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

function takeTouch() {
  return true
}

function keepTouch() {
  return false
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    touchArea: {
      flex: 1,
      height: 44,
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      outlineColor: design.viewerInk,
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    line: {
      height: 3,
      overflow: 'hidden',
      borderRadius: 2,
      backgroundColor: design.viewerControlPressed,
      pointerEvents: 'none',
    },
    spokenLine: {
      height: 3,
      backgroundColor: design.viewerInk,
    },
    knob: {
      position: 'absolute',
      width: KNOB_SIDE,
      height: KNOB_SIDE,
      marginStart: -KNOB_SIDE / 2,
      borderRadius: KNOB_SIDE / 2,
      backgroundColor: design.viewerInk,
      pointerEvents: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)
