import { type ComponentRef, useLayoutEffect, useRef, useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'
import { useDesign } from '../../../design/design-provider'
import { useMovingPose } from '../../../hooks/use-moving-pose'
import { useRightToLeft } from '../../../hooks/use-right-to-left'
import { type LiquidDent, readDent } from '../../../motion/liquid-body'
import {
  type ButtonPlate,
  type PressMovementProps,
  SharedIsPlateDrained,
} from '../press-movement'
import {
  createRestingPose,
  isLiquidStill,
  isPlateDrained,
  type LiquidGoal,
  type LiquidPose,
  moveLiquid,
  readLiquidBody,
  readSize,
} from './places'
import { LiquidPlate } from './plate'

// The plate gives way under the finger like a liquid and swings back. Disabled,
// its color runs out and it lies flat on the ground.
export function Liquid({ children, ...press }: PressMovementProps) {
  const { plate, touch } = press
  const isRightToLeft = useRightToLeft()
  const emptyLook = useEmptyLook(plate)
  const { box, followWidth, isMoving, node, pose } = useLiquidPress(press)

  const { springs } = pose
  const body = readLiquidBody(pose, box)
  let sideways = (body.left + body.right - box.width) / 2

  if (isRightToLeft) {
    sideways = -sideways
  }

  const labelLook = {
    transform: [
      { translateX: sideways },
      { translateY: (body.top + body.bottom - box.height) / 2 },
    ],
  }

  // At rest it is a plain view, so a page full of buttons stays light.
  return (
    <View
      onLayout={followWidth}
      ref={node}
      style={[plate.look, isMoving && emptyLook]}
    >
      {isMoving && (
        <View aria-hidden={true} pointerEvents="none" style={styles.whole}>
          <LiquidPlate
            body={body}
            borderColor={plate.borderColor}
            buttonWidth={box.width}
            color={readPressedColor(press)}
            dent={findDent({ pose, plate, touch, width: box.width })}
            drain={{
              emptyColor: plate.disabledColor,
              fill: springs.fill.at,
              speed: springs.fill.speed,
            }}
          />
        </View>
      )}

      <View style={[styles.label, isMoving && labelLook]}>
        <SharedIsPlateDrained value={isPlateDrained(pose)}>
          {children}
        </SharedIsPlateDrained>
      </View>
    </View>
  )
}

export type LiquidPress = Omit<PressMovementProps, 'children'>

// The moving pose of a liquid plate. Whatever draws more on such a plate, such as
// a button with a status, starts from it too and says when it moves by itself.
export function useLiquidPress(
  { plate, isPressed, isDisabled, nudge }: LiquidPress,
  movesByItself = false,
) {
  const node = useRef<ComponentRef<typeof View>>(null)
  const [width, setWidth] = useState(0)
  const corner = Math.min(plate.corner, plate.height / 2)
  const goal: LiquidGoal = {
    isPressed,
    isDisabled,
    height: plate.height,
    nudge,
    canLieFlat: plate.hasPlate,
  }
  const pose = useMovingPose<LiquidPose>({
    restingPose: createRestingPose(goal),
    movePose: function moveOn({ pose: lastPose, seconds }) {
      return moveLiquid({ pose: lastPose, goal, seconds })
    },
    isStill: function isThere(lastPose) {
      return isLiquidStill(lastPose, goal)
    },
  })
  const isAtRest = isPressed == false && isLiquidStill(pose, goal)
  const isMoving = movesByItself || isDisabled || isAtRest == false

  useLayoutEffect(
    function measureBeforeMoving() {
      if (isMoving) {
        const frame = node.current?.getBoundingClientRect()

        setWidth(frame?.width ?? 0)
      }
    },
    [isMoving],
  )

  function followWidth({ nativeEvent }: LayoutChangeEvent) {
    if (isMoving) {
      setWidth(nativeEvent.layout.width)
    }
  }

  return {
    box: { width, height: plate.height, corner },
    followWidth,
    isMoving,
    node,
    pose,
  }
}

// The drawn body takes the place of the plate, so nothing changes its size.
export function useEmptyLook(plate: ButtonPlate) {
  const design = useDesign()
  let { paddingHorizontal } = plate

  if (plate.borderColor != null) {
    paddingHorizontal += 1
  }

  return {
    backgroundColor: design.transparent,
    borderWidth: 0,
    paddingHorizontal,
  }
}

export function readPressedColor({ plate, isPressed }: LiquidPress): string {
  if (isPressed) {
    return plate.pressedColor
  }

  return plate.color
}

interface TouchedPlate {
  pose: LiquidPose
  plate: ButtonPlate
  touch: PressMovementProps['touch']
  width: number
}

export function findDent({
  pose,
  plate,
  touch,
  width,
}: TouchedPlate): LiquidDent | null {
  const press = pose.springs.press.at

  if (pose.isDisabled || Math.abs(press) < 0.01) {
    return null
  }

  return readDent({
    across: touch?.across ?? width / 2,
    down: touch?.down ?? 0.5,
    press: press * readSize(plate.height),
  })
}

const styles = StyleSheet.create({
  whole: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
  label: {
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '100%',
  },
})
