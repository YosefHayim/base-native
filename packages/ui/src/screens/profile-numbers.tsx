import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design/design'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  MovingNumber,
  type NumberEffect,
} from '../motion/moving-number/moving-number'
import { Text } from '../words-and-labels/text/text'

export interface ProfileNumber {
  id: string
  // Already written for the reader, such as 1,204.
  amount: string
  label: string
  onPress?: () => void
}

interface ProfileNumbersProps {
  // Without any, nothing is shown.
  numbers?: readonly ProfileNumber[] | undefined
  numberEffect?: NumberEffect | undefined
  style?: StyleProp<ViewStyle>
}

// The row of numbers about a person, such as followers.
export function ProfileNumbers({
  numbers = [],
  numberEffect,
  style,
}: ProfileNumbersProps) {
  const styles = useStyles(createStyles)

  if (numbers.length == 0) {
    return null
  }

  return (
    <View style={[styles.numbers, style]}>
      {numbers.map(function drawNumber(number) {
        return (
          <NumberPlace effect={numberEffect} key={number.id} number={number} />
        )
      })}
    </View>
  )
}

interface NumberPlaceProps {
  number: ProfileNumber
  effect: NumberEffect | undefined
}

function NumberPlace({ number, effect }: NumberPlaceProps) {
  const styles = useStyles(createStyles)

  const inside = (
    <>
      <MovingNumber effect={effect} style={styles.amount}>
        {number.amount}
      </MovingNumber>
      <Text style={styles.numberLabel}>{number.label}</Text>
    </>
  )

  if (number.onPress == null) {
    return (
      <View
        accessibilityLabel={`${number.amount} ${number.label}`}
        accessible={true}
        style={styles.number}
      >
        {inside}
      </View>
    )
  }

  function pickNumberLook({ pressed }: PressableStateCallbackType) {
    return [styles.number, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={`${number.amount} ${number.label}`}
      accessibilityRole="button"
      style={pickNumberLook}
      onPress={number.onPress}
    >
      {inside}
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    numbers: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 32,
      rowGap: 12,
    },
    number: {
      minHeight: TOUCH_SIDE,
    },
    amount: {
      color: design.foreground,
      fontSize: 22,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 28,
    },
    numberLabel: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    pressed: {
      opacity: 0.55,
    },
  })

  return styles
}

prepareStyles(createStyles)
