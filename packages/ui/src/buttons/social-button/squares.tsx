import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Rect } from 'react-native-svg'

import { followClock, useLoadingClock } from './social-button-clock'
import { type LoadingSceneProps, PlateSurface } from './social-button-light'
import { easeShare, measurePassed } from './social-button-path'

interface DaySquare {
  id: string
  group: number
  across: number
  down: number
  level: number
  visibility: number
}

interface SquaresPlan {
  width: number
  height: number
  contentWidth: number
  // From the left. Without it the words stand in the middle of the button.
  contentMiddle?: number
}

interface SquarePlace {
  across: number
  down: number
  plate: SquaresPlan
}

// The squares of a year of work fill in behind the words.
export function SquaresEffect({
  width,
  height,
  radius,
  paint,
  contentWidth,
  contentMiddle,
}: LoadingSceneProps) {
  const clock = useLoadingClock({ milliseconds: 4200, stillAt: 0.66 })
  const squares = planDaySquares({
    width,
    height,
    contentWidth,
    contentMiddle,
  })

  function showSquare({ id, across, down, level, visibility }: DaySquare) {
    return (
      <Rect
        fill={WORK_GREEN}
        height={SQUARE_SIDE}
        key={id}
        opacity={level * visibility}
        rx={2}
        width={SQUARE_SIDE}
        x={across}
        y={down}
      />
    )
  }

  function showEmptySquare({ id, across, down, visibility }: DaySquare) {
    return (
      <Rect
        fill={paint.shade}
        height={SQUARE_SIDE}
        key={id}
        opacity={visibility * 0.07}
        rx={2}
        width={SQUARE_SIDE}
        x={across}
        y={down}
      />
    )
  }

  function showGroup(group: number) {
    const start = (group / GROUPS.length) * 0.5

    function measureStrength(share: number) {
      const filled = measurePassed({ share, from: start, to: start + 0.16 })

      const cleared = measurePassed({
        share,
        from: start * 0.5 + 0.72,
        to: start * 0.5 + 0.74 + 0.01 * GROUPS.length,
      })

      return easeShare(filled) * (1 - easeShare(cleared))
    }

    const groupSquares = squares.filter(function isInGroup(square) {
      return square.group == group
    })

    return (
      <Animated.View
        key={group}
        style={[styles.layer, { opacity: followClock(clock, measureStrength) }]}
      >
        <Svg height={height} width={width}>
          {groupSquares.map(showSquare)}
        </Svg>
      </Animated.View>
    )
  }

  return (
    <PlateSurface paint={paint} radius={radius}>
      <View style={styles.layer}>
        <Svg height={height} width={width}>
          {squares.map(showEmptySquare)}
        </Svg>
      </View>

      {GROUPS.map(showGroup)}
    </PlateSurface>
  )
}

// GitHub's own green. White words and black words are both readable on it.
export const WORK_GREEN = '#238636'

const SQUARE_SIDE = 6.5
const SQUARE_STEP = 9
const CONTENT_HEIGHT = 20
const LONGEST_FADE = 34
const GROUPS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
const LEVELS = [0.35, 0.95, 0.6, 0, 0.8, 0.45, 0.95, 0.25, 0.7, 0, 0.5]

// The groups follow each other from the start to the end, but a few squares
// come early or late, as real days do.
export function planDaySquares(plate: SquaresPlan): DaySquare[] {
  const { width, height } = plate
  const gap = SQUARE_STEP - SQUARE_SIDE
  const columnCount = Math.floor((width - gap) / SQUARE_STEP)
  const rowCount = Math.floor((height - gap) / SQUARE_STEP)
  const firstAcross = (width - columnCount * SQUARE_STEP + gap) / 2
  const firstDown = (height - rowCount * SQUARE_STEP + gap) / 2
  const squareCount = columnCount * rowCount

  return Array.from(
    { length: squareCount },
    function planSquare(_unused, squareNumber) {
      const column = Math.floor(squareNumber / rowCount)
      const row = squareNumber % rowCount
      const scatter = (column * 5 + row * 7) % 4
      const progress = Math.floor((column / columnCount) * (GROUPS.length - 3))
      const day = column * 3 + row * 8 + column * row
      const level = LEVELS[day % LEVELS.length] ?? 0
      const across = firstAcross + column * SQUARE_STEP
      const down = firstDown + row * SQUARE_STEP

      const visibility = measureQuietness({
        across: across + SQUARE_SIDE / 2,
        down: down + SQUARE_SIDE / 2,
        plate,
      })

      return {
        id: `${column}-${row}`,
        group: progress + scatter,
        across,
        down,
        level,
        visibility,
      }
    },
  )
}

// The logo and the words stand on a calm plate: 0 behind them, 1 far from them.
function measureQuietness({ across, down, plate }: SquarePlace): number {
  const { width, height, contentWidth, contentMiddle = width / 2 } = plate
  const beside = Math.abs(across - contentMiddle) - contentWidth / 2
  const aboveOrBelow = Math.abs(down - height / 2) - CONTENT_HEIGHT / 2

  const distance = Math.hypot(Math.max(0, beside), Math.max(0, aboveOrBelow))

  const room = (width - contentWidth) / 2
  const fadeLength = Math.min(LONGEST_FADE, room * 0.5)

  return easeShare(measurePassed({ share: distance, from: 1, to: fadeLength }))
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
  },
})
