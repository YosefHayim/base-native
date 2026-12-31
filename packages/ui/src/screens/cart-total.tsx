import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { useLocale } from '../design/locale'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { MovingNumber } from '../motion/moving-number/moving-number'
import { writeMoney } from '../shop/money-text'
import { Text } from '../words-and-labels/text/text'
import { type CartWords, useCartWords } from './cart-screen/words'

interface CartTotalProps {
  // Cents.
  total: number
  currency: string
  locale?: string | undefined
  // Fades the amount while it is still being worked out.
  counting?: boolean
  // Says that nobody could check the coupon, so the total isn't final.
  unchecked?: boolean
  words?: Partial<CartWords> | undefined
  style?: StyleProp<ViewStyle>
}

// What it all costs.
export function CartTotal({
  total,
  currency,
  locale: passedLocale,
  counting = false,
  unchecked = false,
  words: passedWords,
  style,
}: CartTotalProps) {
  const styles = useStyles(createStyles)
  const words = useCartWords(passedWords)
  const locale = useLocale(passedLocale)
  const amount = writeMoney({ cents: total, currency, locale })

  return (
    <View style={[styles.whole, style]}>
      <View style={styles.total}>
        <Text style={styles.totalLabel}>{words.total}</Text>
        <View style={counting && styles.uncertain}>
          <MovingNumber style={styles.totalAmount}>{amount}</MovingNumber>
        </View>
      </View>

      {unchecked && (
        <Text style={styles.unchecked}>{words.totalUnchecked}</Text>
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      gap: 12,
    },
    total: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 16,
    },
    totalLabel: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 28,
    },
    totalAmount: {
      color: design.foreground,
      fontSize: 22,
      fontVariant: ['tabular-nums'],
      fontWeight: '700',
      letterSpacing: -0.5,
      lineHeight: 28,
    },
    uncertain: {
      opacity: 0.4,
    },
    unchecked: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
