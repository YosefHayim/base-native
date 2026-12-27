import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import type { CartDelivery } from './cart-items'
import type { CartWords } from './cart-screen-words'
import { MovingNumber } from './moving-number'
import type { OrderPart } from './order-summary-sums'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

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
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.whole}>
      {freeDeliveryFrom != null && delivery.kind != 'unknown' && (
        <WayToFreeDelivery
          delivery={delivery}
          filledShare={linesCents / freeDeliveryFrom}
          words={words}
          writeAmount={writeAmount}
        />
      )}

      {children}

      <View style={looks.sums}>
        {parts.map(function showPart(part) {
          return (
            <View key={part.id} style={looks.sum}>
              <Text style={looks.label}>{namePart(part, words)}</Text>
              <MovingNumber style={looks.amount}>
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
  const looks = useLooks(describeLooks)
  let sentence = words.freeNow
  let share = 1

  if (delivery.kind == 'paid') {
    const missing = writeAmount(delivery.centsUntilFree ?? 0)

    sentence = words.untilFree.replace('{amount}', missing)
    share = filledShare
  }

  return (
    <View style={looks.way}>
      <Text style={looks.wayWords}>{sentence}</Text>
      <View aria-hidden style={looks.wayTrack}>
        <View style={[looks.wayFilled, { flexGrow: share }]} />
        <View style={{ flexGrow: 1 - share }} />
      </View>
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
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
      color: theme.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    amount: {
      color: theme.foreground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
      lineHeight: 21,
    },
    way: {
      gap: 10,
    },
    wayWords: {
      color: theme.foreground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
      lineHeight: 21,
    },
    wayTrack: {
      height: 4,
      flexDirection: 'row',
      overflow: 'hidden',
      borderRadius: 2,
      backgroundColor: theme.secondary,
    },
    wayFilled: {
      borderRadius: 2,
      backgroundColor: theme.primary,
    },
  })

  return looks
}

prepareLooks(describeLooks)
