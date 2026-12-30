import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Keyboard,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { useKeyboardTop } from '../fields/keyboard-form-top'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import type { IconName } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  type BuyAnswer,
  type BuyableStock,
  isAtCustomerLimit,
  keepBuyableAmount,
  readBuyAnswer,
  readMostAmount,
  readOldPrice,
} from './buy-bar-rules'
import { writeMoney } from './money-text'

export interface BuyBarWords {
  buy: string
  added: string
  soldOut: string
  tellMe: string
  // After somebody asked to hear about it.
  willTell: string
  // Something went wrong, such as no connection.
  failed: string
  cartHasAll: string
  onlyLeft: (count: number) => string
  limit: (count: number) => string
  each: (price: string) => string
  priceBefore: (price: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    buyBar: BuyBarWords
  }
}

export interface BuyBarProps {
  // The cents of one.
  price: number
  priceBefore?: number
  currency: string
  onBuy: (amount: number) => Promise<void> | void
  // Shown when it is sold out. Without it the button is closed.
  onTellMe?: () => Promise<void> | void
  amount?: number
  defaultAmount?: number
  onAmountChange?: (amount: number) => void
  inStock?: number
  limitPerCustomer?: number
  amountInCart?: number
  // The place at the lower edge of the phone where nothing may stand.
  bottomInset?: number
  locale?: string
  words?: SomeWords<BuyBarWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

type BuyMoment = 'idle' | 'busy' | 'added' | 'failed'

const FEW_LEFT = 5
const ADDED_MILLISECONDS = 2000

// Everything the bar knows: what it says, and what a press does.
export function useBuyBar({
  price,
  priceBefore,
  currency,
  onBuy,
  onTellMe,
  amount: passedAmount,
  defaultAmount = 1,
  onAmountChange,
  inStock,
  limitPerCustomer,
  amountInCart,
  locale: passedLocale,
  words: passedWords,
}: BuyBarProps) {
  const vibrate = useVibration()
  const locale = useLocale(passedLocale)
  const words = useWords('buyBar', englishWords, passedWords)
  const keyboardTop = useKeyboardTop()

  const [currentAmount, setCurrentAmount] = useOwnValue(
    passedAmount,
    defaultAmount,
    onAmountChange,
  )
  const [moment, setMoment] = useState<BuyMoment>('idle')
  const [willBeTold, setWillBeTold] = useState(false)
  // A typed amount only counts once the keyboard is gone.
  const [waitsForKeyboard, setWaitsForKeyboard] = useState(false)

  const stock = { inStock, limitPerCustomer, amountInCart }
  const answer = readBuyAnswer(stock)
  const mostAmount = readMostAmount(stock)
  const amount = keepBuyableAmount(currentAmount, mostAmount)
  const oldPrice = readOldPrice(price, priceBefore)
  const isOpen = answer == 'open'
  const canTell = onTellMe != null
  const caption = pickCaption({
    answer,
    moment,
    amount,
    stock,
    eachPrice: writePrice(price),
    willBeTold,
    canTell,
    words,
  })

  function writePrice(cents: number) {
    return writeMoney({ cents, currency, locale })
  }

  function changeAmount(nextAmount: number) {
    setMoment('idle')
    setCurrentAmount(nextAmount)
  }

  async function run(job: () => Promise<void> | void) {
    setMoment('busy')

    try {
      await job()
      vibrate('success')
      setMoment('added')
    } catch {
      vibrate('warning')
      setMoment('failed')
    }
  }

  function buyNow() {
    run(function buyThisMany() {
      return onBuy(amount)
    })
  }

  function handleBuy() {
    if (keyboardTop == null) {
      buyNow()
      return
    }

    setWaitsForKeyboard(true)
    Keyboard.dismiss()
  }

  function handleTellMe() {
    run(async function askToHear() {
      await onTellMe?.()
      setWillBeTold(true)
    })
  }

  const buyAfterTyping = useEffectEvent(function buyAfterTyping() {
    setWaitsForKeyboard(false)
    buyNow()
  })

  useEffect(
    function buyOnceKeyboardIsGone() {
      if (waitsForKeyboard == false || keyboardTop != null) {
        return
      }

      const timer = setTimeout(function buy() {
        buyAfterTyping()
      }, 0)

      return function stopBuying() {
        clearTimeout(timer)
      }
    },
    [keyboardTop, waitsForKeyboard],
  )

  useEffect(
    function offerToBuyAgain() {
      if (moment != 'added') {
        return
      }

      const timer = setTimeout(function forgetAdded() {
        setMoment('idle')
      }, ADDED_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(timer)
      }
    },
    [moment],
  )

  const face = pickButton({ answer, moment, words, canTell })
  const isWaitingForStock = willBeTold && answer == 'soldOut'
  let handlePress = handleBuy
  let spokenNews = ''
  let shownOldPrice = null

  if (answer == 'soldOut') {
    handlePress = handleTellMe
  }

  if (moment == 'failed') {
    spokenNews = words.failed
  }

  if (moment == 'added' && isOpen) {
    spokenNews = words.added
  }

  if (isWaitingForStock) {
    spokenNews = words.willTell
  }

  if (oldPrice != null) {
    const oldTotal = writePrice(oldPrice * amount)

    shownOldPrice = {
      accessibilityLabel: words.priceBefore(oldTotal),
      children: oldTotal,
    }
  }

  return {
    total: writePrice(price * amount),
    oldPrice: shownOldPrice,
    caption,
    hasFailed: moment == 'failed',
    isOpen,
    stepper: {
      disabled: moment == 'busy',
      max: mostAmount,
      min: 1,
      value: amount,
      onValueChange: changeAmount,
    },
    button: {
      disabled: face.isClosed || isWaitingForStock,
      isWaiting: moment == 'busy' || waitsForKeyboard,
      label: face.label,
      onPress: handlePress,
    },
    buttonSign: face.sign,
    isQuietButton: face.isQuiet,
    spokenNews,
  }
}

interface BuyBarFrameProps {
  bottomInset: number | undefined
  // The room kept below the last line of the bar.
  padding: number
  entrance: EntrancePreset | undefined
  style: StyleProp<ViewStyle>
  barStyle: StyleProp<ViewStyle>
  spokenNews: string
  children: ReactNode
}

// The bar stays above the keyboard, and reads its news aloud.
export function BuyBarFrame({
  bottomInset = 0,
  padding,
  entrance,
  style,
  barStyle,
  spokenNews,
  children,
}: BuyBarFrameProps) {
  const keyboardTop = useKeyboardTop()
  const frameRef = useRef<ViewInstance>(null)
  const [frameBottom, setFrameBottom] = useState(0)

  const roomBelow = pickRoomBelow({
    bottomInset,
    padding,
    frameBottom,
    keyboardTop,
  })

  function measureNewSize() {
    measureBottom(frameRef.current, setFrameBottom)
  }

  useEffect(
    function findCoveredPart() {
      if (keyboardTop != null) {
        measureBottom(frameRef.current, setFrameBottom)
      }
    },
    [keyboardTop],
  )

  return (
    <Entrance preset={entrance} style={style}>
      <View
        collapsable={false}
        ref={frameRef}
        style={[barStyle, { paddingBottom: roomBelow }]}
        onLayout={measureNewSize}
      >
        {children}

        <Announcement words={spokenNews} />
      </View>
    </Entrance>
  )
}

const englishWords = {
  buy: 'Add to cart',
  added: 'Added',
  soldOut: 'Sold out',
  tellMe: "Tell me when it's back",
  willTell: "We'll tell you when it's back",
  failed: 'That did not work. Try again.',
  cartHasAll: 'Your cart has all you can get',
  onlyLeft(count: number) {
    return `Only ${count} left`
  },
  limit(count: number) {
    return `At most ${count} for each customer`
  },
  each(price: string) {
    return `${price} each`
  },
  // Only heard, with a screen reader.
  priceBefore(price: string) {
    return `Before ${price}`
  },
}

interface ButtonChoice {
  answer: BuyAnswer
  moment: BuyMoment
  words: BuyBarWords
  canTell: boolean
}

interface ButtonFace {
  label: string
  sign: IconName
  isQuiet: boolean
  isClosed: boolean
}

function pickButton({
  answer,
  moment,
  words,
  canTell,
}: ButtonChoice): ButtonFace {
  if (answer == 'soldOut' && canTell) {
    return {
      label: words.tellMe,
      sign: 'bell',
      isQuiet: true,
      isClosed: false,
    }
  }

  if (answer == 'soldOut') {
    return { label: words.soldOut, sign: 'bag', isQuiet: true, isClosed: true }
  }

  if (moment == 'added') {
    return {
      label: words.added,
      sign: 'check',
      isQuiet: false,
      isClosed: false,
    }
  }

  return {
    label: words.buy,
    sign: 'bag',
    isQuiet: false,
    isClosed: answer == 'cartHasAll',
  }
}

interface CaptionChoice {
  answer: BuyAnswer
  moment: BuyMoment
  amount: number
  stock: BuyableStock
  eachPrice: string
  willBeTold: boolean
  canTell: boolean
  words: BuyBarWords
}

// One line for the news that matters most. It is there even when it is empty,
// so the bar never changes its height.
function pickCaption({
  answer,
  moment,
  amount,
  stock,
  eachPrice,
  willBeTold,
  canTell,
  words,
}: CaptionChoice): string {
  if (moment == 'failed') {
    return words.failed
  }

  if (willBeTold && answer == 'soldOut') {
    return words.willTell
  }

  if (answer == 'soldOut' && canTell) {
    return words.soldOut
  }

  // The closed button says it already.
  if (answer == 'soldOut') {
    return ' '
  }

  if (answer == 'cartHasAll') {
    return words.cartHasAll
  }

  if (stock.limitPerCustomer != null && isAtCustomerLimit(amount, stock)) {
    return words.limit(stock.limitPerCustomer)
  }

  if (stock.inStock != null && isNearlyGone(amount, stock.inStock)) {
    return words.onlyLeft(stock.inStock)
  }

  if (amount > 1) {
    return words.each(eachPrice)
  }

  return ' '
}

function isNearlyGone(amount: number, inStock: number): boolean {
  return inStock <= FEW_LEFT || amount >= inStock
}

function measureBottom(
  frame: ViewInstance | null,
  tellBottom: (bottom: number) => void,
) {
  frame?.measureInWindow(function readBottom(_left, top, _width, height) {
    tellBottom(top + height)
  })
}

interface RoomBelow {
  bottomInset: number
  padding: number
  frameBottom: number
  keyboardTop: number | null
}

// The keyboard covers the safe area, so only one of them needs room.
function pickRoomBelow({
  bottomInset,
  padding,
  frameBottom,
  keyboardTop,
}: RoomBelow): number {
  if (keyboardTop == null) {
    return bottomInset + padding
  }

  return Math.max(frameBottom - keyboardTop, 0) + padding
}
