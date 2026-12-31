import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { CheckIcon } from '../icons/single/check-glyph'
import { Text } from '../words-and-labels/text/text'

interface PaywallPlanChoiceProps {
  name: string
  line: string | undefined
  price: string
  // Follows the price, such as "a year".
  period: string
  isChosen: boolean
  disabled: boolean
  // Puts the price and its period on one line.
  isShortPhone: boolean
  onChoose: () => void
}

export function PaywallPlanChoice({
  name,
  line,
  price,
  period,
  isChosen,
  disabled,
  isShortPhone,
  onChoose,
}: PaywallPlanChoiceProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityHint={line}
      accessibilityLabel={`${name}, ${price} ${period}`}
      accessibilityRole="radio"
      aria-disabled={disabled}
      aria-checked={isChosen}
      disabled={disabled}
      style={[
        styles.plan,
        isShortPhone && styles.shortPlan,
        isChosen && styles.chosenPlan,
      ]}
      onPress={onChoose}
    >
      <View style={[styles.mark, isChosen && styles.chosenMark]}>
        {isChosen && (
          <CheckIcon
            color={design.primaryForeground}
            height={14}
            strokeWidth={2.5}
            width={14}
          />
        )}
      </View>

      <View style={styles.words}>
        <Text style={styles.name}>{name}</Text>
        {line != null && <Text style={styles.small}>{line}</Text>}
      </View>

      <View style={[styles.cost, isShortPhone && styles.shortCost]}>
        <Text style={styles.price}>{price}</Text>
        <Text style={styles.small}>{period}</Text>
      </View>
    </Pressable>
  )
}

const MARK_SIDE = 22

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plan: {
      minHeight: 68,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    shortPlan: {
      minHeight: 48,
      paddingVertical: 4,
    },
    // The second half of the line is a shadow, so nothing moves when chosen.
    chosenPlan: {
      borderColor: design.primary,
      boxShadow: `0 0 0 1px ${design.primary}`,
    },
    mark: {
      width: MARK_SIDE,
      height: MARK_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.border,
      borderRadius: MARK_SIDE / 2,
    },
    chosenMark: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    words: {
      flex: 1,
    },
    name: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 22,
    },
    small: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    cost: {
      alignItems: 'flex-end',
    },
    shortCost: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 5,
    },
    price: {
      color: design.foreground,
      fontSize: 22,
      fontWeight: '700',
      letterSpacing: -0.4,
      lineHeight: 27,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
