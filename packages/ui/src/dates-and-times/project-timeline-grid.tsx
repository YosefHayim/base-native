import { Animated, StyleSheet, View } from 'react-native'
import Svg, { G, Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Text } from '../words-and-labels/text'
import { BAR_HEIGHT, type BarPlace } from './project-timeline-bar'
import {
  isWeekend,
  listDayCells,
  listLinePoints,
  listMonthCells,
  listWeekCells,
  listYearCells,
  type TimelineCell,
  type TimelineScale,
  writeRoundPath,
} from './project-timeline-scale'
import type { TimelineWriter } from './project-timeline-words'

export const HEAD_HEIGHT = 48

interface TimelineHeadProps {
  scale: TimelineScale
  writer: TimelineWriter
  scrolled: Animated.Value
  windowWidth: number
  isRightToLeft: boolean
}

// The month stays in sight while its days scroll by.
export function TimelineHead({
  scale,
  writer,
  scrolled,
  windowWidth,
  isRightToLeft,
}: TimelineHeadProps) {
  const styles = useStyles(createStyles)
  const isInMonths = scale.zoom == 'months'

  function writePeriod(day: Date) {
    if (isInMonths) {
      return writer.year(day)
    }

    return writer.monthAndYear(day)
  }

  function writeCell(day: Date) {
    if (isInMonths) {
      return writer.shortMonth(day)
    }

    return String(day.getDate())
  }

  return (
    <View aria-hidden style={styles.head}>
      {listPeriods(scale).map(function drawPeriod(cell) {
        const words = writePeriod(cell.day)
        const wordsWidth = words.length * 7.4 + 12

        if (cell.width < wordsWidth) {
          return null
        }

        const place = {
          left: mirror(scale, cell, isRightToLeft),
          width: cell.width,
        }
        const freeWidth = Math.max(1, cell.width - wordsWidth)
        let pinnedFrom = place.left
        let shifts = [0, freeWidth]

        if (isRightToLeft) {
          pinnedFrom = place.left + wordsWidth - windowWidth
          shifts = [-freeWidth, 0]
        }

        const pinned = scrolled.interpolate({
          inputRange: [pinnedFrom, pinnedFrom + freeWidth],
          outputRange: shifts,
          extrapolate: 'clamp',
        })

        return (
          <View key={cell.day.getTime()} style={[styles.period, place]}>
            <Animated.View style={{ transform: [{ translateX: pinned }] }}>
              <Text
                numberOfLines={1}
                style={[
                  styles.periodWords,
                  isRightToLeft && styles.wordsAtRight,
                ]}
              >
                {words}
              </Text>
            </Animated.View>
          </View>
        )
      })}

      {listTicks(scale).map(function drawTick(cell) {
        const place = {
          left: mirror(scale, cell, isRightToLeft),
          width: cell.width,
        }

        return (
          <Text
            allowFontScaling={false}
            key={cell.day.getTime()}
            numberOfLines={1}
            style={[
              styles.tick,
              scale.zoom == 'days' && styles.dayTick,
              isRightToLeft && scale.zoom != 'days' && styles.wordsAtRight,
              place,
            ]}
          >
            {writeCell(cell.day)}
          </Text>
        )
      })}
    </View>
  )
}

interface TimelineBackProps {
  scale: TimelineScale
  isRightToLeft: boolean
}

export function TimelineBack({ scale, isRightToLeft }: TimelineBackProps) {
  const styles = useStyles(createStyles)
  const weekendDays = listDayCells(scale).filter(function isFree({ day }) {
    return scale.zoom != 'months' && isWeekend(day)
  })

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {weekendDays.map(function drawWeekend(cell) {
        const place = {
          left: mirror(scale, cell, isRightToLeft),
          width: cell.width,
        }

        return <View key={cell.day.getTime()} style={[styles.weekend, place]} />
      })}

      {listTicks(scale).map(function drawLine(cell) {
        let left = cell.start

        if (isRightToLeft) {
          left = scale.width - cell.start - 1
        }

        if (scale.zoom == 'days' || cell.start == 0) {
          return null
        }

        return <View key={cell.day.getTime()} style={[styles.line, { left }]} />
      })}
    </View>
  )
}

export interface TaskLine {
  key: string
  from: BarPlace
  to: BarPlace
  isTooEarly: boolean
}

interface TimelineLinesProps {
  scale: TimelineScale
  height: number
  lines: readonly TaskLine[]
  isRightToLeft: boolean
}

export function TimelineLines({
  scale,
  height,
  lines,
  isRightToLeft,
}: TimelineLinesProps) {
  const design = useDesign()

  // The rules know only one direction. The other one is the same in a mirror.
  function toStart({ left, width, top }: BarPlace) {
    const y = top + BAR_HEIGHT / 2

    if (isRightToLeft) {
      return { x: scale.width - left - width, y }
    }

    return { x: left, y }
  }

  function toEnd(place: BarPlace) {
    const start = toStart(place)

    return { x: start.x + place.width, y: start.y }
  }

  function writeLine(from: BarPlace, to: BarPlace) {
    const points = listLinePoints(toEnd(from), toStart(to))

    return writeRoundPath(points)
  }

  const earlyLines = lines.filter(function isEarly({ isTooEarly }) {
    return isTooEarly
  })
  const fittingLines = lines.filter(function isFitting({ isTooEarly }) {
    return isTooEarly == false
  })

  let mirrored = ''

  if (isRightToLeft) {
    mirrored = `translate(${scale.width} 0) scale(-1 1)`
  }

  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg height={height} width={scale.width}>
        {fittingLines.map(function drawLine({ key, from, to }) {
          return (
            <Path
              d={writeLine(from, to)}
              fill="none"
              key={key}
              stroke={design.ring}
              strokeWidth={1.25}
              transform={mirrored}
            />
          )
        })}

        {/* These hide the lines they lie on, or both would be hard to read. */}
        {earlyLines.map(function drawEarlyLine({ key, from, to }) {
          const path = writeLine(from, to)

          return (
            <G key={key} transform={mirrored}>
              <Path
                d={path}
                fill="none"
                stroke={design.background}
                strokeWidth={4}
              />
              <Path
                d={path}
                fill="none"
                stroke={design.destructive}
                strokeDasharray="4 3"
                strokeWidth={1.75}
              />
            </G>
          )
        })}

        {[...fittingLines, ...earlyLines].map(function drawEnd({
          key,
          to,
          isTooEarly,
        }) {
          const end = toStart(to)
          let color = design.ring

          if (isTooEarly) {
            color = design.destructive
          }

          return (
            <Path
              d={`M ${end.x - 6} ${end.y - 4} L ${end.x} ${end.y} L ${end.x - 6} ${end.y + 4} Z`}
              fill={color}
              key={key}
              transform={mirrored}
            />
          )
        })}
      </Svg>
    </View>
  )
}

// The days run from right to left in a language that does.
export function mirror(
  scale: TimelineScale,
  { start, width }: Pick<TimelineCell, 'start' | 'width'>,
  isRightToLeft: boolean,
): number {
  if (isRightToLeft) {
    return scale.width - start - width
  }

  return start
}

function listPeriods(scale: TimelineScale) {
  if (scale.zoom == 'months') {
    return listYearCells(scale)
  }

  return listMonthCells(scale)
}

function listTicks(scale: TimelineScale) {
  switch (scale.zoom) {
    case 'days':
      return listDayCells(scale)

    case 'weeks':
      return listWeekCells(scale)

    case 'months':
      return listMonthCells(scale)
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    head: {
      height: HEAD_HEIGHT,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    period: {
      position: 'absolute',
      top: 0,
      height: 24,
      overflow: 'hidden',
    },
    periodWords: {
      paddingHorizontal: 6,
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
      letterSpacing: -0.1,
      lineHeight: 24,
    },
    wordsAtRight: {
      textAlign: 'right',
    },
    tick: {
      position: 'absolute',
      top: 24,
      paddingHorizontal: 6,
      color: design.mutedForeground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    dayTick: {
      paddingHorizontal: 0,
      textAlign: 'center',
    },
    weekend: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      opacity: 0.5,
      backgroundColor: design.accent,
    },
    line: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 1,
      backgroundColor: design.border,
      opacity: 0.7,
    },
  })

  return styles
}

prepareStyles(createStyles)
