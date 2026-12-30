import { useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, G, Line, Rect } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { listZeros, useGlide } from '../hooks/use-glide'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { MISSING_AMOUNT, writeKnownAmount } from './chart-amounts'
import { ChartHeading } from './chart-heading'
import { ReadingArea } from './chart-reading'
import { type PlotSize, readAmountX } from './chart-scale'
import { ChartSwatch } from './chart-swatch'
import { guessWidth } from './chart-window'
import {
  describeGoalMoment,
  type Goal,
  type MeasuredGoal,
  measureGoals,
  mixGoalMoments,
  placeGoalBar,
  writeGoalShare,
} from './goal-bar-measures'
import { useChartReader } from './use-chart-reader'

export type { Goal } from './goal-bar-measures'

export interface GoalBarWords {
  now: string
  goal: string
  left: string
  over: string
  earlier: string
  noGoal: string
  empty: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    goalBar: GoalBarWords
  }
}

interface GoalBarProps {
  label: string
  goals: readonly Goal[]
  // Gets the name of the row too, because rows may have different units.
  formatValue?: (amount: number, goalName: string) => string
  color?: string
  words?: Partial<GoalBarWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface GoalFrameProps {
  label: string
  goals: readonly MeasuredGoal[]
  formatValue: (amount: number, goalName: string) => string
  color: string
  words: GoalBarWords
}

interface GoalRowsProps {
  goals: readonly MeasuredGoal[]
  color: string
  width: number
  isInRows: boolean
}

const CAPTION_HEIGHT = 18
const BAR_HEIGHT = 12
const ROW_HEIGHT = 56
const SINGLE_ROW_HEIGHT = 44
const GOAL_LINE_REACH = 4
const GOAL_LINE_WIDTH = 2
const EARLIER_RADIUS = 3.5
const PLOT_SIDE_PAD = 4
const TRACK_STRENGTH = 0.2
const EMPTY_HEIGHT = 120
const FIGURE_COUNT = 4
// How far before the end a bar that is too long shows its cut.
const CUT_DISTANCE = 12
// The plate behind the row that is read reaches a little past its words.
const PLATE_MARGIN = 8

const englishWords = {
  now: 'Now',
  goal: 'Goal',
  left: 'To go',
  over: 'Over the goal',
  earlier: 'Earlier',
  noGoal: 'No goal yet',
  empty: 'No goals yet',
}

export function GoalBar({
  label,
  goals,
  formatValue = String,
  color,
  words,
  style,
  entrance,
}: GoalBarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const shownWords = useWords('goalBar', englishWords, words)

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      {goals.length == 0 && (
        <View accessibilityLabel={label} role="group" style={styles.empty}>
          <Text style={styles.emptyWords}>{shownWords.empty}</Text>
        </View>
      )}

      {goals.length > 0 && (
        <GoalFrame
          color={color ?? design.primaryInk}
          formatValue={formatValue}
          goals={measureGoals(goals)}
          label={label}
          words={shownWords}
        />
      )}
    </Entrance>
  )
}

function GoalFrame({
  label,
  goals,
  formatValue,
  color,
  words,
}: GoalFrameProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const isInRows = goals.length > 1
  const rowHeight = readRowHeight(isInRows)

  const hasEarlier = goals.some(function knowsEarlier({ earlier }) {
    return earlier != null
  })

  const { slot, setSlot, readerProps } = useChartReader({
    slotCount: goals.length,
    startSlot: 0,
    isRightToLeft,
    label,
    writeSlot: writeRow,
  })

  function writeAmount(amount: number, goalName: string) {
    return writeKnownAmount(amount, function writeOfGoal(knownAmount) {
      return formatValue(knownAmount, goalName)
    })
  }

  function writeShare({ hasGoal, share }: MeasuredGoal) {
    if (hasGoal == false) {
      return words.noGoal
    }

    if (share == null) {
      return MISSING_AMOUNT
    }

    return writeGoalShare(share)
  }

  // How far it is to the goal, or how far past it.
  function describeDistance(goal: MeasuredGoal) {
    if (goal.share == null) {
      return { name: words.left, written: MISSING_AMOUNT }
    }

    if (goal.over > 0) {
      return { name: words.over, written: formatValue(goal.over, goal.name) }
    }

    return { name: words.left, written: formatValue(goal.left, goal.name) }
  }

  function writeEarlier({ name, earlier }: MeasuredGoal) {
    if (earlier == null) {
      return MISSING_AMOUNT
    }

    return writeAmount(earlier, name)
  }

  // One row with an earlier number gives every row a place for it.
  function listEarlierFigure(goal: MeasuredGoal) {
    if (hasEarlier == false) {
      return []
    }

    return [
      {
        name: words.earlier,
        written: writeEarlier(goal),
        mark: <View style={styles.earlierSign} />,
      },
    ]
  }

  function writeGoal(goal: MeasuredGoal) {
    if (goal.hasGoal == false) {
      return MISSING_AMOUNT
    }

    return formatValue(goal.goal, goal.name)
  }

  function writeRow(spokenSlot: number) {
    const goal = goals[spokenSlot]

    if (goal == null) {
      return ''
    }

    const spokenFigures = [writeShare(goal)]

    if (Number.isFinite(goal.amount)) {
      const amount = formatValue(goal.amount, goal.name)

      spokenFigures.push(`${words.now} ${amount}`)
    }

    if (goal.hasGoal) {
      spokenFigures.push(`${words.goal} ${writeGoal(goal)}`)
    }

    if (goal.share != null) {
      const distance = describeDistance(goal)

      spokenFigures.push(`${distance.name} ${distance.written}`)
    }

    if (goal.earlier != null && Number.isFinite(goal.earlier)) {
      const earlier = formatValue(goal.earlier, goal.name)

      spokenFigures.push(`${words.earlier} ${earlier}`)
    }

    return `${goal.name}: ${spokenFigures.join(', ')}`
  }

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  // Asked once for all rows, so nothing jumps from one row to the next.
  const writtenAmounts = goals.flatMap(function writeAmounts(goal) {
    return [
      writeAmount(goal.amount, goal.name),
      writeAmount(goal.goal, goal.name),
      writeAmount(goal.earlier ?? 0, goal.name),
    ]
  })
  const widestFigure = Math.max(
    guessWidth(words.left),
    guessWidth(words.over),
    ...writtenAmounts.map(guessWidth),
  )
  const figureRoom = widestFigure + design.dialogGap
  const isInPairs = figureRoom * FIGURE_COUNT > width

  const shownGoal = goals[slot ?? 0]

  return (
    <View {...readerProps} onLayout={measureWidth} style={styles.frame}>
      {shownGoal != null && (
        <ChartHeading
          figures={[
            {
              name: words.now,
              written: writeAmount(shownGoal.amount, shownGoal.name),
              mark: <ChartSwatch color={color} seriesIndex={0} />,
            },
            {
              name: words.goal,
              written: writeGoal(shownGoal),
              mark: <View style={styles.goalSign} />,
            },
            describeDistance(shownGoal),
            ...listEarlierFigure(shownGoal),
          ]}
          isInPairs={isInPairs}
          mainFigure={writeShare(shownGoal)}
          place={shownGoal.name}
        />
      )}

      <View style={{ height: goals.length * rowHeight }}>
        {isInRows && slot != null && (
          <View style={[styles.plate, { top: slot * rowHeight }]} />
        )}

        {width > 0 && (
          <View
            aria-hidden={true}
            style={[styles.drawing, isRightToLeft && styles.mirrored]}
          >
            <GoalRows
              color={color}
              goals={goals}
              isInRows={isInRows}
              width={width + PLOT_SIDE_PAD * 2}
            />
          </View>
        )}

        {isInRows &&
          goals.map(function showCaption(goal, index) {
            const captionName = `caption-${index}`

            return (
              <View key={captionName} style={styles.captionRow}>
                <View style={styles.caption}>
                  <Text numberOfLines={1} style={styles.name}>
                    {goal.name}
                  </Text>
                  <Text style={styles.share}>{writeShare(goal)}</Text>
                </View>
              </View>
            )
          })}

        <ReadingArea
          axis="horizontal"
          isRightToLeft={isRightToLeft}
          onSlotChange={setSlot}
          size={{ width, height: goals.length * rowHeight, pad: 0, peak: 1 }}
          slotCount={goals.length}
        />
      </View>
    </View>
  )
}

function readRowHeight(isInRows: boolean): number {
  if (isInRows) {
    return ROW_HEIGHT
  }

  return SINGLE_ROW_HEIGHT
}

function GoalRows({ goals, color, width, isInRows }: GoalRowsProps) {
  const design = useDesign()
  const rowHeight = readRowHeight(isInRows)
  const target = describeGoalMoment(goals)
  const moment = useGlide({
    start: { ...target, shares: listZeros(target.shares) },
    target,
    mix: mixGoalMoments,
  })
  const height = goals.length * rowHeight
  const size: PlotSize = {
    width,
    height,
    pad: PLOT_SIDE_PAD,
    peak: moment.peak,
    floor: moment.floor,
  }
  let barTop = (rowHeight - BAR_HEIGHT) / 2

  if (isInRows) {
    barTop += CAPTION_HEIGHT / 2
  }

  return (
    <Svg height={height} width={width}>
      {goals.map(function showGoal(goal, index) {
        const rowName = `goal-${index}`
        const top = index * rowHeight + barTop
        const middle = top + BAR_HEIGHT / 2
        const share = moment.shares[index] ?? 0
        const bar = placeGoalBar({ share, top, height: BAR_HEIGHT, size })
        const track = placeGoalBar({ share: 1, top, height: BAR_HEIGHT, size })
        const goalLine = readAmountX(1, size)
        const earlierBar = placeGoalBar({
          share: moment.earlierShares[index] ?? 0,
          top,
          height: BAR_HEIGHT,
          size,
        })
        let earlierPlace = earlierBar.x + earlierBar.width
        let cutPlace = bar.x + bar.width - CUT_DISTANCE

        // A number below zero lies on the other side of the zero line.
        if ((goal.earlierShare ?? 0) < 0) {
          earlierPlace = earlierBar.x
        }

        if (share < 0) {
          cutPlace = bar.x + CUT_DISTANCE
        }

        return (
          <G key={rowName}>
            <Rect
              fill={design.mutedForeground}
              fillOpacity={TRACK_STRENGTH}
              height={BAR_HEIGHT}
              width={track.width}
              x={track.x}
              y={top}
            />
            <Rect
              fill={color}
              height={BAR_HEIGHT}
              width={bar.width}
              x={bar.x}
              y={top}
            />

            {bar.isCut && (
              <Line
                stroke={design.background}
                strokeWidth={3}
                x1={cutPlace - 3}
                x2={cutPlace + 3}
                y1={top + BAR_HEIGHT + 1}
                y2={top - 1}
              />
            )}

            {goal.hasGoal && (
              <>
                <Rect
                  fill={design.background}
                  height={BAR_HEIGHT}
                  width={GOAL_LINE_WIDTH + 4}
                  x={goalLine - GOAL_LINE_WIDTH / 2 - 2}
                  y={top}
                />
                <Rect
                  fill={design.foreground}
                  height={BAR_HEIGHT + GOAL_LINE_REACH * 2}
                  width={GOAL_LINE_WIDTH}
                  x={goalLine - GOAL_LINE_WIDTH / 2}
                  y={top - GOAL_LINE_REACH}
                />
              </>
            )}

            {goal.earlierShare != null && (
              <Circle
                cx={earlierPlace}
                cy={middle}
                fill={design.background}
                r={EARLIER_RADIUS}
                stroke={design.mutedForeground}
                strokeWidth={2}
              />
            )}
          </G>
        )
      })}
    </Svg>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    empty: {
      minHeight: EMPTY_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyWords: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    frame: {
      width: '100%',
      gap: design.dialogGap,
      borderRadius: design.radiusMedium,
    },
    goalSign: {
      width: GOAL_LINE_WIDTH,
      height: 12,
      backgroundColor: design.foreground,
    },
    earlierSign: {
      width: 9,
      height: 9,
      borderWidth: 2,
      borderRadius: 4.5,
      borderColor: design.mutedForeground,
    },
    plate: {
      position: 'absolute',
      start: -PLATE_MARGIN,
      end: -PLATE_MARGIN,
      height: ROW_HEIGHT,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    drawing: {
      position: 'absolute',
      top: 0,
      // The bars start on the same line as the words above them.
      start: -PLOT_SIDE_PAD,
      end: -PLOT_SIDE_PAD,
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    captionRow: {
      height: ROW_HEIGHT,
      paddingTop: 7,
    },
    caption: {
      height: CAPTION_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: design.dialogGap,
    },
    name: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    share: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      writingDirection: 'ltr',
    },
  })

  return styles
}

prepareStyles(createStyles)
