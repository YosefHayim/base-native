import { Platform, StyleSheet, View } from 'react-native'
import { TOUCH_SIDE } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { CrossFade } from '../motion/cross-fade'
import { Entrance } from '../motion/entrance'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import { OrderSummaryFold } from './order-summary-fold'
import {
  OrderSummaryHeading,
  type OrderSummaryPriceWords,
  type OrderSummaryProps,
  useOrderSummary,
} from './order-summary-parts'
import {
  type OrderLine,
  type OrderPart,
  readLineCents,
} from './order-summary-sums'

export { writeMoney } from './money-text'
export type {
  OrderSummaryFolding,
  OrderSummaryPriceWords,
  OrderSummaryVariant,
} from './order-summary-parts'
export type {
  OrderAmounts,
  OrderDiscount,
  OrderLine,
} from './order-summary-sums'
export { readOrderTotal } from './order-summary-sums'

export function OrderSummary(settings: OrderSummaryProps) {
  const { variant = 'outline', numberEffect, children } = settings
  const styles = useStyles(createStyles)
  const design = useDesign()
  const order = useOrderSummary(settings)

  return (
    <Entrance preset={settings.entrance} style={settings.style}>
      <View style={[styles.card, variant == 'outline' && styles.outlined]}>
        <OrderSummaryHeading
          arrow={<ChevronDownIcon color={design.mutedForeground} width={16} />}
          isFoldable={order.isFoldable}
          isOpen={order.isOpen}
          pressedStyle={styles.pressed}
          spokenName={`${order.words.title}, ${order.pieces}`}
          style={styles.heading}
          onPress={order.toggleFold}
        >
          <Text style={styles.title}>{order.words.title}</Text>
          <Text style={styles.pieces}>{order.pieces}</Text>
        </OrderSummaryHeading>

        <OrderSummaryFold isOpen={order.isOpen}>
          <View style={styles.lines}>
            {settings.lines.map(function showLine(line) {
              return (
                <LineRow
                  key={line.id}
                  line={line}
                  numberEffect={numberEffect}
                  writeAmount={order.writeAmount}
                />
              )
            })}
          </View>

          {children != null && <View style={styles.between}>{children}</View>}

          {order.hasOnlyLines == false && (
            <View style={styles.parts}>
              {order.parts.map(function showPart(part) {
                return (
                  <PartRow
                    key={part.id}
                    name={part.name}
                    words={order.words}
                    numberEffect={numberEffect}
                    part={part}
                    writeAmount={order.writeAmount}
                  />
                )
              })}
            </View>
          )}
        </OrderSummaryFold>

        <View style={styles.total}>
          <View style={styles.totalRow}>
            <View style={styles.totalWords}>
              <Text style={styles.totalLabel}>{order.words.total}</Text>

              <CrossFade name={order.changeWords} style={styles.change}>
                <Text aria-hidden numberOfLines={2} style={styles.changeWords}>
                  {order.changeWords}
                </Text>
              </CrossFade>
            </View>

            <MovingNumber effect={numberEffect} style={styles.totalAmount}>
              {order.totalText}
            </MovingNumber>
          </View>

          {order.includedTaxLine != null && (
            <Text style={styles.quiet}>{order.includedTaxLine}</Text>
          )}
        </View>

        <Announcement words={order.spokenChange} />
      </View>
    </Entrance>
  )
}

type WriteAmount = (cents: number) => string

interface LineRowProps {
  line: OrderLine
  writeAmount: WriteAmount
  numberEffect: NumberEffect | undefined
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

interface PartRowProps {
  part: OrderPart
  name: string
  words: OrderSummaryPriceWords
  writeAmount: WriteAmount
  numberEffect: NumberEffect | undefined
}

function PartRow(row: PartRowProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.part}>
      <Text
        style={[styles.partLabel, row.part.kind == 'discount' && styles.strong]}
      >
        {row.name}
      </Text>

      <PartAmount {...row} />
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
      minHeight: TOUCH_SIDE,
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
