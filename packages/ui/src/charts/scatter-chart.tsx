import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { type GlideChange, useGlide } from '../hooks/use-glide'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  LABEL_LINE_HEIGHT,
  LevelLines,
  TickColumn,
  UprightLines,
} from './chart-axis'
import { mixRangeScales, type RangeScale, writeRangeTick } from './chart-range'
import type { FormatValue } from './chart-reading'
import { type PlotSize, readShare } from './chart-scale'
import {
  ChosenRing,
  GroupSwatch,
  ScatterMarks,
  ScatterTrend,
} from './scatter-chart-marks'
import {
  describePlotSide,
  describeScatterScales,
  findNearestMark,
  type PlacedPoint,
  placeScatterPoints,
  SCATTER_PAD,
  type ScatterGroup,
  type ScatterScales,
  sortForReading,
} from './scatter-chart-points'
import { ScatterTouchArea } from './scatter-chart-touch'
import { useChartReader } from './use-chart-reader'

export type { ScatterGroup, ScatterPoint } from './scatter-chart-points'

export interface ScatterChartWords {
  trend: string
  empty: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    scatterChart: ScatterChartWords
  }
}

interface ScatterChartProps {
  label: string
  groups: readonly ScatterGroup[]
  // What the numbers below and beside the plot mean, with their unit.
  acrossLabel: string
  upLabel: string
  trend?: boolean
  formatAcross?: FormatValue
  formatUp?: FormatValue
  formatSize?: FormatValue
  words?: Partial<ScatterChartWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ScatterFrameProps {
  label: string
  groups: readonly ScatterGroup[]
  acrossLabel: string
  upLabel: string
  hasTrend: boolean
  formatAcross: FormatValue | undefined
  formatUp: FormatValue | undefined
  formatSize: FormatValue
  words: ScatterChartWords
}

interface LegendProps {
  groups: readonly ScatterGroup[]
  focusedName: string | null
  onNamePress: (name: string) => void
}

interface AcrossTicksProps {
  scale: RangeScale
  size: PlotSize
  writeAmount: FormatValue
}

interface ChosenPointProps {
  mark: PlacedPoint
  group: ScatterGroup
  plotWidth: number
  acrossWords: string
  upWords: string
  sizeWords: string | null
}

const SCATTER_HEIGHT = 220
// Before the width is known. The plot is drawn this wide and stretched to its
// place, so it is never empty.
const FIRST_WIDTH = 320
// Wide enough for a price such as €1,500.
const UP_COLUMN_WIDTH = 56
// Half a number stands beyond the last line.
const TICK_WIDTH = 48
const END_ROOM = 16
const LABEL_LIFT = 10
const PLATE_HEIGHT = 20

const englishWords = {
  trend: 'Trend',
  empty: 'No points yet',
}

export function ScatterChart({
  label,
  groups,
  acrossLabel,
  upLabel,
  trend = false,
  formatAcross,
  formatUp,
  formatSize = String,
  words,
  style,
  entrance,
}: ScatterChartProps) {
  const styles = useStyles(createStyles)
  const shownWords = useWords('scatterChart', englishWords, words)
  const hasPoints = groups.some(function hasAny({ points }) {
    return points.length > 0
  })

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      {hasPoints == false && (
        <View accessibilityLabel={label} role="group" style={styles.empty}>
          <Text style={styles.quiet}>{shownWords.empty}</Text>
        </View>
      )}

      {hasPoints && (
        <ScatterFrame
          acrossLabel={acrossLabel}
          formatAcross={formatAcross}
          formatSize={formatSize}
          formatUp={formatUp}
          groups={groups}
          hasTrend={trend}
          label={label}
          upLabel={upLabel}
          words={shownWords}
        />
      )}
    </Entrance>
  )
}

function ScatterFrame({
  label,
  groups,
  acrossLabel,
  upLabel,
  hasTrend,
  formatAcross,
  formatUp,
  formatSize,
  words,
}: ScatterFrameProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const [pressedName, setPressedName] = useState<string | null>(null)

  const focusedGroup = groups.find(function isPressed({ name }) {
    return name == pressedName
  })
  const focusedName = focusedGroup?.name ?? null
  const isMeasured = width > 0
  let shownWidth = width

  if (isMeasured == false) {
    shownWidth = FIRST_WIDTH
  }

  const plotWidth = shownWidth - UP_COLUMN_WIDTH - END_ROOM
  const targetScales = describeScatterScales(groups)
  const scales = useGlide({
    start: targetScales,
    target: targetScales,
    mix: mixScatterScales,
  })
  const plot = { width: plotWidth, height: SCATTER_HEIGHT }
  const acrossSize = describePlotSide(scales.across, plot)
  const upSize = describePlotSide(scales.up, plot)

  const readableMarks = sortForReading(
    placeScatterPoints({
      groups,
      scales,
      plotWidth,
      plotHeight: SCATTER_HEIGHT,
    }).filter(function isReadable({ groupIndex }) {
      return focusedGroup == null || groups[groupIndex] == focusedGroup
    }),
  )

  function writeAcross(amount: number) {
    return formatAcross?.(amount) ?? String(amount)
  }

  function writeUp(amount: number) {
    return formatUp?.(amount) ?? String(amount)
  }

  // The numbers of the scale are round, so all of them get the same decimals.
  function writeAcrossTick(amount: number) {
    return formatAcross?.(amount) ?? writeRangeTick(amount, scales.across)
  }

  function writeUpTick(amount: number) {
    return formatUp?.(amount) ?? writeRangeTick(amount, scales.up)
  }

  function writeSizeOf({ size }: PlacedPoint['point']) {
    if (size == null) {
      return null
    }

    return formatSize(size)
  }

  function writeMark(slot: number) {
    const mark = readableMarks[slot]

    if (mark == null) {
      return ''
    }

    const { point, groupIndex } = mark
    const groupName = groups[groupIndex]?.name ?? ''
    const parts = [
      point.name,
      groupName,
      `${acrossLabel} ${writeAcross(point.x)}`,
      `${upLabel} ${writeUp(point.y)}`,
      writeSizeOf(point),
    ]

    return parts
      .filter(function isWritten(part) {
        return part != null && part != ''
      })
      .join(', ')
  }

  const { slot, setSlot, readerProps } = useChartReader({
    slotCount: readableMarks.length,
    isRightToLeft,
    label,
    writeSlot: writeMark,
  })

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function touchNearest(place: { x: number; y: number }) {
    const nearestMark = findNearestMark(readableMarks, place)

    if (nearestMark == null) {
      setSlot(null)
      return
    }

    setSlot(readableMarks.indexOf(nearestMark))
  }

  function stopReading() {
    setSlot(null)
  }

  function focusGroup(name: string) {
    setSlot(null)

    if (name == focusedName) {
      setPressedName(null)
      return
    }

    setPressedName(name)
  }

  let trendGroups = groups

  if (focusedGroup != null) {
    trendGroups = [focusedGroup]
  }

  const plotBox = {
    plotWidth,
    plotHeight: SCATTER_HEIGHT,
    isMirrored: isRightToLeft,
  }
  let chosenMark: PlacedPoint | null = null

  if (slot != null) {
    chosenMark = readableMarks[slot] ?? null
  }

  const chosenGroup = groups[chosenMark?.groupIndex ?? 0]

  return (
    <View style={styles.frame}>
      <Legend
        focusedName={focusedName}
        groups={groups}
        onNamePress={focusGroup}
      />

      <View style={styles.upLabelRow}>
        <Text style={styles.quiet}>{upLabel}</Text>

        {hasTrend && (
          <View style={styles.trendName}>
            <View style={styles.trendSwatch}>
              <View style={styles.trendDash} />
              <View style={styles.trendDash} />
            </View>
            <Text style={styles.quiet}>{words.trend}</Text>
          </View>
        )}
      </View>

      <View {...readerProps} onLayout={measureWidth} style={styles.reader}>
        <View style={styles.plotRow}>
          <View
            style={[styles.ticks, chosenMark != null && styles.steppedBack]}
          >
            <TickColumn
              scale={scales.up}
              size={upSize}
              writeAmount={writeUpTick}
            />
          </View>

          <View style={styles.plot}>
            <LevelLines scale={scales.up} size={upSize} />
            <UprightLines scale={scales.across} size={acrossSize} />

            {hasTrend && (
              <ScatterTrend groups={trendGroups} scales={scales} {...plotBox} />
            )}

            <ScatterMarks
              focusedName={focusedName}
              groups={groups}
              scales={scales}
              {...plotBox}
            />

            {chosenMark != null && (
              <ChosenRing mark={chosenMark} {...plotBox} />
            )}

            {isMeasured && (
              <ScatterTouchArea
                isRightToLeft={isRightToLeft}
                onLeave={stopReading}
                onTouch={touchNearest}
                plotWidth={plotWidth}
              />
            )}

            <View
              style={[
                StyleSheet.absoluteFill,
                styles.chosen,
                chosenMark != null && styles.steppedBack,
              ]}
            >
              <AcrossTicks
                scale={scales.across}
                size={acrossSize}
                writeAmount={writeAcrossTick}
              />
            </View>

            {chosenMark != null && chosenGroup != null && (
              <ChosenPoint
                acrossWords={writeAcross(chosenMark.point.x)}
                group={chosenGroup}
                mark={chosenMark}
                plotWidth={plotWidth}
                sizeWords={writeSizeOf(chosenMark.point)}
                upWords={writeUp(chosenMark.point.y)}
              />
            )}
          </View>
        </View>

        <Text style={[styles.quiet, styles.acrossLabel]}>{acrossLabel}</Text>
      </View>
    </View>
  )
}

function mixScatterScales({
  from,
  to,
  share,
}: GlideChange<ScatterScales>): ScatterScales {
  return {
    across: mixRangeScales({ from: from.across, to: to.across, share }),
    up: mixRangeScales({ from: from.up, to: to.up, share }),
  }
}

// A pressed name brings its group and its own trend forward. With one group
// there is nothing to choose, so the name is only a name.
function Legend({ groups, focusedName, onNamePress }: LegendProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.legend}>
      {groups.map(function showName(group, groupIndex) {
        const isQuiet = focusedName != null && focusedName != group.name

        function handlePress() {
          onNamePress(group.name)
        }

        const nameAndMark = (
          <>
            <GroupSwatch color={group.color} groupIndex={groupIndex} />
            <Text style={[styles.name, isQuiet && styles.quietName]}>
              {group.name}
            </Text>
          </>
        )

        if (groups.length == 1) {
          return (
            <View key={group.name} style={styles.legendName}>
              {nameAndMark}
            </View>
          )
        }

        return (
          <Pressable
            accessibilityLabel={group.name}
            aria-pressed={focusedName == group.name}
            key={group.name}
            onPress={handlePress}
            role="button"
            style={styles.legendName}
          >
            {nameAndMark}
          </Pressable>
        )
      })}
    </View>
  )
}

function AcrossTicks({ scale, size, writeAmount }: AcrossTicksProps) {
  const styles = useStyles(createStyles)

  return (
    <View aria-hidden={true} style={styles.acrossTicks}>
      {scale.ticks.map(function showTick({ amount, strength }) {
        const share = readShare(amount, size)
        const place: ViewStyle = {
          start: `${share * 100}%`,
          opacity: strength,
        }

        return (
          <Text
            key={amount}
            numberOfLines={1}
            style={[styles.quiet, styles.acrossTick, place]}
          >
            {writeAmount(amount)}
          </Text>
        )
      })}
    </View>
  )
}

// Two thin lines lead to both scales, and the exact numbers stand there. So the
// label beside the point only needs its name.
function ChosenPoint({
  mark,
  group,
  plotWidth,
  acrossWords,
  upWords,
  sizeWords,
}: ChosenPointProps) {
  const styles = useStyles(createStyles)
  const [labelSize, setLabelSize] = useState({ width: 0, height: 0 })
  const { x, y, radius } = mark
  const { name } = mark.point
  const reach = radius + LABEL_LIFT

  function measureLabel(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setLabelSize({ width, height })
  }

  let labelTop = y - reach - labelSize.height

  if (labelTop < 0) {
    labelTop = y + reach
  }

  const lastStart = Math.max(0, plotWidth - labelSize.width)
  const labelPlace = {
    top: labelTop,
    start: Math.min(lastStart, Math.max(0, x - labelSize.width / 2)),
    opacity: Number(labelSize.width > 0),
  }

  return (
    <View aria-hidden={true} style={[StyleSheet.absoluteFill, styles.chosen]}>
      <View style={[styles.levelGuide, { top: y, width: x - radius - 5 }]} />
      <View style={[styles.uprightGuide, { start: x, top: y + radius + 5 }]} />

      <View
        style={[styles.plate, styles.upPlate, { top: y - PLATE_HEIGHT / 2 }]}
      >
        <Text numberOfLines={1} style={styles.plateWords}>
          {upWords}
        </Text>
      </View>

      <View style={[styles.acrossPlatePlace, { start: x - TICK_WIDTH }]}>
        <View style={styles.plate}>
          <Text numberOfLines={1} style={styles.plateWords}>
            {acrossWords}
          </Text>
        </View>
      </View>

      <View onLayout={measureLabel} style={[styles.label, labelPlace]}>
        <View style={styles.labelRow}>
          <GroupSwatch color={group.color} groupIndex={mark.groupIndex} />
          <Text numberOfLines={1} style={styles.labelName}>
            {name ?? group.name}
          </Text>
        </View>

        {sizeWords != null && (
          <Text numberOfLines={1} style={styles.quiet}>
            {sizeWords}
          </Text>
        )}
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    empty: {
      minHeight: SCATTER_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    frame: {
      width: '100%',
      gap: design.captionGap,
    },
    legend: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: design.dialogGap,
    },
    legendName: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 44,
      gap: design.captionGap,
      borderRadius: design.radiusMedium,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    quietName: {
      color: design.mutedForeground,
    },
    upLabelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: design.dialogGap,
      marginEnd: END_ROOM,
    },
    trendName: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    trendSwatch: {
      flexDirection: 'row',
      gap: 3,
    },
    trendDash: {
      width: 7,
      height: 2,
      borderRadius: 1,
      backgroundColor: design.mutedForeground,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: LABEL_LINE_HEIGHT + 2,
    },
    reader: {
      width: '100%',
      gap: 2,
      borderRadius: design.radiusMedium,
    },
    plotRow: {
      flexDirection: 'row',
      height: SCATTER_HEIGHT + LABEL_LINE_HEIGHT + design.captionGap,
      // The label of a point may reach over the words below.
      zIndex: 1,
    },
    ticks: {
      alignItems: 'flex-end',
      width: UP_COLUMN_WIDTH,
    },
    plot: {
      flex: 1,
      height: SCATTER_HEIGHT,
      marginEnd: END_ROOM,
    },
    acrossTicks: {
      position: 'absolute',
      top: SCATTER_HEIGHT + design.captionGap,
      start: SCATTER_PAD,
      end: SCATTER_PAD,
      height: LABEL_LINE_HEIGHT,
    },
    acrossTick: {
      position: 'absolute',
      top: 0,
      width: TICK_WIDTH,
      marginStart: -TICK_WIDTH / 2,
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    acrossLabel: {
      marginEnd: END_ROOM,
      marginStart: UP_COLUMN_WIDTH,
      textAlign: 'center',
    },
    chosen: {
      pointerEvents: 'none',
    },
    // The numbers of the scale make place for the exact one.
    steppedBack: {
      opacity: 0.35,
    },
    levelGuide: {
      position: 'absolute',
      start: 0,
      height: 1,
      backgroundColor: design.mutedForeground,
    },
    uprightGuide: {
      position: 'absolute',
      bottom: 0,
      width: 1,
      backgroundColor: design.mutedForeground,
    },
    plate: {
      height: PLATE_HEIGHT,
      justifyContent: 'center',
      paddingHorizontal: 6,
      borderRadius: Math.min(design.radiusMedium, 6),
      backgroundColor: design.foreground,
    },
    upPlate: {
      position: 'absolute',
      end: '100%',
    },
    acrossPlatePlace: {
      position: 'absolute',
      top: SCATTER_HEIGHT + design.captionGap - 2,
      width: TICK_WIDTH * 2,
      alignItems: 'center',
    },
    plateWords: {
      color: design.background,
      fontSize: design.labelSize - 2,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    label: {
      position: 'absolute',
      maxWidth: '100%',
      gap: 1,
      paddingVertical: 6,
      paddingHorizontal: 10,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    labelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    labelName: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
