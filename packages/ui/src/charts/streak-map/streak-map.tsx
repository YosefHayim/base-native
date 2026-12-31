import { StyleSheet, View, type ViewStyle } from 'react-native'

import { readDayKey } from '../dates-and-times/week-strip-days'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  StreakDayPress,
  type StreakMapProps,
  StreakMapReader,
  useStreakMap,
} from './streak-map-parts'
import { pickStep } from './streak-map-weeks'

const SQUARE_SIDES = { sm: 10, md: 14, lg: 18 }
const GAP = 3
const NAMES_WIDTH = 30
// How much of the brand each step holds, from a little to the most.
const STEP_STRENGTHS = [0.2, 0.36, 0.52, 0.72, 1]
// Room around the squares for the focus ring and the chosen day's ring.
const MAP_ROOM = 4
const WEEKDAY_ROWS = [0, 1, 2, 3, 4, 5, 6]
// One amount for each step, so the key shows every step once.
const LEGEND_AMOUNTS = [0, 1, 2, 3, 4, 5]
const LEGEND_LEVELS = [2, 3, 4, 5]
const LEGEND_SIDE = 10

export function StreakMap(settings: StreakMapProps) {
  const { size = 'md', style } = settings
  const styles = useStyles(createStyles)
  const map = useStreakMap(settings, {
    squareSide: SQUARE_SIDES[size],
    gap: GAP,
    namesWidth: NAMES_WIDTH,
    mapRoom: MAP_ROOM,
  })
  const cellPlace = { width: map.cellSide, height: map.cellSide }

  return (
    <View onLayout={map.rememberWidth} style={[styles.frame, style]}>
      <StreakMapReader
        gridStyle={styles.map}
        map={map}
        style={[styles.map, styles.focusable]}
      >
        <View style={styles.weekdays}>
          <View style={styles.monthSlot} />

          {WEEKDAY_ROWS.map(function showWeekday(row) {
            return (
              <View
                key={row}
                style={[styles.weekday, { height: map.cellSide }]}
              >
                <Text numberOfLines={1} style={styles.axisName}>
                  {map.writeWeekday(row)}
                </Text>
              </View>
            )
          })}
        </View>

        {map.shownWeeks.map(function showWeek(week, column) {
          const monthName = map.writeMonth(column)

          return (
            <View key={week.key} style={{ width: map.cellSide }}>
              <View style={styles.monthSlot}>
                {monthName != null && (
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.axisName,
                      styles.monthName,
                      column > map.shownWeeks.length - 3 &&
                        styles.lastMonthName,
                    ]}
                  >
                    {monthName}
                  </Text>
                )}
              </View>

              {week.days.map(function showDay(day, row) {
                if (day == null) {
                  // biome-ignore lint/suspicious/noArrayIndexKey: the place in the week is the weekday
                  return <View key={row} style={cellPlace} />
                }

                const dayKey = readDayKey(day)

                return (
                  <StreakDayPress
                    day={day}
                    // biome-ignore lint/suspicious/noArrayIndexKey: the place in the week is the weekday
                    key={row}
                    map={map}
                    row={row}
                    style={[styles.cell, cellPlace]}
                  >
                    <Square
                      amount={map.days[dayKey]}
                      isChosen={dayKey == map.chosenKey}
                      levels={map.stepLevels}
                      side={map.side}
                    />
                  </StreakDayPress>
                )
              })}
            </View>
          )
        })}
      </StreakMapReader>

      <View style={styles.footer}>
        <Text style={styles.line}>{map.line}</Text>

        <View style={styles.legend}>
          <Text style={styles.axisName}>{map.words.lessActivity}</Text>
          {LEGEND_AMOUNTS.map(function showStep(amount) {
            return (
              <Square
                amount={amount}
                key={amount}
                levels={LEGEND_LEVELS}
                side={LEGEND_SIDE}
              />
            )
          })}
          <Text style={styles.axisName}>{map.words.moreActivity}</Text>
        </View>
      </View>
    </View>
  )
}

interface SquareProps {
  side: number
  amount: number | undefined
  levels: readonly number[]
  isChosen?: boolean
}

// A missing amount is an outline; zero is a filled, quiet square.
function Square({ side, amount, levels, isChosen = false }: SquareProps) {
  const styles = useStyles(createStyles)
  const corner = { width: side, height: side, borderRadius: side * 0.28 }
  let ground: ViewStyle = styles.missing
  let ink = null

  if (amount != null) {
    ground = styles.nothing

    const stepNumber = pickStep(amount, levels)

    if (stepNumber > 0) {
      const strength = STEP_STRENGTHS[stepNumber - 1]

      ink = <View style={[styles.ink, { opacity: strength }]} />
    }
  }

  // The ring leaves while a finger slides on. A touch that began on it would
  // leave with it, so the cell around the square takes every touch.
  return (
    <View pointerEvents="none" style={corner}>
      <View style={[styles.ground, ground]}>{ink}</View>
      {isChosen && <View style={styles.ring} />}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      gap: design.actionGap,
    },
    map: {
      flexDirection: 'row',
      borderRadius: design.radiusMedium,
    },
    focusable: {
      padding: MAP_ROOM,
    },
    weekdays: {
      width: NAMES_WIDTH,
    },
    weekday: {
      justifyContent: 'center',
    },
    cell: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    monthSlot: {
      height: 18,
    },
    monthName: {
      position: 'absolute',
      start: GAP / 2,
      // The web holds a one-line text to its narrow column without this.
      minWidth: 36,
    },
    lastMonthName: {
      start: 'auto',
      end: 0,
      textAlign: 'right',
    },
    axisName: {
      color: design.mutedForeground,
      fontSize: 10,
      lineHeight: 13,
    },
    ground: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: 3,
    },
    missing: {
      borderWidth: 1,
      borderColor: design.border,
    },
    nothing: {
      backgroundColor: design.secondary,
    },
    ink: {
      flex: 1,
      backgroundColor: design.primaryInk,
    },
    ring: {
      position: 'absolute',
      top: -2,
      bottom: -2,
      start: -2,
      end: -2,
      borderWidth: 1.5,
      borderColor: design.foreground,
      borderRadius: 5,
    },
    footer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.actionGap,
    },
    line: {
      flexGrow: 1,
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    legend: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: GAP,
    },
  })

  return styles
}

prepareStyles(createStyles)
