import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import { countFittingChips, type MultiSelectOption } from './rules'

interface ChosenChipsProps {
  chosenOptions: readonly MultiSelectOption[]
  onRemove: (value: string) => void
  removeLabel: (label: string) => string
  disabled: boolean
}

interface ChipProps {
  label: string
  onRemovePress: () => void
  removeLabel: string
  disabled: boolean
}

interface ChipLabelProps {
  label: string
}

type MeasuredWidths = Readonly<Record<string, number>>

// One row of chips, and "+3" for the ones that have no room. A second, unseen
// row is measured to know how many fit.
export function ChosenChips({
  chosenOptions,
  onRemove,
  removeLabel,
  disabled,
}: ChosenChipsProps) {
  const styles = useStyles(createStyles)
  const [rowWidth, setRowWidth] = useState(0)
  const [widths, setWidths] = useState<MeasuredWidths>({})

  const measuredOptions = chosenOptions.slice(0, MOST_CHIPS)
  const fittingCount = countShownChips()
  const shownOptions = measuredOptions.slice(0, fittingCount)
  const foldedCount = chosenOptions.length - shownOptions.length

  function countShownChips() {
    const chipWidths = measuredOptions.map(function toWidth(option) {
      return widths[option.label] ?? 0
    })

    if (rowWidth == 0 || chipWidths.includes(0)) {
      return CHIPS_BEFORE_MEASURING
    }

    const fitting = countFittingChips({
      chipWidths,
      unmeasuredCount: chosenOptions.length - measuredOptions.length,
      fieldWidth: rowWidth,
      gap: CHIP_GAP,
      foldedWidth: FOLDED_WIDTH,
    })

    // One long name is cut short instead of leaving only a number.
    return Math.max(fitting, 1)
  }

  function rememberRowWidth(event: LayoutChangeEvent) {
    setRowWidth(event.nativeEvent.layout.width)
  }

  return (
    <View
      onLayout={rememberRowWidth}
      pointerEvents="box-none"
      style={styles.row}
    >
      {shownOptions.map(function showChip(option) {
        function handleRemovePress() {
          onRemove(option.value)
        }

        return (
          <Chip
            disabled={disabled}
            key={option.value}
            label={option.label}
            removeLabel={removeLabel(option.label)}
            onRemovePress={handleRemovePress}
          />
        )
      })}

      {foldedCount > 0 && (
        <View pointerEvents="none" style={styles.folded}>
          <Text numberOfLines={1} style={styles.words}>
            +{foldedCount}
          </Text>
        </View>
      )}

      <View
        aria-hidden={true}
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={styles.unseenRow}
      >
        {measuredOptions.map(function measureChip(option) {
          function rememberWidth(event: LayoutChangeEvent) {
            const { width } = event.nativeEvent.layout

            setWidths(function addWidth(earlierWidths) {
              return { ...earlierWidths, [option.label]: width }
            })
          }

          return (
            <View key={option.value} onLayout={rememberWidth}>
              <UnseenChip label={option.label} />
            </View>
          )
        })}
      </View>
    </View>
  )
}

function Chip({ label, onRemovePress, removeLabel, disabled }: ChipProps) {
  const styles = useStyles(createStyles)

  return (
    <View pointerEvents="box-none" style={styles.chip}>
      <ChipLabel label={label} />

      <Pressable
        accessibilityLabel={removeLabel}
        accessibilityRole="button"
        aria-disabled={disabled}
        disabled={disabled}
        hitSlop={REMOVE_TOUCH_MARGIN}
        onPress={onRemovePress}
        style={styles.remove}
      >
        <Cross />
      </Pressable>
    </View>
  )
}

function UnseenChip({ label }: ChipLabelProps) {
  const styles = useStyles(createStyles)

  return (
    <View pointerEvents="none" style={styles.chip}>
      <ChipLabel label={label} />
      <View style={styles.remove} />
    </View>
  )
}

// A press on the words goes through to the field's own button.
function ChipLabel({ label }: ChipLabelProps) {
  const styles = useStyles(createStyles)

  return (
    <View pointerEvents="none" style={styles.chipLabel}>
      <Text numberOfLines={1} style={styles.words}>
        {label}
      </Text>
    </View>
  )
}

function Cross() {
  const design = useDesign()

  return (
    <Svg aria-hidden height={12} viewBox="0 0 12 12" width={12}>
      <Path
        d="M3 3 L9 9 M9 3 L3 9"
        stroke={design.mutedForeground}
        strokeLinecap="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

// More never fit, so a list with hundreds chosen measures only these.
const MOST_CHIPS = 12
const CHIPS_BEFORE_MEASURING = 2
const CHIP_GAP = 4
const FOLDED_WIDTH = 40
const REMOVE_TOUCH_MARGIN = 8
const CHIP_INSET = 5

function createStyles(design: Design) {
  const chipHeight = design.controlHeight - CHIP_INSET * 2
  const chipCorner = Math.max(design.radiusMedium - CHIP_INSET, 0)

  const styles = StyleSheet.create({
    row: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: CHIP_GAP,
      overflow: 'hidden',
    },
    unseenRow: {
      position: 'absolute',
      start: 0,
      top: 0,
      width: 4000,
      flexDirection: 'row',
      opacity: 0,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 1,
      minWidth: 0,
      height: chipHeight,
      paddingStart: design.buttonPaddingExtraSmall,
      borderRadius: chipCorner,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    chipLabel: {
      flexShrink: 1,
      minWidth: 0,
    },
    folded: {
      flexShrink: 0,
      justifyContent: 'center',
      height: chipHeight,
      paddingHorizontal: design.buttonPaddingExtraSmall,
      borderRadius: chipCorner,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    words: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    remove: {
      alignItems: 'center',
      justifyContent: 'center',
      width: chipHeight - 2,
      height: chipHeight,
    },
  })

  return styles
}

prepareStyles(createStyles)
