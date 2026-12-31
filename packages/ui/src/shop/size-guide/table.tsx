import { type ComponentProps, useState } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import { usePointedAt } from '../../hooks/use-pointed-at'
import { useRadioKeys } from '../../hooks/use-radio-keys'
import { Text } from '../../words-and-labels/text/text'
import {
  type BodyMeasure,
  type GuideSize,
  isInsideRange,
  type Measurements,
  readPlaceInRange,
  readShownAmount,
  type SizeRange,
  type SizeUnit,
  writeAmount,
  writeRange,
} from './rules'
import { fillWords, type SizeGuideWords, writeUnitInFull } from './words'

interface SizeTableProps {
  label: string
  measures: readonly BodyMeasure[]
  sizes: readonly GuideSize[]
  measurements: Measurements
  unit: SizeUnit
  chosenId: string | null
  suggestedIds: readonly string[]
  words: SizeGuideWords
  locale: string | undefined
  onChooseSize: (sizeId: string) => void
}

// A press on a row chooses its size. Where a measure falls into a range, a mark
// under the numbers shows how near it is to the next size.
export function SizeTable({
  label,
  measures,
  sizes,
  measurements,
  unit,
  chosenId,
  suggestedIds,
  words,
  locale,
  onChooseSize,
}: SizeTableProps) {
  const styles = useStyles(createStyles)
  const [width, setWidth] = useState(0)
  const { fontScale } = useWindowDimensions()
  const { nameWidth, measureWidth } = readColumnWidths(fontScale)

  const chooseableIds = sizes
    .filter(function canBeChosen(size) {
      return size.disabled != true
    })
    .map(function readId(size) {
      return size.id
    })

  const readRadioParts = useRadioKeys({
    ids: chooseableIds,
    chosenId,
    onChoose: onChooseSize,
  })

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  const narrowestTable =
    nameWidth + measures.length * measureWidth + 2 * ROW_PADDING

  return (
    <ScrollView
      contentContainerStyle={{ width: Math.max(width, narrowestTable) }}
      horizontal={true}
      scrollEnabled={narrowestTable > width}
      showsHorizontalScrollIndicator={false}
      style={styles.scroller}
      onLayout={rememberWidth}
    >
      <View
        accessibilityLabel={label}
        accessibilityRole="radiogroup"
        style={styles.table}
      >
        <View aria-hidden={true} style={[styles.row, styles.headRow]}>
          <Text style={[styles.name, styles.columnName, { width: nameWidth }]}>
            {words.size}
          </Text>
          {measures.map(function nameColumn(measure) {
            return (
              <Text
                key={measure.id}
                numberOfLines={2}
                style={[styles.cell, styles.columnName]}
              >
                {measure.label}
              </Text>
            )
          })}
        </View>

        {sizes.map(function drawSize(size) {
          return (
            <SizeRow
              {...readRadioParts(size.id)}
              disabled={size.disabled ?? false}
              isChosen={size.id == chosenId}
              isSuggested={suggestedIds.includes(size.id)}
              key={size.id}
              locale={locale}
              measurements={measurements}
              measures={measures}
              size={size}
              unit={unit}
              words={words}
              onPress={function chooseSize() {
                onChooseSize(size.id)
              }}
            />
          )
        })}
      </View>
    </ScrollView>
  )
}

interface SizeRowProps extends ComponentProps<typeof Pressable> {
  size: GuideSize
  measures: readonly BodyMeasure[]
  measurements: Measurements
  unit: SizeUnit
  words: SizeGuideWords
  locale: string | undefined
  isChosen: boolean
  isSuggested: boolean
  disabled: boolean
}

function SizeRow({
  size,
  measures,
  measurements,
  unit,
  words,
  locale,
  isChosen,
  isSuggested,
  disabled,
  ...radioParts
}: SizeRowProps) {
  const styles = useStyles(createStyles)
  const { isPointedAt, pointerParts } = usePointedAt()
  const { fontScale } = useWindowDimensions()
  const { nameWidth } = readColumnWidths(fontScale)

  return (
    <Pressable
      {...pointerParts}
      {...radioParts}
      accessibilityLabel={writeSpokenRow()}
      aria-disabled={disabled}
      disabled={disabled}
      style={[
        styles.row,
        styles.sizeRow,
        isPointedAt && styles.pointedRow,
        isChosen && styles.chosenRow,
        disabled && styles.disabledRow,
      ]}
    >
      <View style={[styles.name, { width: nameWidth }]}>
        <Text
          numberOfLines={1}
          style={[styles.sizeLabel, isChosen && styles.strongWords]}
        >
          {size.label}
        </Text>
        {size.otherName != null && (
          <Text numberOfLines={1} style={styles.otherName}>
            {size.otherName}
          </Text>
        )}
      </View>

      {measures.map(function drawRange(measure) {
        return (
          <RangeCell
            centimeters={measurements[measure.id] ?? null}
            isChosen={isChosen}
            key={measure.id}
            locale={locale}
            range={size.ranges[measure.id]}
            unit={unit}
          />
        )
      })}
    </Pressable>
  )

  // "M, EU 48, Chest 96 to 104 cm, suggested"
  function writeSpokenRow(): string {
    const spokenParts = [size.label]

    if (size.otherName != null) {
      spokenParts.push(size.otherName)
    }

    for (const measure of measures) {
      const range = size.ranges[measure.id]

      if (range != null) {
        const [from, to] = range

        spokenParts.push(
          fillWords(words.spokenRange, {
            measure: measure.label,
            from: writeAmount(readShownAmount(from, unit), locale),
            to: writeAmount(readShownAmount(to, unit), locale),
            unit: writeUnitInFull(unit, words),
          }),
        )
      }
    }

    if (isSuggested) {
      spokenParts.push(words.suggested)
    }

    return spokenParts.join(', ')
  }
}

interface RangeCellProps {
  range: SizeRange | undefined
  centimeters: number | null
  unit: SizeUnit
  locale: string | undefined
  isChosen: boolean
}

function RangeCell({
  range,
  centimeters,
  unit,
  locale,
  isChosen,
}: RangeCellProps) {
  const styles = useStyles(createStyles)
  const isInside = isInsideRange({ range, centimeters, unit })
  let place = 0

  if (range == null) {
    return (
      <View style={styles.cell}>
        <Text style={styles.range}>–</Text>
      </View>
    )
  }

  if (centimeters != null) {
    place = readPlaceInRange(range, centimeters)
  }

  return (
    <View style={styles.cell}>
      <View>
        <Text
          numberOfLines={1}
          style={[
            styles.range,
            isChosen && styles.chosenWords,
            isInside && styles.strongWords,
          ]}
        >
          {writeRange({ range, unit, locale })}
        </Text>

        {/* Always there, so a row is as high with a mark as without one. */}
        <View
          style={[
            styles.track,
            isInside && styles.shownTrack,
            Platform.OS != 'web' && LEFT_TO_RIGHT,
          ]}
        >
          {isInside && (
            <View style={[styles.markRoom, { left: `${place * 100}%` }]}>
              <View style={styles.mark} />
            </View>
          )}
        </View>
      </View>
    </View>
  )
}

const NAME_WIDTH = 60
// Room for "35.4–37.8", the longest range in inches.
const MEASURE_WIDTH = 76
const ROW_PADDING = 10
// The mark follows the range, which is written from left to right everywhere.
const LEFT_TO_RIGHT: ViewStyle = { direction: 'ltr' }
const MARK_SIZE = 8
const TRACK_HEIGHT = 2

// Larger letters need wider columns, and then the table can be scrolled.
function readColumnWidths(fontScale: number) {
  const scale = Math.max(1, fontScale)

  return { nameWidth: NAME_WIDTH * scale, measureWidth: MEASURE_WIDTH * scale }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    scroller: {
      flexGrow: 0,
    },
    table: {
      width: '100%',
      gap: 2,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: ROW_PADDING,
    },
    headRow: {
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    sizeRow: {
      minHeight: 52,
      paddingVertical: 6,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      ...drawInsideRing(design.radiusMedium),
    },
    pointedRow: {
      backgroundColor: design.accent,
    },
    chosenRow: {
      backgroundColor: design.secondary,
    },
    disabledRow: {
      opacity: design.disabledOpacity,
    },
    name: {
      paddingEnd: 8,
    },
    // In a row of its own every range starts on the same line.
    cell: {
      flex: 1,
      flexDirection: 'row',
      paddingEnd: 8,
    },
    columnName: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
    },
    sizeLabel: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '500',
    },
    otherName: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
    },
    range: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      writingDirection: 'ltr',
    },
    chosenWords: {
      color: design.foreground,
    },
    strongWords: {
      color: design.foreground,
      fontWeight: '600',
    },
    track: {
      height: TRACK_HEIGHT,
      marginTop: 6,
      marginBottom: 3,
      marginHorizontal: MARK_SIZE / 2,
      borderRadius: TRACK_HEIGHT / 2,
    },
    shownTrack: {
      backgroundColor: design.switchTrack,
    },
    // As wide as nothing, so the mark stands in the middle of its place.
    markRoom: {
      position: 'absolute',
      top: (TRACK_HEIGHT - MARK_SIZE) / 2,
      width: 0,
      alignItems: 'center',
    },
    mark: {
      width: MARK_SIZE,
      height: MARK_SIZE,
      borderRadius: MARK_SIZE / 2,
      backgroundColor: design.primaryInk,
    },
  })

  return styles
}

prepareStyles(createStyles)
