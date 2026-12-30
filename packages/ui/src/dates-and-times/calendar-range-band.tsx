import { type ReactNode, useLayoutEffect } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useMovingPose } from '../hooks/use-moving-pose'
import {
  createRestingRange,
  isRangeStill,
  listTouchedDays,
  moveRange,
  type RangePose,
  type RangeStretch,
  splitIntoWeeks,
  type WeekPiece,
} from './calendar-range-places'

interface CalendarRangeBandProps {
  goal: RangeStretch
  shownDays: RangeStretch
  weekGap: number
  onGrowingChange: (isGrowing: boolean) => void
  // One day of the grid in the color it has on a chosen day.
  showDayOnMark: (place: number) => ReactNode
}

// The colors of a range while it grows or shrinks. At rest the days draw them.
export function CalendarRangeBand({
  goal,
  shownDays,
  weekGap,
  onGrowingChange,
  showDayOnMark,
}: CalendarRangeBandProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const daySide = design.controlHeight

  const pose = useMovingPose<RangePose>({
    restingPose: createRestingRange(goal),
    movePose: function moveToGoal({ pose: lastPose, seconds }) {
      return moveRange({ pose: lastPose, goal, seconds })
    },
    isStill: function isAtGoal(lastPose) {
      return isRangeStill(lastPose, goal)
    },
  })

  const isGrowing = isRangeStill(pose, goal) == false
  const start = pose.start.at
  const end = Math.max(pose.end.at, start + 1)

  useLayoutEffect(
    function tellTheDays() {
      onGrowingChange(isGrowing)
    },
    [isGrowing, onGrowingChange],
  )

  if (isGrowing == false) {
    return null
  }

  function pickPieceLook(piece: WeekPiece, stretch: RangeStretch) {
    const place: ViewStyle = {
      top: (piece.week + 1) * (daySide + weekGap),
      start: piece.start * daySide,
      width: piece.length * daySide,
      height: daySide,
    }

    return [
      styles.piece,
      piece.hasStart && stretch.start == start && styles.roundStart,
      piece.hasEnd && stretch.end == end && styles.roundEnd,
      place,
    ]
  }

  function showBand() {
    const wholeRange = { start, end }

    return splitIntoWeeks(wholeRange, shownDays).map(function showWeek(piece) {
      return (
        <View
          key={piece.week}
          style={[styles.days, pickPieceLook(piece, wholeRange)]}
        />
      )
    })
  }

  // The day under an end shows on it in light, cut off at its edge.
  function showEnd(stretch: RangeStretch) {
    return splitIntoWeeks(stretch, shownDays).map(function showPart(piece) {
      return (
        <View
          key={piece.week}
          style={[styles.lastDay, pickPieceLook(piece, stretch)]}
        >
          {listTouchedDays(piece).map(function showDay({ place, start: left }) {
            return (
              <View
                key={place}
                style={[styles.piece, { start: left * daySide }]}
              >
                {showDayOnMark(place)}
              </View>
            )
          })}
        </View>
      )
    })
  }

  return (
    <>
      <View aria-hidden={true} pointerEvents="none" style={styles.band}>
        {showBand()}
      </View>

      <View
        aria-hidden={true}
        pointerEvents="none"
        style={[styles.band, styles.aboveTheDays]}
      >
        <View style={styles.band}>{showEnd({ start, end: start + 1 })}</View>
        <View style={styles.band}>{showEnd({ start: end - 1, end })}</View>
      </View>
    </>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    band: {
      ...StyleSheet.absoluteFill,
    },
    aboveTheDays: {
      zIndex: 1,
    },
    piece: {
      position: 'absolute',
    },
    days: {
      backgroundColor: design.secondary,
    },
    lastDay: {
      backgroundColor: design.primary,
      overflow: 'hidden',
    },
    roundStart: {
      borderStartStartRadius: design.radiusMedium,
      borderEndStartRadius: design.radiusMedium,
    },
    roundEnd: {
      borderStartEndRadius: design.radiusMedium,
      borderEndEndRadius: design.radiusMedium,
    },
  })

  return styles
}

prepareStyles(createStyles)
