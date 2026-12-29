import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  type GestureResponderEvent,
  type KeyDownEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { neverScrolls } from '../device/web-touches'
import { useMovingPose } from '../hooks/use-moving-pose'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { moveSpring, type Spring } from '../motion/moving-marker-shape'
import { Text } from '../words-and-labels/text'
import { PAN_HEIGHT, readPanDown } from './weighing-scale-drawing'
import {
  pickOtherSide,
  readSideOfKey,
  type ScaleSide,
} from './weighing-scale-rules'

interface WeightBlockProps {
  label: string
  amount: string
  spokenName: string
  side: ScaleSide
  // Pixels over the plate of its pan.
  standsAt: number
  height: number
  tip: number
  stageWidth: number
  // A weight that is added later falls from above. The first ones stand there.
  fallsIn: boolean
  disabled: boolean
  onMove: (side: ScaleSide) => void
  onAirChange: (isInAir: boolean) => void
}

// `across` is 0 over the start pan and 100 over the end pan. `lift` is pixels
// over a plate.
interface BlockPose {
  across: Spring
  lift: Spring
}

interface BlockGoal {
  across: number
  lift: number
}

interface FingerStart {
  pageX: number
  pageY: number
}

export function WeightBlock({
  label,
  amount,
  spokenName,
  side,
  standsAt,
  height,
  tip,
  stageWidth,
  fallsIn,
  disabled,
  onMove,
  onAirChange,
}: WeightBlockProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useRightToLeft()
  const [heldAt, setHeldAt] = useState<BlockGoal | null>(null)
  const finger = useRef<FingerStart>({ pageX: 0, pageY: 0 })

  const restingGoal = { across: readAcross(side), lift: standsAt }
  const pose = useBlockPose({ restingGoal, heldAt, fallsIn })
  const isHeld = heldAt != null
  const isInAir = isHeld || isFarFrom(pose, restingGoal)

  const tellAir = useEffectEvent(function tellAir(isUp: boolean) {
    onAirChange(isUp)
  })

  useEffect(
    function tellWhetherItWeighs() {
      tellAir(isInAir)
    },
    [isInAir],
  )

  function rememberFinger(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    finger.current = { pageX, pageY }

    return false
  }

  function readMove(event: GestureResponderEvent) {
    const movedRight = event.nativeEvent.pageX - finger.current.pageX
    const movedUp = finger.current.pageY - event.nativeEvent.pageY
    let movedToEnd = movedRight

    if (isRightToLeft) {
      movedToEnd = -movedRight
    }

    return { movedToEnd, movedUp }
  }

  function claimDrag(event: GestureResponderEvent) {
    const { movedToEnd, movedUp } = readMove(event)

    return disabled == false && Math.hypot(movedToEnd, movedUp) > DRAG_DISTANCE
  }

  // On Android, a list around it would take the finger away without this.
  function stopNativeScrolling() {
    return true
  }

  function followFinger(event: GestureResponderEvent) {
    const { movedToEnd, movedUp } = readMove(event)
    const wayBetweenPans = stageWidth / 2

    setHeldAt({
      across: restingGoal.across + (movedToEnd / wayBetweenPans) * 100,
      lift: standsAt + movedUp,
    })
  }

  function drop() {
    if (heldAt != null) {
      onMove(readNearestSide(heldAt.across))
    }

    setHeldAt(null)
  }

  function putBack() {
    setHeldAt(null)
  }

  function moveToOtherSide() {
    onMove(pickOtherSide(side))
  }

  function handleKeyDown(event: KeyDownEvent) {
    const chosenSide = readSideOfKey(event.nativeEvent.key, isRightToLeft)

    if (chosenSide == null || disabled) {
      return
    }

    // The arrow would also scroll the page.
    event.preventDefault()
    onMove(chosenSide)
  }

  const isAmountLong = amount.length > MOST_LETTERS_BESIDE_LABEL

  const place = {
    start: `${pose.across.at / 2 + PAN_EDGE}%`,
    bottom: PAN_HEIGHT,
    height,
    zIndex: Number(isInAir),
    transform: [{ translateY: readDown(pose, tip) }],
  } as const

  return (
    <View
      onMoveShouldSetResponderCapture={claimDrag}
      onResponderGrant={stopNativeScrolling}
      onResponderMove={followFinger}
      onResponderRelease={drop}
      onResponderTerminate={putBack}
      onResponderTerminationRequest={keepTouch}
      onStartShouldSetResponderCapture={rememberFinger}
      pointerEvents={pickPointerEvents(isHeld)}
      style={[looks.place, place]}
    >
      <Pressable
        accessibilityLabel={spokenName}
        accessibilityRole="button"
        disabled={disabled}
        onKeyDown={handleKeyDown}
        onPress={moveToOtherSide}
        style={[
          looks.block,
          disabled && looks.stillBlock,
          isInAir && looks.liftedBlock,
          isAmountLong && looks.blockWithLongAmount,
        ]}
      >
        <Text
          numberOfLines={countLabelLines(isAmountLong)}
          style={[looks.label, isAmountLong && looks.labelOverAmount]}
        >
          {label}
        </Text>
        <Text numberOfLines={1} style={looks.amount}>
          {amount}
        </Text>
      </Pressable>
    </View>
  )
}

interface BlockMovement {
  restingGoal: BlockGoal
  heldAt: BlockGoal | null
  fallsIn: boolean
}

function useBlockPose({
  restingGoal,
  heldAt,
  fallsIn,
}: BlockMovement): BlockPose {
  const goal = heldAt ?? restingGoal
  let startLift = goal.lift

  if (fallsIn) {
    startLift += FALL_HEIGHT
  }

  return useMovingPose<BlockPose>({
    restingPose: createStillPose(goal),
    startPose: createStillPose({ across: goal.across, lift: startLift }),
    movePose: function moveBlock({ pose, seconds }) {
      const pull = pickPull(heldAt != null)

      return {
        across: moveSpring({
          spring: pose.across,
          goal: goal.across,
          ...pull,
          seconds,
        }),
        lift: moveSpring({
          spring: pose.lift,
          goal: readLiftGoal({ pose, goal, isHeld: heldAt != null }),
          ...pull,
          seconds,
        }),
      }
    },
    isStill: function isAtGoal(pose) {
      return (
        isSpringAt(pose.across, goal.across) && isSpringAt(pose.lift, goal.lift)
      )
    },
  })
}

// A longer amount, such as 1,250,000, stands under the label.
const MOST_LETTERS_BESIDE_LABEL = 5
const PAN_EDGE = 2
const DRAG_DISTANCE = 5
const HOP_HEIGHT = 40
const FALL_HEIGHT = 64
// A block this close to its place already stands on it.
const TOUCHING_DISTANCE = 3

function createStillPose({ across, lift }: BlockGoal): BlockPose {
  return { across: { at: across, speed: 0 }, lift: { at: lift, speed: 0 } }
}

function isSpringAt(spring: Spring, goal: number): boolean {
  return Math.abs(spring.at - goal) < 0.1 && Math.abs(spring.speed) < 2
}

function isFarFrom(pose: BlockPose, goal: BlockGoal): boolean {
  const isAcross = Math.abs(pose.across.at - goal.across) > TOUCHING_DISTANCE
  const isAbove = Math.abs(pose.lift.at - goal.lift) > TOUCHING_DISTANCE

  return isAcross || isAbove
}

interface BlockFlight {
  pose: BlockPose
  goal: BlockGoal
  isHeld: boolean
}

// On its way to the other pan it flies over the plate, and only then goes down.
function readLiftGoal({ pose, goal, isHeld }: BlockFlight): number {
  const isOverItsPan = Math.abs(pose.across.at - goal.across) < 20

  if (isHeld || isOverItsPan) {
    return goal.lift
  }

  return goal.lift + HOP_HEIGHT
}

function pickPull(isHeld: boolean) {
  if (isHeld) {
    return { stiffness: 3200, damping: 1 }
  }

  return { stiffness: 260, damping: 1 }
}

// Between the pans it takes over from one plate to the other, so it lands on a
// plate that moves.
function readDown(pose: BlockPose, tip: number): number {
  const share = Math.min(Math.max(pose.across.at / 100, 0), 1)
  const startDown = readPanDown(tip, 'start')
  const endDown = readPanDown(tip, 'end')

  return startDown + (endDown - startDown) * share - pose.lift.at
}

function readAcross(side: ScaleSide): number {
  if (side == 'start') {
    return 0
  }

  return 100
}

function readNearestSide(across: number): ScaleSide {
  if (across < 50) {
    return 'start'
  }

  return 'end'
}

// The mouse button that ends a drag would also press the block, so the block
// hears nothing until then.
function pickPointerEvents(isHeld: boolean): 'box-only' | 'box-none' {
  if (isHeld) {
    return 'box-only'
  }

  return 'box-none'
}

function countLabelLines(isAmountLong: boolean): number {
  if (isAmountLong) {
    return 1
  }

  return 2
}

function keepTouch() {
  return false
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    place: {
      position: 'absolute',
      width: '46%',
      paddingBottom: 2,
    },
    block: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 10,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.primary,
      boxShadow: `${LIGHT_FROM_ABOVE}, ${SHADE_BELOW}`,
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    stillBlock: {
      cursor: 'auto',
    },
    liftedBlock: {
      boxShadow: `${LIGHT_FROM_ABOVE}, ${SHADE_BELOW}, ${design.panelShadow}`,
    },
    label: {
      flex: 1,
      color: design.primaryForeground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 16,
    },
    blockWithLongAmount: {
      flexDirection: 'column',
      alignItems: 'stretch',
      justifyContent: 'center',
      gap: 0,
    },
    labelOverAmount: {
      flex: 0,
    },
    amount: {
      color: design.primaryForeground,
      fontSize: 15,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
  })

  return looks
}

// Every block is iron: light lies on its upper edge and shade on its lower one.
const LIGHT_FROM_ABOVE =
  'inset 0 1px 0 rgba(255, 255, 255, 0.28), inset 0 0 0 1px rgba(128, 128, 128, 0.35)'
const SHADE_BELOW = 'inset 0 -3px 0 rgba(0, 0, 0, 0.22)'

prepareLooks(describeLooks)
