import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  Keyboard,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { useKeyboardTop } from '../fields/keyboard-form-top'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber } from '../motion/moving-number'
import { Stepper } from '../navigation/stepper'
import { ScreenButton } from '../screens/screen-button'
import { Text } from '../words-and-labels/text'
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

interface BuyBarProps {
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

export function BuyBar({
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
  bottomInset = 0,
  locale: passedLocale,
  words: passedWords,
  style,
  entrance,
}: BuyBarProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const locale = useLocale(passedLocale)
  const words = useWords('buyBar', englishWords, passedWords)
  const keyboardTop = useKeyboardTop()
  const frameRef = useRef<ViewInstance>(null)

  const [currentAmount, setCurrentAmount] = useOwnValue(
    passedAmount,
    defaultAmount,
    onAmountChange,
  )
  const [moment, setMoment] = useState<BuyMoment>('idle')
  const [willBeTold, setWillBeTold] = useState(false)
  const [frameBottom, setFrameBottom] = useState(0)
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

  function measureNewSize() {
    measureBottom(frameRef.current, setFrameBottom)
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
    function findCoveredPart() {
      if (keyboardTop != null) {
        measureBottom(frameRef.current, setFrameBottom)
      }
    },
    [keyboardTop],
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

  const button = pickButton({
    answer,
    moment,
    words,
    canTell,
  })
  const isWaitingForStock = willBeTold && answer == 'soldOut'
  let handlePress = handleBuy
  let spokenNews = ''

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

  return (
    <Entrance preset={entrance} style={[styles.whole, style]}>
      <View
        collapsable={false}
        ref={frameRef}
        style={[
          styles.bar,
          {
            paddingBottom: pickRoomBelow({
              bottomInset,
              frameBottom,
              keyboardTop,
            }),
          },
        ]}
        onLayout={measureNewSize}
      >
        <View style={styles.inside}>
          <View style={styles.priceAndAmount}>
            <View style={styles.prices}>
              <View style={styles.priceLine}>
                <MovingNumber
                  style={[styles.price, isOpen == false && styles.quietPrice]}
                >
                  {writePrice(price * amount)}
                </MovingNumber>

                {oldPrice != null && (
                  <Text
                    accessibilityLabel={words.priceBefore(
                      writePrice(oldPrice * amount),
                    )}
                    style={styles.oldPrice}
                  >
                    {writePrice(oldPrice * amount)}
                  </Text>
                )}
              </View>

              <Text
                style={[styles.caption, moment == 'failed' && styles.problem]}
              >
                {caption}
              </Text>
            </View>

            {isOpen && (
              <Stepper
                disabled={moment == 'busy'}
                entrance="none"
                max={mostAmount}
                min={1}
                value={amount}
                onValueChange={changeAmount}
              />
            )}
          </View>

          <View style={styles.button}>
            <ScreenButton
              disabled={button.isClosed || isWaitingForStock}
              isWaiting={moment == 'busy' || waitsForKeyboard}
              label={button.label}
              sign={<ButtonSign isQuiet={button.isQuiet} name={button.sign} />}
              variant={pickVariant(button.isQuiet)}
              onPress={handlePress}
            />
          </View>
        </View>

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

interface ButtonSignProps {
  name: IconName
  isQuiet: boolean
}

function ButtonSign({ name, isQuiet }: ButtonSignProps) {
  if (isQuiet) {
    return <Icon color="foreground" height={18} name={name} width={18} />
  }

  return <Icon color="primaryForeground" height={18} name={name} width={18} />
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

function pickVariant(isQuiet: boolean): 'main' | 'outline' {
  if (isQuiet) {
    return 'outline'
  }

  return 'main'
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
  frameBottom: number
  keyboardTop: number | null
}

// The keyboard covers the safe area, so only one of them needs room.
function pickRoomBelow({
  bottomInset,
  frameBottom,
  keyboardTop,
}: RoomBelow): number {
  if (keyboardTop == null) {
    return bottomInset + BAR_PADDING
  }

  return Math.max(frameBottom - keyboardTop, 0) + BAR_PADDING
}

const BAR_PADDING = 12
const FEW_LEFT = 5
const ADDED_MILLISECONDS = 2000

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    bar: {
      paddingTop: BAR_PADDING,
      paddingHorizontal: 16,
      borderTopWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    // The button goes under the price where the two don't fit beside each other.
    inside: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 20,
      rowGap: 12,
    },
    priceAndAmount: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 280,
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 12,
    },
    prices: {
      flex: 1,
    },
    priceLine: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      columnGap: 8,
    },
    // As high as the buttons beside it, so all of them share one middle.
    price: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: design.controlHeight,
    },
    quietPrice: {
      color: design.mutedForeground,
    },
    oldPrice: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
      textDecorationLine: 'line-through',
    },
    caption: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    problem: {
      color: design.destructiveInk,
    },
    button: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 240,
    },
  })

  return styles
}

prepareStyles(createStyles)
