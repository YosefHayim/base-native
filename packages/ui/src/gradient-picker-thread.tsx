import { useRef } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Line } from 'react-native-svg'
import { useDesign } from './design-provider'
import {
  type BoxPoint,
  type BoxSize,
  type GradientBead,
  readPointOnThread,
  sortBeads,
  type Thread,
} from './gradient-picker-beads'
import { Icon } from './icon'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that moves a bead does not scroll the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

export interface PulledBead {
  id: string
  // From its place on the thread, in points.
  shift: BoxPoint
  isOff: boolean
}

interface BeadThreadProps {
  beads: readonly GradientBead[]
  // Where the beads can go.
  thread: Thread
  // The same thread, as far as the edges of the box it is tied to.
  tiedThread: Thread
  box: BoxSize
  pulled: PulledBead | null
}

interface BeadProps {
  bead: GradientBead
  label: string
  removeLabel: string
  thread: Thread
  // In degrees, so the bead lies across the thread.
  turn: number
  pulled: PulledBead | null
  isChosen: boolean
  disabled: boolean
  onChoose: (beadId: string) => void
  onDrag: (beadId: string, moved: BoxPoint) => void
  onDrop: () => void
  onPlaceChange: (beadId: string, place: number) => void
  onRemove: (beadId: string) => void
}

const TOUCH_SIDE = 44
// A bead lies across the thread, like on an abacus.
const BEAD_SIZE = { width: 36, height: 20 }
const CHOSEN_BEAD_SIZE = { width: 44, height: 26 }
const KEY_STEP = 0.01
const PAGE_STEP = 0.1

// From bead to bead, so a pulled one takes the thread along.
export function BeadThread({
  beads,
  thread,
  tiedThread,
  box,
  pulled,
}: BeadThreadProps) {
  const design = useDesign()
  const pieces: ThreadPiece[] = []
  let pieceStart = tiedThread.start

  const beadsOnThread = sortBeads(beads).filter(function hangsOnThread(bead) {
    return pulled?.id != bead.id || pulled.isOff == false
  })

  for (const bead of beadsOnThread) {
    const pieceEnd = readPointOnThread(thread, bead.place)

    if (pulled?.id == bead.id && box.width > 0) {
      pieceEnd.x += pulled.shift.x / box.width
      pieceEnd.y += pulled.shift.y / box.height
    }

    pieces.push({ name: bead.id, start: pieceStart, end: pieceEnd })
    pieceStart = pieceEnd
  }

  pieces.push({ name: 'end', start: pieceStart, end: tiedThread.end })

  return (
    <View
      pointerEvents="none"
      style={[looks.wholePlace, { borderRadius: design.radiusLarge }]}
    >
      <Svg height="100%" width="100%">
        <Strand color={THREAD_SHADOW} pieces={pieces} width={4} />
        <Strand color={THREAD_COLOR} pieces={pieces} width={2} />
      </Svg>
    </View>
  )
}

interface ThreadPiece extends Thread {
  name: string
}

interface StrandProps {
  pieces: readonly ThreadPiece[]
  color: string
  width: number
}

function Strand({ pieces, color, width }: StrandProps) {
  return pieces.map(function drawPiece({ name, start, end }) {
    return (
      <Line
        key={name}
        stroke={color}
        strokeLinecap="round"
        strokeWidth={width}
        x1={writeShare(start.x)}
        x2={writeShare(end.x)}
        y1={writeShare(start.y)}
        y2={writeShare(end.y)}
      />
    )
  })
}

export function Bead({
  bead,
  label,
  removeLabel,
  thread,
  turn,
  pulled,
  isChosen,
  disabled,
  onChoose,
  onDrag,
  onDrop,
  onPlaceChange,
  onRemove,
}: BeadProps) {
  const start = useRef({ x: 0, y: 0 })
  const point = readPointOnThread(thread, bead.place)
  const percent = Math.round(bead.place * 100)
  const isPulled = pulled?.id == bead.id
  const isOff = isPulled && pulled.isOff
  let size = BEAD_SIZE

  if (isChosen) {
    size = CHOSEN_BEAD_SIZE
  }

  function canTakeTouch() {
    return disabled == false
  }

  function keepTouch() {
    return false
  }

  function choose() {
    onChoose(bead.id)
  }

  function pickUp(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    start.current = { x: pageX, y: pageY }
    onChoose(bead.id)
  }

  function carry(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    onDrag(bead.id, {
      x: pageX - start.current.x,
      y: pageY - start.current.y,
    })
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key == 'Delete' || key == 'Backspace') {
      event.preventDefault()
      onRemove(bead.id)
      return
    }

    const nextPlace = readPlaceAfterKey(key, bead.place)

    if (nextPlace == null) {
      return
    }

    // The arrows would also scroll the page.
    event.preventDefault()
    onPlaceChange(bead.id, nextPlace)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        onPlaceChange(bead.id, bead.place + PAGE_STEP)
        return

      case 'decrement':
        onPlaceChange(bead.id, bead.place - PAGE_STEP)
        return

      case 'delete':
        onRemove(bead.id)
    }
  }

  return (
    <View
      accessibilityActions={[
        { name: 'increment' },
        { name: 'decrement' },
        { name: 'delete', label: removeLabel },
      ]}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessibilityState={{ selected: isChosen, disabled }}
      accessibilityValue={{
        min: 0,
        max: 100,
        now: percent,
        text: `${percent}%`,
      }}
      accessible
      onAccessibilityAction={handleAccessibilityAction}
      onFocus={choose}
      onKeyDown={handleKeyDown}
      onResponderGrant={pickUp}
      onResponderMove={carry}
      onResponderRelease={onDrop}
      onResponderTerminate={onDrop}
      onResponderTerminationRequest={keepTouch}
      onStartShouldSetResponder={canTakeTouch}
      style={[
        looks.touch,
        { left: writeShare(point.x), top: writeShare(point.y) },
        isPulled && {
          transform: [
            { translateX: pulled.shift.x },
            { translateY: pulled.shift.y },
          ],
        },
        isChosen && looks.frontTouch,
      ]}
      tabIndex={0}
    >
      <View
        style={[
          looks.bead,
          size,
          { backgroundColor: bead.color },
          { transform: [{ rotate: `${turn}deg` }] },
          isOff && looks.beadOff,
        ]}
      >
        {isOff && (
          <View style={{ transform: [{ rotate: `${-turn}deg` }] }}>
            <Icon color={THREAD_COLOR} height={16} name="close" width={16} />
          </View>
        )}
      </View>
    </View>
  )
}

function readPlaceAfterKey(key: string, place: number) {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      return place + KEY_STEP

    case 'ArrowLeft':
    case 'ArrowDown':
      return place - KEY_STEP

    case 'PageUp':
      return place + PAGE_STEP

    case 'PageDown':
      return place - PAGE_STEP

    case 'Home':
      return 0

    case 'End':
      return 1

    default:
      return null
  }
}

function writeShare(share: number) {
  return `${share * 100}%` as const
}

// They lie on any color, so they are the same in light and dark.
const THREAD_COLOR = '#ffffff'
const THREAD_SHADOW = 'rgba(0, 0, 0, 0.22)'
const BEAD_SHADOW =
  '0 0 0 0.5px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.3)'

const looks = StyleSheet.create({
  wholePlace: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    borderCurve: 'continuous',
  },
  touch: {
    position: 'absolute',
    width: TOUCH_SIDE,
    height: TOUCH_SIDE,
    marginLeft: -TOUCH_SIDE / 2,
    marginTop: -TOUCH_SIDE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: TOUCH_SIDE / 2,
    cursor: 'pointer',
    touchAction: 'none',
    userSelect: 'none',
  },
  frontTouch: {
    zIndex: 1,
  },
  bead: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: CHOSEN_BEAD_SIZE.height,
    borderWidth: 3,
    borderColor: THREAD_COLOR,
    boxShadow: BEAD_SHADOW,
  },
  beadOff: {
    opacity: 0.85,
  },
})
