import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { MovingNumber } from '../motion/moving-number/moving-number'
import { Text } from '../words-and-labels/text/text'
import { ChangeLine } from './dashboard-screen/lines'
import {
  type DashboardChange,
  pickFigureSize,
  writeSpokenNumber,
} from './dashboard-screen/parts'
import { ScreenRowArrow } from './screen-row'

interface LeadingFigureProps {
  label: string
  // Already written for the reader, such as €2,480.
  amount: string
  change?: DashboardChange | undefined
  onPress?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

// The one number that leads: its name, how much, and how it moved.
export function LeadingFigure({
  label,
  amount,
  change,
  onPress,
  style,
}: LeadingFigureProps) {
  const styles = useStyles(createStyles)
  const fontSize = pickFigureSize(amount)

  const inside = (
    <>
      <View style={styles.top}>
        <Text accessibilityRole="header" style={styles.label}>
          {label}
        </Text>
        {onPress != null && <ScreenRowArrow />}
      </View>
      <MovingNumber
        numberOfLines={1}
        style={[styles.figure, { fontSize, lineHeight: fontSize * 1.15 }]}
      >
        {amount}
      </MovingNumber>
      {change != null && <ChangeLine change={change} isLarge={true} />}
    </>
  )

  if (onPress == null) {
    return <View style={[styles.leading, style]}>{inside}</View>
  }

  return (
    <Pressable
      accessibilityLabel={writeSpokenNumber({ label, amount, change })}
      accessibilityRole="button"
      style={[styles.leading, style]}
      onPress={onPress}
    >
      {inside}
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    leading: {
      paddingBottom: 28,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    label: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 22,
    },
    figure: {
      color: design.foreground,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
      letterSpacing: -2,
    },
  })

  return styles
}

prepareStyles(createStyles)
