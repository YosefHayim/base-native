import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import type { NumberEffect } from '../motion/moving-number'
import { writeMoney } from './money-text'
import {
  countPieces,
  explainChange,
  listAmountMistakes,
  listOrderParts,
  type OrderAmounts,
  type OrderChange,
  type OrderPart,
  readPartsTotal,
} from './order-summary-sums'

export type OrderSummaryFolding = 'phone' | 'always' | 'never'

export type OrderSummaryVariant = 'outline' | 'ghost'

export interface OrderSummaryPriceWords {
  subtotal: string
  delivery: string
  tax: string
  total: string
  free: string
  notKnownYet: string
  taxIncluded: string
  countPieces: (pieces: number) => string
}

interface OrderSummaryWords extends OrderSummaryPriceWords {
  title: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    orderSummary: OrderSummaryWords
  }
}

const englishWords = {
  title: 'Your order',
  subtotal: 'Subtotal',
  delivery: 'Delivery',
  tax: 'Tax',
  total: 'Total',
  free: 'Free',
  notKnownYet: 'Next step',
  taxIncluded: 'Includes tax of',
  countPieces: function countInEnglish(pieces: number) {
    if (pieces == 1) {
      return '1 item'
    }

    return `${pieces} items`
  },
}

export interface OrderSummaryProps extends OrderAmounts {
  currency: string
  locale?: string
  title?: string
  folding?: OrderSummaryFolding
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  variant?: OrderSummaryVariant
  words?: SomeWords<OrderSummaryWords>
  numberEffect?: NumberEffect
  // Between the lines and the sums, such as a coupon field.
  children?: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

const CHANGE_MILLISECONDS = 6000
const TURN_MILLISECONDS = 200
const PHONE_WIDTH = 640

// The sums, the words and whether the lines are folded away.
export function useOrderSummary({
  lines,
  discounts,
  delivery,
  tax,
  taxIncluded = false,
  currency,
  locale: passedLocale,
  title: passedTitle,
  folding = 'phone',
  open,
  defaultOpen = false,
  onOpenChange,
  words: passedWords,
}: OrderSummaryProps) {
  const locale = useLocale(passedLocale)
  const screen = useWindowDimensions()
  const folded = useControlledOpen(open, defaultOpen, onOpenChange)

  const words = useWords('orderSummary', englishWords, {
    ...passedWords,
    title: passedTitle ?? passedWords?.title,
  })
  const parts = listOrderParts({
    lines,
    discounts,
    delivery,
    tax,
    taxIncluded,
  })
  const total = readPartsTotal(parts)
  const change = useRecentChange(parts)

  const isFoldable = canFold(folding, screen.width)
  const isOpen = folded.isOpen || isFoldable == false
  const mistakes = listAmountMistakes({ lines, discounts }).join(' ')

  useEffect(
    function warnDeveloper() {
      if (__DEV__ && mistakes != '') {
        console.warn(`OrderSummary: ${mistakes}`)
      }
    },
    [mistakes],
  )

  function writeAmount(cents: number) {
    return writeMoney({ cents, currency, locale })
  }

  function toggleFold() {
    folded.changeOpen(folded.isOpen == false)
  }

  function describeChange({ cents, changedParts }: OrderChange) {
    const reasons = changedParts.map(function nameChangedPart(part) {
      return namePart(part, words)
    })
    const amount = writeMoney({ cents, currency, locale, hasPlus: true })

    return `${amount} ${reasons.join(', ')}`
  }

  let changeWords = ''
  let spokenChange = ''

  if (change != null) {
    changeWords = describeChange(change)
    spokenChange = `${words.total} ${writeAmount(total)}, ${changeWords}`
  }

  let includedTaxLine = null

  if (taxIncluded && tax != null) {
    includedTaxLine = `${words.taxIncluded} ${writeAmount(tax)}`
  }

  const namedParts = parts.map(function addName(part) {
    return { ...part, name: namePart(part, words) }
  })

  return {
    words,
    pieces: words.countPieces(countPieces(lines)),
    parts: namedParts,
    hasOnlyLines: parts.length == 1,
    totalText: writeAmount(total),
    includedTaxLine,
    changeWords,
    spokenChange,
    isFoldable,
    isOpen,
    toggleFold,
    writeAmount,
  }
}

function canFold(folding: OrderSummaryFolding, screenWidth: number): boolean {
  switch (folding) {
    case 'always':
      return true

    case 'never':
      return false

    case 'phone':
      return screenWidth < PHONE_WIDTH
  }
}

// What moved the total stands beside it for a moment.
function useRecentChange(parts: readonly OrderPart[]): OrderChange | null {
  const key = JSON.stringify(parts)
  const [seen, setSeen] = useState({ key, parts })
  const [change, setChange] = useState<OrderChange | null>(null)

  if (seen.key != key) {
    const nextChange = explainChange(seen.parts, parts)

    setSeen({ key, parts })

    if (nextChange != null) {
      setChange(nextChange)
    }
  }

  useEffect(
    function forgetAfterAMoment() {
      if (change == null) {
        return
      }

      const timer = setTimeout(function forget() {
        setChange(null)
      }, CHANGE_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(timer)
      }
    },
    [change],
  )

  return change
}

function namePart(part: OrderPart, words: OrderSummaryPriceWords): string {
  switch (part.kind) {
    case 'lines':
      return words.subtotal

    case 'discount':
      return part.label ?? ''

    case 'delivery':
      return words.delivery

    case 'tax':
      return words.tax
  }
}

interface OrderSummaryHeadingProps {
  spokenName: string
  isOpen: boolean
  isFoldable: boolean
  onPress: () => void
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  // Turns over when the order opens.
  arrow: ReactNode
  children: ReactNode
}

// A button where the order can fold, and a plain line where it can't.
export function OrderSummaryHeading({
  spokenName,
  isOpen,
  isFoldable,
  onPress,
  style,
  pressedStyle,
  arrow,
  children,
}: OrderSummaryHeadingProps) {
  const turn = useTurn(isOpen)

  if (isFoldable == false) {
    return <View style={style}>{children}</View>
  }

  function pickHeadingLook({ pressed }: PressableStateCallbackType) {
    return [style, pressed && pressedStyle]
  }

  const rotate = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  })

  return (
    <Pressable
      accessibilityLabel={spokenName}
      accessibilityRole="button"
      aria-expanded={isOpen}
      style={pickHeadingLook}
      onPress={onPress}
    >
      {children}
      <Animated.View style={{ transform: [{ rotate }] }}>{arrow}</Animated.View>
    </Pressable>
  )
}

function useTurn(isOpen: boolean): Animated.Value {
  const timeScale = useTimeScale()
  const turn = useAnimatedValue(Number(isOpen))

  useEffect(
    function turnChevron() {
      const turning = Animated.timing(turn, {
        toValue: Number(isOpen),
        duration: TURN_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      turning.start()

      return function stopTurning() {
        turning.stop()
      }
    },
    [isOpen, turn, timeScale],
  )

  return turn
}
