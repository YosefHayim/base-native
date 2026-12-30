import { useMemo } from 'react'
import { Animated, Platform, StyleSheet, View } from 'react-native'
import Svg, { G, Path } from 'react-native-svg'

import {
  type FlightFrame,
  type FlightPlan,
  NECK_PICTURE,
} from './toast-flight-plan'

export interface FlightColors {
  button: string
  buttonEdge: string
  toast: string
  toastEdge: string
}

interface ToastFlightProps {
  plan: FlightPlan
  // Runs from 0 to the milliseconds of the plan.
  progress: Animated.Value
  colors: FlightColors
  // While it is a drop, nothing of it covers the words of its button.
  isClipped: boolean
}

interface FlightBox {
  left: number
  top: number
  width: number
  height: number
}

interface FlightTrack {
  plan: FlightPlan
  progress: Animated.Value
  box: FlightBox
}

interface FlightBodyProps extends FlightTrack {
  inset: number
  color: string
}

interface FlightNeckProps extends FlightTrack {
  color: string
  edgeColor: string
}

interface NeckFrame {
  path: string
  cell: number
}

type ReadNumber = (frame: FlightFrame) => number

// The liquid between a button and its toast. Every place on the way is known
// before it starts, and only transforms and opacity change. So a phone moves it
// without asking the app for a single picture.
export function ToastFlight({
  plan,
  progress,
  colors,
  isClipped,
}: ToastFlightProps) {
  const box = useMemo(
    function measurePlan() {
      return readFlightBox(plan)
    },
    [plan],
  )
  const toastColorLook = useMemo(
    function changeColor() {
      const { startsAt, endsAt, from, to } = plan.toastColor

      return {
        opacity: progress.interpolate({
          inputRange: [0, startsAt, endsAt, plan.milliseconds],
          outputRange: [from, from, to, to],
        }),
      }
    },
    [plan, progress],
  )
  const track = { plan, progress, box }

  return (
    <View
      aria-hidden={true}
      dir="ltr"
      pointerEvents="none"
      style={[styles.lane, Platform.OS != 'web' && FROM_THE_LEFT]}
    >
      <View
        style={[
          styles.box,
          {
            left: box.left,
            top: box.top,
            width: box.width,
            height: box.height,
          },
          isClipped && styles.clipped,
        ]}
      >
        <FlightBody {...track} color={colors.buttonEdge} inset={0} />
        <FlightNeck
          {...track}
          color={colors.button}
          edgeColor={colors.buttonEdge}
        />
        <FlightBody {...track} color={colors.button} inset={BORDER_WIDTH} />

        {/* Fades in over the color of the button. As one group, or the pieces
        would shine through each other. */}
        <Animated.View style={[StyleSheet.absoluteFill, toastColorLook]}>
          <FlightBody {...track} color={colors.toastEdge} inset={0} />
          <FlightBody {...track} color={colors.toast} inset={BORDER_WIDTH} />
        </Animated.View>
      </View>
    </View>
  )
}

// A box with round corners, made of four circles and two bars. A phone can move
// and stretch those by itself, but not the width of one box.
function FlightBody({ plan, progress, box, inset, color }: FlightBodyProps) {
  const pieceLooks = useMemo(
    function followPlan() {
      function follow(readNumber: ReadNumber) {
        return followFrames(progress, plan.frames, readNumber)
      }

      function readCorner(frame: FlightFrame) {
        return Math.max(frame.corner - inset, 0)
      }

      function lookLikeCircle(readAcross: ReadNumber, readDown: ReadNumber) {
        return {
          transform: [
            { translateX: follow(readAcross) },
            { translateY: follow(readDown) },
            {
              scale: follow(function readScale(frame) {
                return readCorner(frame) / CIRCLE_RADIUS
              }),
            },
          ],
        }
      }

      function lookLikeBar(insetAcross: ReadNumber, insetDown: ReadNumber) {
        return {
          transform: [
            {
              translateX: follow(function readAcross({ left, right }) {
                return (left + right) / 2 - box.left - BAR_SIDE / 2
              }),
            },
            {
              translateY: follow(function readDown({ top, bottom }) {
                return (top + bottom) / 2 - box.top - BAR_SIDE / 2
              }),
            },
            {
              scaleX: follow(function readScale(frame) {
                const width = frame.right - frame.left - insetAcross(frame) * 2

                return Math.max(width, 0) / BAR_SIDE
              }),
            },
            {
              scaleY: follow(function readScale(frame) {
                const height = frame.bottom - frame.top - insetDown(frame) * 2

                return Math.max(height, 0) / BAR_SIDE
              }),
            },
          ],
        }
      }

      function readFirstAcross(frame: FlightFrame) {
        return frame.left + inset + readCorner(frame) - box.left - CIRCLE_RADIUS
      }

      function readLastAcross(frame: FlightFrame) {
        return (
          frame.right - inset - readCorner(frame) - box.left - CIRCLE_RADIUS
        )
      }

      function readFirstDown(frame: FlightFrame) {
        return frame.top + inset + readCorner(frame) - box.top - CIRCLE_RADIUS
      }

      function readLastDown(frame: FlightFrame) {
        return (
          frame.bottom - inset - readCorner(frame) - box.top - CIRCLE_RADIUS
        )
      }

      function readInset() {
        return inset
      }

      function readInsetAndCorner(frame: FlightFrame) {
        return inset + readCorner(frame)
      }

      return {
        circles: [
          lookLikeCircle(readFirstAcross, readFirstDown),
          lookLikeCircle(readLastAcross, readFirstDown),
          lookLikeCircle(readFirstAcross, readLastDown),
          lookLikeCircle(readLastAcross, readLastDown),
        ],
        bars: [
          lookLikeBar(readInset, readInsetAndCorner),
          lookLikeBar(readInsetAndCorner, readInset),
        ],
      }
    },
    [plan, progress, box, inset],
  )

  const colorLook = { backgroundColor: color }

  return (
    <>
      {pieceLooks.circles.map(function drawCircle(circleLook, order) {
        return (
          <Animated.View
            // biome-ignore lint/suspicious/noArrayIndexKey: a body always has the same four corners
            key={`circle-${order}`}
            style={[styles.circle, colorLook, circleLook]}
          />
        )
      })}

      {pieceLooks.bars.map(function drawBar(barLook, order) {
        return (
          <Animated.View
            // biome-ignore lint/suspicious/noArrayIndexKey: a body always has the same two bars
            key={`bar-${order}`}
            style={[styles.bar, colorLook, barLook]}
          />
        )
      })}
    </>
  )
}

// A phone can't bend a shape by itself. So every picture of the neck is drawn
// once, side by side on one sheet, and the sheet is moved behind a small window.
function FlightNeck({
  plan,
  progress,
  box,
  color,
  edgeColor,
}: FlightNeckProps) {
  const neckFrames = useMemo(
    function listNeckFrames() {
      return readNeckFrames(plan)
    },
    [plan],
  )

  const neckLooks = useMemo(
    function followPlan() {
      const milliseconds = plan.frames.map(readMilliseconds)
      const cells = readNeckCells(plan)

      function step(readNumber: (cell: number) => number) {
        return createSteps(progress, milliseconds, cells.map(readNumber))
      }

      return {
        window: {
          transform: [
            {
              translateX: followFrames(
                progress,
                plan.frames,
                function readAcross(frame) {
                  return frame.neckLeft - box.left
                },
              ),
            },
            {
              translateY: followFrames(
                progress,
                plan.frames,
                function readDown(frame) {
                  return frame.neckTop - box.top
                },
              ),
            },
          ],
        },
        sheet: {
          transform: [
            {
              translateX: step(function readAcross(cell) {
                return -readCellPlace(cell).left
              }),
            },
            {
              translateY: step(function readDown(cell) {
                return -readCellPlace(cell).top
              }),
            },
          ],
        },
      }
    },
    [plan, progress, box],
  )

  const rows = Math.ceil((neckFrames.length + 1) / CELLS_IN_ROW)
  const sheetSize = {
    width: CELLS_IN_ROW * (NECK_PICTURE.width + CELL_GAP),
    height: rows * (NECK_PICTURE.height + CELL_GAP),
  }

  return (
    <Animated.View style={[styles.neckWindow, neckLooks.window]}>
      <Animated.View style={[styles.box, sheetSize, neckLooks.sheet]}>
        <Svg {...sheetSize}>
          {neckFrames.map(function drawNeckFrame({ path, cell }) {
            const { left, top } = readCellPlace(cell)

            return (
              <G key={cell} x={left} y={top}>
                <Path
                  d={path}
                  fill={edgeColor}
                  stroke={edgeColor}
                  strokeWidth={BORDER_WIDTH}
                />
                <Path d={path} fill={color} />
              </G>
            )
          })}
        </Svg>
      </Animated.View>
    </Animated.View>
  )
}

const BORDER_WIDTH = 1
const CIRCLE_RADIUS = 16
const BAR_SIDE = 100
const ROOM_AROUND = 40
const CELLS_IN_ROW = 8
// Or a line of one picture would show at the edge of the next.
const CELL_GAP = 4
const FROM_THE_LEFT = { direction: 'ltr' } as const

function readMilliseconds(frame: FlightFrame): number {
  return frame.milliseconds
}

function readFlightBox(plan: FlightPlan): FlightBox {
  const lefts = plan.frames.map(function readLeft(frame) {
    return frame.left
  })
  const rights = plan.frames.map(function readRight(frame) {
    return frame.right
  })
  const tops = plan.frames.map(function readTop(frame) {
    return frame.top
  })
  const bottoms = plan.frames.map(function readBottom(frame) {
    return frame.bottom
  })

  const left = Math.min(...lefts) - ROOM_AROUND
  const right = Math.max(...rights) + ROOM_AROUND
  let top = Math.min(...tops) - ROOM_AROUND
  let bottom = Math.max(...bottoms) + ROOM_AROUND

  if (plan.isButtonBelow) {
    bottom = plan.buttonLine
  } else {
    top = plan.buttonLine
  }

  return { left, top, width: right - left, height: bottom - top }
}

function readNeckFrames({ frames }: FlightPlan): NeckFrame[] {
  const paths = frames.flatMap(function listPath({ neck }) {
    if (neck == null || neck == '') {
      return []
    }

    return [neck]
  })

  return paths.map(function placeInSheet(path, cell) {
    return { path, cell }
  })
}

// Which picture belongs to each moment. The one after the last is empty.
function readNeckCells(plan: FlightPlan): number[] {
  const emptyCell = readNeckFrames(plan).length
  let nextCell = 0

  return plan.frames.map(function readCell({ neck }) {
    if (neck == null || neck == '') {
      return emptyCell
    }

    nextCell += 1

    return nextCell - 1
  })
}

function readCellPlace(cell: number) {
  const row = Math.floor(cell / CELLS_IN_ROW)
  const column = cell % CELLS_IN_ROW

  return {
    left: column * (NECK_PICTURE.width + CELL_GAP),
    top: row * (NECK_PICTURE.height + CELL_GAP),
  }
}

// Passes softly from one place to the next. While the neck holds on to the button
// it goes in the steps of the neck, or the drop would leave its neck behind.
function followFrames(
  progress: Animated.Value,
  frames: readonly FlightFrame[],
  readNumber: ReadNumber,
) {
  const inputRange: number[] = []
  const outputRange: number[] = []

  for (const [order, frame] of frames.entries()) {
    const nextFrame = frames[order + 1] ?? frame
    let numberBeforeNext = readNumber(nextFrame)

    if (frame.isHeld) {
      numberBeforeNext = readNumber(frame)
    }

    inputRange.push(
      frame.milliseconds,
      Math.max(nextFrame.milliseconds - 0.01, frame.milliseconds),
    )
    outputRange.push(readNumber(frame), numberBeforeNext)
  }

  return progress.interpolate({ inputRange, outputRange })
}

// Jumps from one number to the next instead of passing through what is between.
function createSteps(
  progress: Animated.Value,
  milliseconds: readonly number[],
  numbers: readonly number[],
) {
  const inputRange: number[] = []
  const outputRange: number[] = []

  for (const [order, number] of numbers.entries()) {
    const startsAt = milliseconds[order] ?? 0
    const nextStartsAt = milliseconds[order + 1] ?? startsAt + 1

    inputRange.push(startsAt, nextStartsAt - 0.01)
    outputRange.push(number, number)
  }

  return progress.interpolate({ inputRange, outputRange })
}

const styles = StyleSheet.create({
  // Its corner is the one of the toast, inside the border of the plate.
  lane: {
    position: 'absolute',
    top: -BORDER_WIDTH,
    bottom: -BORDER_WIDTH,
    start: -BORDER_WIDTH,
    end: -BORDER_WIDTH,
  },
  box: {
    position: 'absolute',
  },
  clipped: {
    overflow: 'hidden',
  },
  circle: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: CIRCLE_RADIUS * 2,
    height: CIRCLE_RADIUS * 2,
    borderRadius: CIRCLE_RADIUS,
  },
  bar: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: BAR_SIDE,
    height: BAR_SIDE,
  },
  neckWindow: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: NECK_PICTURE.width,
    height: NECK_PICTURE.height,
    overflow: 'hidden',
  },
})
