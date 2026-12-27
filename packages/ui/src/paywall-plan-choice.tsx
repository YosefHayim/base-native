import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Icon } from './icon'
import { Text } from './text'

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
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityHint={line}
      accessibilityLabel={`${name}, ${price} ${period}`}
      accessibilityRole="radio"
      accessibilityState={{ checked: isChosen, disabled }}
      aria-checked={isChosen}
      disabled={disabled}
      style={[
        looks.plan,
        isShortPhone && looks.shortPlan,
        isChosen && looks.chosenPlan,
      ]}
      onPress={onChoose}
    >
      <View style={[looks.mark, isChosen && looks.chosenMark]}>
        {isChosen && (
          <Icon
            color={design.primaryForeground}
            height={14}
            name="check"
            strokeWidth={2.5}
            width={14}
          />
        )}
      </View>

      <View style={looks.words}>
        <Text style={looks.name}>{name}</Text>
        {line != null && <Text style={looks.small}>{line}</Text>}
      </View>

      <View style={[looks.cost, isShortPhone && looks.shortCost]}>
        <Text style={looks.price}>{price}</Text>
        <Text style={looks.small}>{period}</Text>
      </View>
    </Pressable>
  )
}

const MARK_SIDE = 22

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      outlineColor: design.transparent,
      outlineStyle: 'solid',
      outlineWidth: 1,
    },
    shortPlan: {
      minHeight: 48,
      paddingVertical: 4,
    },
    // The second half of the line is an outline, so nothing moves when chosen.
    chosenPlan: {
      borderColor: design.primary,
      outlineColor: design.primary,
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

  return looks
}

prepareLooks(describeLooks)
