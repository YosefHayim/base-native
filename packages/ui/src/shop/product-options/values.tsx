import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Line } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useMarkerChoices } from '../../hooks/use-marker-choices'
import { useRadioKeys } from '../../hooks/use-radio-keys'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { MovingMarker } from '../../motion/moving-marker'
import { Text } from '../../words-and-labels/text/text'
import { splitIntoRows, type ValueState } from './rules'

export interface ShownValue {
  id: string
  label: string
  spokenLabel: string
  swatch: string | undefined
  state: ValueState
}

interface ValueRowsProps {
  label: string
  layout: 'swatches' | 'chips'
  values: readonly ShownValue[]
  chosenId: string | null
  onChoose: (valueId: string) => void
}

type ReadRadioParts = ReturnType<typeof useRadioKeys>

// Values in even columns. The outline of the chosen one moves along its row.
export function ValueRows({
  label,
  layout,
  values,
  chosenId,
  onChoose,
}: ValueRowsProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(WIDTH_BEFORE_MEASURED)

  const readRadioParts = useRadioKeys({
    ids: values.map(function readId(value) {
      return value.id
    }),
    chosenId,
    onChoose,
  })

  const rows = splitIntoRows(values, readMostInARow({ width, layout, values }))
  const rowLength = rows[0]?.length ?? 0

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  // Another number of columns or another direction puts every value in a new
  // place, so the rows are drawn and measured anew.
  return (
    <View
      accessibilityLabel={label}
      role="radiogroup"
      style={styles.rows}
      onLayout={rememberWidth}
    >
      {rows.map(function drawRow(rowValues) {
        const firstId = rowValues[0]?.id

        return (
          <ValueRow
            chosenId={chosenId}
            key={`${firstId}-${rowLength}-${isRightToLeft}`}
            layout={layout}
            readRadioParts={readRadioParts}
            rowLength={rowLength}
            values={rowValues}
            onChoose={onChoose}
          />
        )
      })}
    </View>
  )
}

interface RowRoom {
  width: number
  layout: 'swatches' | 'chips'
  values: readonly ShownValue[]
}

// A phone, before the real width is known.
const WIDTH_BEFORE_MEASURED = 320
const CHIP_GAP = 8
const SWATCH_GAP = 4
const LETTER_WIDTH = 9
const CHIP_PADDING = 8

function readMostInARow({ width, layout, values }: RowRoom): number {
  if (layout == 'swatches') {
    return Math.floor((width + SWATCH_GAP) / (TOUCH_SIDE + SWATCH_GAP))
  }

  let mostLetters = 0

  for (const value of values) {
    mostLetters = Math.max(mostLetters, value.label.length)
  }

  const chipWidth = Math.max(
    TOUCH_SIDE,
    mostLetters * LETTER_WIDTH + CHIP_PADDING * 2,
  )

  return Math.floor((width + CHIP_GAP) / (chipWidth + CHIP_GAP))
}

interface ValueRowProps extends Omit<ValueRowsProps, 'label'> {
  rowLength: number
  readRadioParts: ReadRadioParts
}

function ValueRow({
  layout,
  values,
  chosenId,
  onChoose,
  rowLength,
  readRadioParts,
}: ValueRowProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isSwatch = layout == 'swatches'

  const isChosenHere = values.some(function isChosen(value) {
    return value.id == chosenId
  })
  let chosenHere: string | null = null

  if (isChosenHere) {
    chosenHere = chosenId
  }

  let markerSettings: Parameters<typeof useMarkerChoices>[0] = {
    value: chosenHere,
    onChoose,
  }
  let markerRadius = design.radiusMedium

  if (isSwatch) {
    markerSettings = { ...markerSettings, markerWidth: RING_SIZE }
    markerRadius = RING_SIZE / 2
  }

  const marker = useMarkerChoices(markerSettings)
  let markerThickness = marker.thickness

  if (isSwatch) {
    markerThickness = RING_SIZE
  }

  const emptyPlaces = Array.from({ length: rowLength - values.length }).keys()

  return (
    <View style={[styles.row, isSwatch && styles.swatchRow]}>
      {values.map(function drawValue(value) {
        const isChosen = value.id == chosenId
        const { onPress, onPressIn, onPressOut, onLayout } =
          marker.readChoiceEvents(value.id)

        return (
          <Pressable
            {...readRadioParts(value.id)}
            accessibilityLabel={value.spokenLabel}
            aria-checked={isChosen}
            key={value.id}
            style={[styles.place, isSwatch && styles.swatchPlace]}
            onLayout={onLayout}
            onPress={onPress}
            onPressIn={onPressIn}
            onPressOut={onPressOut}
          >
            {isSwatch && <Swatch value={value} />}
            {isSwatch == false && <Chip isChosen={isChosen} value={value} />}

            {isChosen && marker.goal == null && (
              <View
                style={[
                  styles.firstOutline,
                  isSwatch && styles.firstRing,
                  { borderRadius: markerRadius },
                ]}
              />
            )}
          </Pressable>
        )
      })}

      {isSwatch == false &&
        [...emptyPlaces].map(function keepColumn(place) {
          return <View key={`empty-${place}`} style={styles.place} />
        })}

      {marker.goal != null && (
        <MovingMarker
          goal={marker.goal}
          radius={markerRadius}
          raised={false}
          style={styles.outline}
          thickness={markerThickness}
        />
      )}
    </View>
  )
}

interface ValueProps {
  value: ShownValue
}

function Swatch({ value }: ValueProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isGone = value.state != 'available'

  return (
    <View
      style={[
        styles.swatch,
        isGone && styles.goneSwatch,
        { backgroundColor: value.swatch },
      ]}
    >
      {isGone && (
        <Svg height="100%" width="100%">
          <Line
            stroke={design.background}
            strokeWidth={4}
            x1="0%"
            x2="100%"
            y1="100%"
            y2="0%"
          />
          <Line
            stroke={design.foreground}
            strokeWidth={1.25}
            x1="0%"
            x2="100%"
            y1="100%"
            y2="0%"
          />
        </Svg>
      )}
    </View>
  )
}

interface ChipProps extends ValueProps {
  isChosen: boolean
}

function Chip({ value, isChosen }: ChipProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isGone = value.state != 'available'

  return (
    <View style={[styles.chip, isGone && styles.goneChip]}>
      {isGone && (
        <Svg height="100%" style={StyleSheet.absoluteFill} width="100%">
          <Line
            stroke={design.switchTrack}
            strokeWidth={1}
            x1="0%"
            x2="100%"
            y1="100%"
            y2="0%"
          />
        </Svg>
      )}

      <Text
        numberOfLines={1}
        style={[
          styles.chipLabel,
          isGone && styles.goneLabel,
          isChosen && styles.chosenLabel,
        ]}
      >
        {value.label}
      </Text>
    </View>
  )
}

const SWATCH_SIZE = 32
const RING_SIZE = 42

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    rows: {
      gap: CHIP_GAP,
    },
    row: {
      flexDirection: 'row',
      gap: CHIP_GAP,
    },
    // The first circle starts where the words above it start. The row is only as
    // wide as its circles: a browser doesn't tell the ring when a wider page
    // moves them, as it does from right to left.
    swatchRow: {
      alignSelf: 'flex-start',
      gap: SWATCH_GAP,
      marginStart: -(TOUCH_SIDE - SWATCH_SIZE) / 2,
    },
    place: {
      flex: 1,
      minWidth: 0,
      maxWidth: 132,
      height: Math.max(TOUCH_SIDE, design.controlHeight),
      borderRadius: design.radiusMedium,
    },
    swatchPlace: {
      flexGrow: 0,
      flexShrink: 0,
      flexBasis: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    swatch: {
      width: SWATCH_SIZE,
      height: SWATCH_SIZE,
      overflow: 'hidden',
      borderRadius: SWATCH_SIZE / 2,
      // A white swatch on a white page, and a black one in the dark.
      boxShadow: `inset 0 0 0 1px ${SWATCH_EDGE}`,
    },
    goneSwatch: {
      opacity: 0.75,
    },
    chip: {
      flex: 1,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    goneChip: {
      borderColor: design.border,
    },
    chipLabel: {
      color: design.foreground,
      fontSize: design.labelSize + 1,
      fontVariant: ['tabular-nums'],
    },
    chosenLabel: {
      fontWeight: '600',
    },
    goneLabel: {
      paddingHorizontal: 4,
      backgroundColor: design.background,
      color: design.mutedForeground,
    },
    outline: {
      borderWidth: 2,
      borderColor: design.primaryInk,
    },
    // Before the places are measured the chosen one has its own outline.
    firstOutline: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderWidth: 2,
      borderColor: design.primaryInk,
      borderCurve: 'continuous',
    },
    firstRing: {
      top: 1,
      bottom: 1,
      start: 1,
      end: 1,
    },
  })

  return styles
}

const SWATCH_EDGE = 'rgba(128, 128, 128, 0.35)'

prepareStyles(createStyles)
