import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import type { OrderPart } from '../../shop/order-summary/sums'
import { Text } from '../../words-and-labels/text/text'
import type { CartDelivery } from '../cart-items'
import type { CartWords } from './words'

interface CartSumsProps {
  parts: readonly OrderPart[]
  delivery: CartDelivery
  linesCents: number
  freeDeliveryFrom: number | undefined
  words: CartWords
  writeAmount: (cents: number) => string
  // The coupon, between the way to free delivery and the sums.
  children: ReactNode
}

export function CartSums({
  parts,
  delivery,
  linesCents,
  freeDeliveryFrom,
  words,
  writeAmount,
  children,
}: CartSumsProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.whole}>
      {freeDeliveryFrom != null && delivery.kind != 'unknown' && (
        <WayToFreeDelivery
          delivery={delivery}
          filledShare={linesCents / freeDeliveryFrom}
          words={words}
          writeAmount={writeAmount}
        />
      )}

      {children}

      <View style={styles.sums}>
        {parts.map(function showPart(part) {
          return (
            <View key={part.id} style={styles.sum}>
              <Text style={styles.label}>{namePart(part, words)}</Text>
              <MovingNumber style={styles.amount}>
                {writePartAmount({ part, words, writeAmount })}
              </MovingNumber>
            </View>
          )
        })}
      </View>
    </View>
  )
}

function namePart(part: OrderPart, words: CartWords): string {
  switch (part.kind) {
    case 'discount':
      return part.label ?? words.coupon

    case 'delivery':
      return words.delivery

    default:
      return words.subtotal
  }
}

interface PartAmount {
  part: OrderPart
  words: CartWords
  writeAmount: (cents: number) => string
}

function writePartAmount({ part, words, writeAmount }: PartAmount): string {
  if (part.cents == null) {
    return words.deliveryUnknown
  }

  if (part.kind == 'delivery' && part.cents == 0) {
    return words.free
  }

  return writeAmount(part.cents)
}

interface WayToFreeDeliveryProps {
  delivery: CartDelivery
  filledShare: number
  words: CartWords
  writeAmount: (cents: number) => string
}

// Says exactly what is missing. The line is the same thing for the eye.
function WayToFreeDelivery({
  delivery,
  filledShare,
  words,
  writeAmount,
}: WayToFreeDeliveryProps) {
  const styles = useStyles(createStyles)
  let sentence = words.freeNow
  let share = 1

  if (delivery.kind == 'paid') {
    const missing = writeAmount(delivery.centsUntilFree ?? 0)

    sentence = words.untilFree.replace('{amount}', missing)
    share = filledShare
  }

  return (
    <View style={styles.way}>
      <Text style={styles.wayWords}>{sentence}</Text>
      <View aria-hidden style={styles.wayTrack}>
        <View style={[styles.wayFilled, { flexGrow: share }]} />
        <View style={{ flexGrow: 1 - share }} />
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      gap: 20,
    },
    sums: {
      gap: 8,
    },
    sum: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 16,
    },
    label: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    amount: {
      color: design.foreground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
      lineHeight: 21,
    },
    way: {
      gap: 10,
    },
    wayWords: {
      color: design.foreground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
      lineHeight: 21,
    },
    wayTrack: {
      height: 4,
      flexDirection: 'row',
      overflow: 'hidden',
      borderRadius: 2,
      backgroundColor: design.secondary,
    },
    wayFilled: {
      borderRadius: 2,
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
