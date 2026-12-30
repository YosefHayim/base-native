import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  type View,
  type ViewStyle,
} from 'react-native'
import { useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import { useGiftCardOpenness } from './gift-card-ribbon'
import { canPay, type GiftCardState, readGiftCard } from './gift-card-rules'
import { writeMoney } from './money-text'
import { useToday } from './use-today'
import { writeDay } from './valid-days'

export interface GiftCardWords {
  giftCard: string
  open: string
  // On the foil over the code.
  scratchForCode: string
  showCode: string
  empty: string
  forName: (name: string) => string
  fromName: (name: string) => string
  leftOf: (amount: string) => string
  until: (day: string) => string
  ended: (day: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    giftCard: GiftCardWords
  }
}

export interface GiftCardProps {
  // The cents it was bought for.
  amount: number
  currency: string
  // The cents that are left. Without it nothing was spent.
  balance?: number
  validUntil?: Date
  to?: string
  from?: string
  message?: string
  // Lies under foil. Without it, such as while somebody gives it, there is none.
  code?: string
  onCodeShow?: () => void
  // Closed it is tied with a ribbon, and the amount is still a surprise.
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  // The device decides without it.
  today?: Date
  locale?: string
  words?: SomeWords<GiftCardWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// What is left on the card, and what opening it does.
export function useGiftCard({
  amount,
  currency,
  balance,
  validUntil,
  to,
  from,
  message,
  code,
  open,
  defaultOpen = true,
  onOpenChange,
  today,
  locale: passedLocale,
  words: passedWords,
}: GiftCardProps) {
  const vibrate = useVibration()
  const locale = useLocale(passedLocale)
  const words = useWords('giftCard', englishWords, passedWords)
  const shownDay = useToday(today)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const openness = useGiftCardOpenness(isOpen)
  const amountPlace = useRef<ComponentRef<typeof View>>(null)
  const hasPressedOpen = useRef(false)
  const [spokenWords, setSpokenWords] = useState('')

  const giftCard = readGiftCard({ amount, balance, validUntil }, shownDay)
  const isPaying = canPay(giftCard)
  const shownAmount = writeAmount(giftCard.left)
  const hasCode = code != null && isPaying
  const hasLetter = to != null || from != null || message != null
  let untilLine = null

  if (validUntil != null && giftCard.status != 'ended') {
    untilLine = words.until(writeDay(validUntil, locale))
  }

  function writeAmount(cents: number) {
    return writeMoney({ cents, currency, locale })
  }

  function describeStatus({ status }: GiftCardState): string {
    if (status == 'empty') {
      return words.empty
    }

    if (status == 'ended' && validUntil != null) {
      return words.ended(writeDay(validUntil, locale))
    }

    if (status == 'partlyUsed') {
      return words.leftOf(writeAmount(amount))
    }

    return ' '
  }

  function openCard() {
    hasPressedOpen.current = true
    vibrate('success')
    setSpokenWords(`${words.giftCard}, ${shownAmount}`)
    changeOpen(true)
  }

  // The button goes away with the ribbon, so the keyboard and the screen reader
  // move on to the amount.
  useEffect(
    function moveFocusToAmount() {
      if (isOpen && hasPressedOpen.current) {
        amountPlace.current?.focus()
      }

      hasPressedOpen.current = false
    },
    [isOpen],
  )

  return {
    words,
    isOpen,
    openness,
    openCard,
    spokenWords,
    isPaying,
    shownAmount,
    amountSize: pickAmountSize(shownAmount),
    statusLine: describeStatus(giftCard),
    untilLine,
    wasUsed: giftCard.left < amount,
    shareLeft: giftCard.shareLeft,
    hasLetter,
    hasInside: isOpen && (hasCode || hasLetter),
    // The amount takes the focus when the card opens.
    amountFocus: { ref: amountPlace, tabIndex: -1 as const },
  }
}

const englishWords = {
  giftCard: 'Gift card',
  open: 'Open',
  scratchForCode: 'Scratch here',
  showCode: 'Show code',
  empty: 'Nothing left',
  forName(name: string) {
    return `For ${name}`
  },
  fromName(name: string) {
    return `From ${name}`
  },
  leftOf(amount: string) {
    return `left of ${amount}`
  },
  until(day: string) {
    return `Until ${day}`
  },
  ended(day: string) {
    return `Ended ${day}`
  },
}

// Long amounts get smaller letters, so that no digit is ever cut off.
function pickAmountSize(shownAmount: string): number {
  if (shownAmount.length <= 10) {
    return 40
  }

  if (shownAmount.length <= 14) {
    return 30
  }

  return 20
}

interface GiftCardSideProps {
  isOpen: boolean
  openness: ReturnType<typeof useGiftCardOpenness>
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// The amount comes while the ribbon opens.
export function GiftCardFace({
  isOpen,
  openness,
  style,
  children,
}: GiftCardSideProps) {
  const opacity = openness.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  })

  return (
    <Animated.View
      aria-hidden={isOpen == false}
      inert={isOpen == false}
      style={[style, { opacity }]}
    >
      {children}
    </Animated.View>
  )
}

// What shows while the card is tied. It takes no presses once it is open.
export function GiftCardWrapping({
  isOpen,
  openness,
  style,
  children,
}: GiftCardSideProps) {
  const opacity = openness.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [1, 0, 0],
  })

  return (
    <Animated.View
      aria-hidden={isOpen}
      inert={isOpen}
      pointerEvents={pickTouches(isOpen)}
      style={[style, { opacity }]}
    >
      {children}
    </Animated.View>
  )
}

function pickTouches(isOpen: boolean): 'none' | 'auto' {
  if (isOpen) {
    return 'none'
  }

  return 'auto'
}

interface GiftCardOpenButtonProps {
  label: string
  onPress: () => void
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function GiftCardOpenButton({
  label,
  onPress,
  style,
  pressedStyle,
  children,
}: GiftCardOpenButtonProps) {
  function pickOpenLook({ pressed }: PressableStateCallbackType) {
    return [style, pressed && pressedStyle]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickOpenLook}
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
}
