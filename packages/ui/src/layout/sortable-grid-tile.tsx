import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { isKeyboardFocus } from '../device/undo-focus'
import { scrollsUpAndDown } from '../device/web-touches'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { CloseIcon } from '../icons/single/close-glyph'
import { Text } from '../words-and-labels/text'
import type { GridBox, GridCell, GridPoint } from './sortable-grid-rules'

export interface GridTileActions {
  followFinger: (point: GridPoint) => void
  takeFocus: () => void
}

interface GridTileProps {
  children: ReactNode
  ref?: Ref<GridTileActions>
  // Nothing until the grid knows its width. The tile then has the shares below.
  box: GridBox | null
  gridWidth: number
  cell: GridCell
  // Columns and rows, to share the grid between the tiles.
  shares: GridPoint
  gap: number
  // It came after the others, so it may show that it is new.
  isNew: boolean
  grip?: ViewProps | null
  // The place on the tile that is under the finger, as shares of it.
  held?: GridPoint | null
  lifted?: boolean
  leaving?: boolean
  coverLabel?: string
  removeLabel?: string
  onRemove?: (isByKeyboard: boolean) => void
  onGone?: () => void
}

interface SlotProps {
  box: GridBox
}

interface TilePlace {
  box: GridBox
  held: GridPoint | null
  gridWidth: number
}

interface TileSpring {
  place: Animated.Value
  target: number
  isMotionReduced: boolean
}

const MIDDLE = { x: 0.5, y: 0.5 }

export function GridTile({
  children,
  ref,
  box,
  gridWidth,
  cell,
  shares,
  gap,
  isNew,
  grip = null,
  held = null,
  lifted = false,
  leaving = false,
  coverLabel,
  removeLabel,
  onRemove,
  onGone,
}: GridTileProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const gripRef = useRef<ComponentRef<typeof View>>(null)
  const removeRef = useRef<ComponentRef<typeof View>>(null)
  const lastPlace = useRef<TilePlace | null>(null)
  const heldAt = useRef<GridPoint | null>(null)
  const [isOnTop, setIsOnTop] = useState(lifted)

  const [motion] = useState(function createMotion() {
    return {
      x: new Animated.Value(0),
      y: new Animated.Value(0),
      // From its old size to the one it has now.
      growth: new Animated.Value(1),
      lift: new Animated.Value(0),
      presence: new Animated.Value(Number(isNew == false)),
    }
  })

  // Toward the end of a line, which is to the left in Arabic and Hebrew.
  let side = 1

  if (isRightToLeft) {
    side = -1
  }

  // A tile that was let go stays above the others until it has landed.
  if (lifted && isOnTop == false) {
    setIsOnTop(true)
  }

  useImperativeHandle(
    ref,
    function shareActions() {
      return {
        followFinger(point: GridPoint) {
          heldAt.current = point
          motion.x.setValue(point.x * side)
          motion.y.setValue(point.y)
        },
        takeFocus() {
          gripRef.current?.focus()
        },
      }
    },
    [motion, side],
  )

  useLayoutEffect(
    function goToPlace() {
      if (box == null) {
        return
      }

      const last = lastPlace.current

      lastPlace.current = { box, held, gridWidth }

      function standAt(point: GridPoint) {
        motion.x.setValue(point.x * side)
        motion.y.setValue(point.y)
      }

      // The first place, and every place of a grid that got wider or narrower.
      if (last == null || last.gridWidth != gridWidth) {
        standAt({ x: box.middleX, y: box.middleY })
        return
      }

      if (last.box.width != box.width) {
        motion.growth.setValue(last.box.width / box.width)
        springTo({ place: motion.growth, target: 1, isMotionReduced }).start()
      }

      // The finger moves the tile by the spot it holds, everything else by the
      // middle. The tile stays where it is when one takes over from the other.
      if (held != null) {
        if (last.held == null) {
          standAt(readSpot(box, held))
        }

        return
      }

      if (last.held != null && heldAt.current != null) {
        const { x, y } = heldAt.current

        standAt({
          x: x + (MIDDLE.x - last.held.x) * box.width,
          y: y + (MIDDLE.y - last.held.y) * box.height,
        })
      }

      const move = Animated.parallel([
        springTo({
          place: motion.x,
          target: box.middleX * side,
          isMotionReduced,
        }),
        springTo({ place: motion.y, target: box.middleY, isMotionReduced }),
      ])

      move.start(function rememberLanding({ finished }) {
        if (finished && lifted == false) {
          setIsOnTop(false)
        }
      })
    },
    [box, gridWidth, held, isMotionReduced, lifted, motion, side],
  )

  useEffect(
    function riseOrSink() {
      const rise = Animated.timing(motion.lift, {
        toValue: Number(lifted),
        duration: LIFT_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      rise.start()
    },
    [lifted, motion, timeScale],
  )

  const tellGrid = useEffectEvent(function tellGrid() {
    onGone?.()
  })

  useEffect(
    function comeOrGo() {
      const change = Animated.timing(motion.presence, {
        toValue: Number(leaving == false),
        duration: PRESENCE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      change.start(function tellGone({ finished }) {
        if (finished && leaving) {
          tellGrid()
        }
      })
    },
    [leaving, motion, timeScale],
  )

  function remove() {
    onRemove?.(isKeyboardFocus(removeRef.current))
  }

  function describePlace() {
    if (box == null) {
      return [
        styles.waiting,
        {
          start: writePercent(cell.column / shares.x),
          top: writePercent(cell.row / shares.y),
          width: writePercent(cell.span / shares.x),
          height: writePercent(cell.span / shares.y),
          padding: gap / 2,
        },
      ]
    }

    const { x, y } = held ?? MIDDLE

    return {
      start: -box.width / 2,
      top: -box.height / 2,
      width: box.width,
      height: box.height,
      opacity: motion.presence,
      transform: [
        { translateX: motion.x },
        { translateY: motion.y },
        { scale: motion.growth },
        { scale: riseBy(motion.lift, LIFTED_GROWTH) },
        { scale: riseBy(motion.presence, 1, SMALLEST_GROWTH) },
        { translateX: (MIDDLE.x - x) * box.width * side },
        { translateY: (MIDDLE.y - y) * box.height },
      ],
    }
  }

  return (
    <Animated.View
      aria-hidden={leaving}
      role="listitem"
      style={[
        styles.tile,
        isOnTop && styles.onTop,
        leaving && styles.leaving,
        describePlace(),
      ]}
    >
      <Animated.View style={[styles.shadow, { opacity: motion.lift }]} />

      <View
        ref={gripRef}
        style={[styles.grip, grip != null && styles.movable]}
        {...grip}
      >
        <View style={[styles.content, grip != null && styles.touchless]}>
          {children}
        </View>
      </View>

      {coverLabel != null && (
        <View style={styles.cover}>
          <Text style={styles.coverWords}>{coverLabel}</Text>
        </View>
      )}

      {removeLabel != null && lifted == false && (
        <Pressable
          accessibilityLabel={removeLabel}
          accessibilityRole="button"
          onPress={remove}
          ref={removeRef}
          style={styles.remove}
          tabIndex={-1}
        >
          <RemoveSign />
        </Pressable>
      )}
    </Animated.View>
  )
}

function RemoveSign() {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <View style={styles.removeSign}>
      <CloseIcon
        color={design.viewerInk}
        height={12}
        strokeWidth={2.4}
        width={12}
      />
    </View>
  )
}

// The room the others leave: it shows where the photo will land.
export function GridSlot({ box }: SlotProps) {
  const styles = useStyles(createStyles)

  return (
    <View
      style={[
        styles.slot,
        {
          start: box.middleX - box.width / 2,
          top: box.middleY - box.height / 2,
          width: box.width,
          height: box.height,
        },
      ]}
    />
  )
}

export function writePercent(share: number): `${number}%` {
  return `${Math.round(share * 1000000) / 10000}%`
}

const LIFT_MILLISECONDS = 160
const PRESENCE_MILLISECONDS = 200
const LIFTED_GROWTH = 1.05
const SMALLEST_GROWTH = 0.82
const REMOVE_TOUCH_SIDE = 44
const REMOVE_SIDE = 24

function readSpot(box: GridBox, held: GridPoint): GridPoint {
  return {
    x: box.middleX + (held.x - MIDDLE.x) * box.width,
    y: box.middleY + (held.y - MIDDLE.y) * box.height,
  }
}

function riseBy(share: Animated.Value, highest: number, lowest = 1) {
  return share.interpolate({
    inputRange: [0, 1],
    outputRange: [lowest, highest],
  })
}

function springTo({ place, target, isMotionReduced }: TileSpring) {
  if (isMotionReduced) {
    return Animated.timing(place, {
      toValue: target,
      duration: 0,
      useNativeDriver: canUseNativeDriver(),
    })
  }

  return Animated.spring(place, {
    toValue: target,
    stiffness: 380,
    damping: 34,
    mass: 0.9,
    useNativeDriver: canUseNativeDriver(),
  })
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    tile: {
      position: 'absolute',
    },
    waiting: {
      transform: [],
    },
    onTop: {
      zIndex: 2,
    },
    leaving: {
      zIndex: 0,
      pointerEvents: 'none',
    },
    shadow: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      boxShadow: design.dialogShadow,
    },
    grip: {
      flex: 1,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      outlineOffset: 2,
      userSelect: 'none',
    },
    movable: {
      cursor: 'pointer',
      ...scrollsUpAndDown,
    },
    content: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    // The whole tile is one handle, also over a picture that takes touches.
    touchless: {
      pointerEvents: 'none',
    },
    cover: {
      position: 'absolute',
      bottom: 8,
      start: 8,
      paddingVertical: 3,
      paddingHorizontal: 8,
      borderRadius: 999,
      backgroundColor: ON_PHOTO,
      pointerEvents: 'none',
    },
    coverWords: {
      color: design.viewerInk,
      fontSize: 12,
      fontWeight: '600',
      lineHeight: 16,
    },
    remove: {
      position: 'absolute',
      top: 0,
      end: 0,
      width: REMOVE_TOUCH_SIDE,
      height: REMOVE_TOUCH_SIDE,
      alignItems: 'flex-end',
      padding: 6,
    },
    removeSign: {
      width: REMOVE_SIDE,
      height: REMOVE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: REMOVE_SIDE / 2,
      backgroundColor: ON_PHOTO,
    },
    slot: {
      position: 'absolute',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
  })

  return styles
}

// Reads on every photo, light or dark, in light and in dark.
const ON_PHOTO = 'rgba(12, 12, 14, 0.62)'

prepareStyles(createStyles)
