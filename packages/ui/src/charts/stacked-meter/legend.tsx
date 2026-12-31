import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import { readPartShade, readShareOfTotal, type StackedMeterPart } from './rules'

interface MeterLegendProps {
  layout: 'list' | 'names'
  parts: readonly StackedMeterPart[]
  free: number
  freeLabel: string
  // What the whole bar stands for.
  total: number
  chosenId: string | null
  formatAmount: (amount: number) => string
  onChoose: (partId: string) => void
}

// Says which shade is which part. A press here is a press on the bar, also for
// the keyboard and a screen reader.
export function MeterLegend({
  layout,
  parts,
  free,
  freeLabel,
  total,
  chosenId,
  formatAmount,
  onChoose,
}: MeterLegendProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isList = layout == 'list'

  return (
    <View style={[styles.list, isList == false && styles.names]}>
      {parts.map(function showPart(part, place) {
        const amount = formatAmount(part.amount)
        const percent = Math.round(readShareOfTotal(part.amount, total) * 100)
        const swatchLook = {
          backgroundColor: part.color ?? design.primary,
          opacity: readPartShade(part, { place, partCount: parts.length }),
        }

        return (
          <Pressable
            accessibilityLabel={`${part.label}, ${amount}, ${percent}%`}
            accessibilityRole="button"
            aria-selected={chosenId == part.id}
            aria-pressed={chosenId == part.id}
            key={part.id}
            style={[
              styles.row,
              isList == false && styles.name,
              chosenId == part.id && styles.rowChosen,
            ]}
            onPress={function choosePart() {
              onChoose(part.id)
            }}
          >
            <View style={[styles.swatch, swatchLook]} />
            <Text
              numberOfLines={1}
              style={[styles.label, isList && styles.labelInList]}
            >
              {part.label}
            </Text>
            {isList && (
              <MovingNumber style={styles.amount} usualEffect="roll">
                {amount}
              </MovingNumber>
            )}
          </Pressable>
        )
      })}

      {isList && free > 0 && (
        <View style={styles.row}>
          <View style={[styles.swatch, styles.freeSwatch]} />
          <Text
            numberOfLines={1}
            style={[styles.label, styles.labelInList, styles.freeLabel]}
          >
            {freeLabel}
          </Text>
          <MovingNumber style={styles.amount} usualEffect="roll">
            {formatAmount(free)}
          </MovingNumber>
        </View>
      )}
    </View>
  )
}

const ROW_INSET = 10

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    list: {
      marginHorizontal: -ROW_INSET,
    },
    names: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    row: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      paddingHorizontal: ROW_INSET,
      borderRadius: design.radiusMedium,
    },
    name: {
      maxWidth: '100%',
    },
    rowChosen: {
      backgroundColor: design.secondary,
    },
    swatch: {
      width: 10,
      height: 10,
      borderRadius: Math.min(3, design.radiusMedium),
    },
    freeSwatch: {
      backgroundColor: design.secondary,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    labelInList: {
      flexGrow: 1,
    },
    freeLabel: {
      color: design.mutedForeground,
    },
    amount: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
