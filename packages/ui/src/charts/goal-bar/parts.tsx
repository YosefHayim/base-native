// How a goal bar works. How it looks is in goal-bar.tsx.
import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { G } from 'react-native-svg'

import { useDesign } from '../../design/design-provider'
import { listZeros, useGlide } from '../../hooks/use-glide'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { MISSING_AMOUNT, writeKnownAmount } from '../chart/amounts'
import { ChartHeading } from '../chart/heading'
import { ReadingArea } from '../chart/reading'
import { type PlotSize, readAmountX } from '../chart/scale'
import { ChartSwatch } from '../chart/swatch'
import { guessWidth } from '../chart/window'
import { useChartReader } from '../use-chart-reader'
import {
  describeGoalMoment,
  type Goal,
  type MeasuredGoal,
  measureGoals,
  mixGoalMoments,
  placeGoalBar,
  writeGoalShare,
} from './measures'
import { englishWords, type GoalBarWords } from './words'

export interface GoalBarProps {
  label: string
  goals: readonly Goal[]
  // Gets the name of the row too, because rows may have different units.
  formatValue?: (amount: number, goalName: string) => string
  color?: string
  words?: Partial<GoalBarWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// The measures of the drawing that change what it looks like.
export interface GoalBarMeasures {
  captionHeight: number
  barHeight: number
  // The height of a row among others, and of a row that stands alone.
  rowHeight: number
  singleRowHeight: number
  // The room left and right of the bars, for what reaches past them.
  sidePad: number
  // How far before its end a bar that is too long shows its cut.
  cutDistance: number
}

// Where everything of one row is drawn.
export interface GoalRowPlaces {
  top: number
  middle: number
  barX: number
  barWidth: number
  trackX: number
  trackWidth: number
  // A bar that is too long for the drawing is cut, at this place.
  isCut: boolean
  cutX: number
  hasGoal: boolean
  goalX: number
  // Where the earlier number lies, if the row knows one.
  earlierX: number | null
}

export interface GoalBarStyles {
  box: StyleProp<ViewStyle>
  empty: StyleProp<ViewStyle>
  emptyWords: StyleProp<TextStyle>
  frame: StyleProp<ViewStyle>
  goalSign: StyleProp<ViewStyle>
  earlierSign: StyleProp<ViewStyle>
  plate: StyleProp<ViewStyle>
  drawing: StyleProp<ViewStyle>
  mirrored: StyleProp<ViewStyle>
  captionRow: StyleProp<ViewStyle>
}

interface GoalBarRootProps extends GoalBarProps {
  measures: GoalBarMeasures
  look: GoalBarStyles
  renderCaption: (name: string, share: string) => ReactNode
  renderRow: (row: GoalRowPlaces, color: string) => ReactNode
}

interface GoalFrameProps
  extends Pick<
    GoalBarRootProps,
    'label' | 'measures' | 'look' | 'renderCaption' | 'renderRow'
  > {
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
  measures: GoalBarMeasures
  renderRow: (row: GoalRowPlaces, color: string) => ReactNode
}

const FIGURE_COUNT = 4

export function GoalBarRoot({
  label,
  goals,
  formatValue = String,
  color,
  words,
  entrance,
  measures,
  look,
  renderCaption,
  renderRow,
}: GoalBarRootProps) {
  const design = useDesign()
  const shownWords = useWords('goalBar', englishWords, words)

  return (
    <Entrance preset={entrance} style={look.box}>
      {goals.length == 0 && (
        <View accessibilityLabel={label} role="group" style={look.empty}>
          <Text style={look.emptyWords}>{shownWords.empty}</Text>
        </View>
      )}

      {goals.length > 0 && (
        <GoalFrame
          color={color ?? design.primaryInk}
          formatValue={formatValue}
          goals={measureGoals(goals)}
          label={label}
          look={look}
          measures={measures}
          renderCaption={renderCaption}
          renderRow={renderRow}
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
  measures,
  look,
  renderCaption,
  renderRow,
}: GoalFrameProps) {
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const isInRows = goals.length > 1
  const rowHeight = readRowHeight(isInRows, measures)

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
        mark: <View style={look.earlierSign} />,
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
    <View {...readerProps} onLayout={measureWidth} style={look.frame}>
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
              mark: <View style={look.goalSign} />,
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
          <View style={[look.plate, { top: slot * rowHeight }]} />
        )}

        {width > 0 && (
          <View
            aria-hidden={true}
            style={[look.drawing, isRightToLeft && look.mirrored]}
          >
            <GoalRows
              color={color}
              goals={goals}
              isInRows={isInRows}
              measures={measures}
              renderRow={renderRow}
              width={width + measures.sidePad * 2}
            />
          </View>
        )}

        {isInRows &&
          goals.map(function showCaption(goal, index) {
            const captionName = `caption-${index}`

            return (
              <View key={captionName} style={look.captionRow}>
                {renderCaption(goal.name, writeShare(goal))}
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

function readRowHeight(isInRows: boolean, measures: GoalBarMeasures): number {
  if (isInRows) {
    return measures.rowHeight
  }

  return measures.singleRowHeight
}

function GoalRows({
  goals,
  color,
  width,
  isInRows,
  measures,
  renderRow,
}: GoalRowsProps) {
  const { barHeight, captionHeight, cutDistance, sidePad } = measures
  const rowHeight = readRowHeight(isInRows, measures)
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
    pad: sidePad,
    peak: moment.peak,
    floor: moment.floor,
  }
  let barTop = (rowHeight - barHeight) / 2

  if (isInRows) {
    barTop += captionHeight / 2
  }

  return (
    <Svg height={height} width={width}>
      {goals.map(function showGoal(goal, index) {
        const rowName = `goal-${index}`
        const top = index * rowHeight + barTop
        const share = moment.shares[index] ?? 0
        const bar = placeGoalBar({ share, top, height: barHeight, size })
        const track = placeGoalBar({ share: 1, top, height: barHeight, size })
        const earlierBar = placeGoalBar({
          share: moment.earlierShares[index] ?? 0,
          top,
          height: barHeight,
          size,
        })
        let earlierX = earlierBar.x + earlierBar.width
        let cutX = bar.x + bar.width - cutDistance

        // A number below zero lies on the other side of the zero line.
        if ((goal.earlierShare ?? 0) < 0) {
          earlierX = earlierBar.x
        }

        if (share < 0) {
          cutX = bar.x + cutDistance
        }

        let shownEarlierX: number | null = earlierX

        if (goal.earlierShare == null) {
          shownEarlierX = null
        }

        const places = {
          top,
          middle: top + barHeight / 2,
          barX: bar.x,
          barWidth: bar.width,
          trackX: track.x,
          trackWidth: track.width,
          isCut: bar.isCut,
          cutX,
          hasGoal: goal.hasGoal,
          goalX: readAmountX(1, size),
          earlierX: shownEarlierX,
        }

        return <G key={rowName}>{renderRow(places, color)}</G>
      })}
    </Svg>
  )
}
