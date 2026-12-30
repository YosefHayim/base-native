import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import { writeMoney } from './money-text'
import { OrderSummaryFold } from './order-summary-fold'
import {
  countPieces,
  explainChange,
  listAmountMistakes,
  listOrderParts,
  type OrderAmounts,
  type OrderChange,
  type OrderLine,
  type OrderPart,
  readLineCents,
  readPartsTotal,
} from './order-summary-sums'

export { writeMoney } from './money-text'
export type {
  OrderAmounts,
  OrderDiscount,
  OrderLine,
} from './order-summary-sums'
export { readOrderTotal } from './order-summary-sums'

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

interface OrderSummaryProps extends OrderAmounts {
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

type WriteAmount = (cents: number) => string

interface HeadingProps {
  title: string
  pieces: string
  isOpen: boolean
  isFoldable: boolean
  onPress: () => void
}

interface LineRowProps {
  line: OrderLine
  writeAmount: WriteAmount
  numberEffect: NumberEffect | undefined
}

interface PartRowProps {
  part: OrderPart
  words: OrderSummaryPriceWords
  writeAmount: WriteAmount
  numberEffect: NumberEffect | undefined
}

export function OrderSummary({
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
  variant = 'outline',
  words: passedWords,
  numberEffect,
  children,
  style,
  entrance,
}: OrderSummaryProps) {
  const styles = useStyles(createStyles)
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
  const hasOnlyLines = parts.length == 1
  const hasIncludedTax = taxIncluded && tax != null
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

  return (
    <Entrance preset={entrance} style={style}>
      <View style={[styles.card, variant == 'outline' && styles.outlined]}>
        <Heading
          isFoldable={isFoldable}
          isOpen={isOpen}
          pieces={words.countPieces(countPieces(lines))}
          title={words.title}
          onPress={toggleFold}
        />

        <OrderSummaryFold isOpen={isOpen}>
          <View style={styles.lines}>
            {lines.map(function showLine(line) {
              return (
                <LineRow
                  key={line.id}
                  line={line}
                  numberEffect={numberEffect}
                  writeAmount={writeAmount}
                />
              )
            })}
          </View>

          {children != null && <View style={styles.between}>{children}</View>}

          {hasOnlyLines == false && (
            <View style={styles.parts}>
              {parts.map(function showPart(part) {
                return (
                  <PartRow
                    key={part.id}
                    words={words}
                    numberEffect={numberEffect}
                    part={part}
                    writeAmount={writeAmount}
                  />
                )
              })}
            </View>
          )}
        </OrderSummaryFold>

        <View style={styles.total}>
          <View style={styles.totalRow}>
            <View style={styles.totalWords}>
              <Text style={styles.totalLabel}>{words.total}</Text>

              <CrossFade name={changeWords} style={styles.change}>
                <Text aria-hidden numberOfLines={2} style={styles.changeWords}>
                  {changeWords}
                </Text>
              </CrossFade>
            </View>

            <MovingNumber effect={numberEffect} style={styles.totalAmount}>
              {writeAmount(total)}
            </MovingNumber>
          </View>

          {hasIncludedTax && (
            <Text style={styles.quiet}>
              {`${words.taxIncluded} ${writeAmount(tax)}`}
            </Text>
          )}
        </View>

        <Announcement words={spokenChange} />
      </View>
    </Entrance>
  )
}

const CHANGE_MILLISECONDS = 6000
const TURN_MILLISECONDS = 200
const PHONE_WIDTH = 640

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

function Heading({ title, pieces, isOpen, isFoldable, onPress }: HeadingProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const turn = useTurn(isOpen)

  const words = (
    <>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.pieces}>{pieces}</Text>
    </>
  )

  if (isFoldable == false) {
    return <View style={styles.heading}>{words}</View>
  }

  function pickHeadingLook({ pressed }: PressableStateCallbackType) {
    return [styles.heading, pressed && styles.pressed]
  }

  const rotate = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  })

  return (
    <Pressable
      accessibilityLabel={`${title}, ${pieces}`}
      accessibilityRole="button"
      aria-expanded={isOpen}
      style={pickHeadingLook}
      onPress={onPress}
    >
      {words}
      <Animated.View style={{ transform: [{ rotate }] }}>
        <ChevronDownIcon color={design.mutedForeground} width={16} />
      </Animated.View>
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

function LineRow({ line, writeAmount, numberEffect }: LineRowProps) {
  const styles = useStyles(createStyles)
  const { title, description, quantity = 1, price, media } = line

  return (
    <View style={styles.line}>
      {media}

      <View style={styles.lineWords}>
        <Text style={styles.lineTitle}>{title}</Text>

        {description != null && <Text style={styles.quiet}>{description}</Text>}

        {quantity != 1 && (
          <Text
            style={styles.quiet}
          >{`${quantity} × ${writeAmount(price)}`}</Text>
        )}
      </View>

      <MovingNumber effect={numberEffect} style={styles.lineAmount}>
        {writeAmount(readLineCents(line))}
      </MovingNumber>
    </View>
  )
}

function PartRow({ part, words, writeAmount, numberEffect }: PartRowProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.part}>
      <Text
        style={[styles.partLabel, part.kind == 'discount' && styles.strong]}
      >
        {namePart(part, words)}
      </Text>

      <PartAmount
        words={words}
        numberEffect={numberEffect}
        part={part}
        writeAmount={writeAmount}
      />
    </View>
  )
}

function PartAmount({ part, words, writeAmount, numberEffect }: PartRowProps) {
  const styles = useStyles(createStyles)

  if (part.cents == null) {
    return <Text style={styles.quiet}>{words.notKnownYet}</Text>
  }

  if (part.kind == 'delivery' && part.cents == 0) {
    return <Text style={styles.partAmount}>{words.free}</Text>
  }

  return (
    <MovingNumber effect={numberEffect} style={styles.partAmount}>
      {writeAmount(part.cents)}
    </MovingNumber>
  )
}

const TOUCH_HEIGHT = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    card: {
      alignSelf: 'stretch',
    },
    outlined: {
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 18,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    heading: {
      minHeight: TOUCH_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      borderRadius: design.radiusMedium,
    },
    pressed: {
      opacity: 0.6,
    },
    title: {
      flex: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    pieces: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    lines: {
      gap: 14,
      paddingTop: 10,
      paddingBottom: 18,
    },
    line: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    lineWords: {
      flex: 1,
      gap: 2,
    },
    lineTitle: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
    lineAmount: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    between: {
      paddingBottom: 18,
    },
    parts: {
      gap: 10,
      paddingVertical: 16,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    part: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12,
    },
    partLabel: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
    strong: {
      color: design.foreground,
      fontWeight: '500',
    },
    partAmount: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    total: {
      gap: 2,
      paddingTop: 14,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    totalRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    totalLabel: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    // What changed goes under the word when both don't fit beside each other.
    totalWords: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 10,
    },
    change: {
      flexShrink: 1,
    },
    changeWords: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    totalAmount: {
      color: design.foreground,
      fontSize: 22,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.5,
      ...pickEvenLines(),
    },
  })

  return styles
}

// Android adds room above the letters, which pushes a large amount down.
function pickEvenLines() {
  if (Platform.OS == 'android') {
    return { includeFontPadding: false }
  }

  return {}
}

prepareStyles(createStyles)
