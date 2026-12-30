import { useRef, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Button } from '../buttons/button'
import type { ButtonStatus } from '../buttons/status-button'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import { writeMoney } from './money-text'
import { PaymentBar } from './pay-in-parts-bar'
import { PaymentRow } from './pay-in-parts-payment'
import {
  findPaymentToPay,
  isSettled,
  listFirstPayments,
  type PaymentStage,
  type PlacedPayment,
  type PlanPayment,
  placePayments,
  readPaymentStatus,
  readPlanSums,
} from './pay-in-parts-rules'
import {
  englishPayInPartsWords,
  type PayInPartsWords,
} from './pay-in-parts-words'
import { useToday } from './use-today'
import { writeDay } from './valid-days'

export type {
  PaymentPace,
  PaymentSplit,
  PaymentStatus,
  PlanPayment,
} from './pay-in-parts-rules'
export { readPlanSums, splitPayments } from './pay-in-parts-rules'

export type PayInPartsVariant = 'outline' | 'ghost'

interface PayInPartsProps {
  payments: readonly PlanPayment[]
  currency: string
  // Opens your own checkout. Without it the plan is only shown. While a promise
  // runs, the button waits, and when it fails the button says so.
  onPay?: (payment: PlanPayment) => void | Promise<void>
  // The device decides without it.
  today?: Date
  variant?: PayInPartsVariant
  locale?: string
  words?: SomeWords<PayInPartsWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PayTry {
  paymentId: string
  status: ButtonStatus
}

export function PayInParts({
  payments,
  currency,
  onPay,
  today,
  variant = 'outline',
  locale: passedLocale,
  words: passedWords,
  style,
  entrance,
}: PayInPartsProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale(passedLocale)
  const words = useWords('payInParts', englishPayInPartsWords, passedWords)
  const shownDay = useToday(today)
  const [isOpen, setIsOpen] = useState(false)
  // The plan can already move on to the next payment while the app still works.
  const [lastTry, setLastTry] = useState<PayTry | null>(null)
  // A second press can come before React shows the first one, and right after
  // an app that answers at once.
  const isPaying = useRef(false)
  const paidAt = useRef(0)

  const sums = readPlanSums(payments)
  const placedPayments = placePayments(payments, shownDay)
  const firstPayments = listFirstPayments(placedPayments)
  const paymentToPay = findPaymentToPay(placedPayments)
  const isFoldable = firstPayments.length < placedPayments.length
  // A plan that is refunded as a whole is over, but it isn't paid.
  const isAllPaid = sums.paid > 0 && placedPayments.every(isSettled)
  let shownPayments = firstPayments
  let foldLabel = words.showAll(placedPayments.length)
  let title = words.leftToPay

  if (isOpen) {
    shownPayments = placedPayments
    foldLabel = words.showFewer
  }

  if (isAllPaid) {
    title = words.allPaid
  }

  const leftAmount = writeAmount(sums.left)
  const isLongAmount = leftAmount.length > LONGEST_LARGE_AMOUNT
  const sumLines = writeSumLines()
  const planKey = payments.map(writePaymentKey).join()
  // The first plan is read with the page. After that every change is said.
  const [heard, setHeard] = useState({ planKey, news: '' })

  if (heard.planKey != planKey) {
    setHeard({ planKey, news: writeNews() })
  }

  function writeAmount(cents: number): string {
    return writeMoney({ cents, currency, locale })
  }

  function writeSumLines(): string[] {
    const lines: string[] = []

    if (sums.total > 0) {
      lines.push(words.paidOf(writeAmount(sums.paid), writeAmount(sums.total)))
    }

    if (sums.fees > 0) {
      lines.push(words.feesInAll(writeAmount(sums.fees)))
    }

    if (sums.refunded > 0) {
      lines.push(words.refundedInAll(writeAmount(sums.refunded)))
    }

    return lines
  }

  function writeFee({ fee = 0 }: PlanPayment): string | null {
    if (Math.round(fee) <= 0) {
      return null
    }

    return words.hasFee(writeAmount(fee))
  }

  function writeNews(): string {
    const answerLines = placedPayments
      .filter(function hasBankAnswer({ stage }) {
        return stage.kind == 'failed' || stage.kind == 'processing'
      })
      .map(function writeAnswer({ payment, stage }) {
        return `${writeDay(payment.dueOn, locale)}: ${writeStage(stage)}`
      })

    const leftLine = `${title}: ${leftAmount}`

    return [...answerLines, leftLine, ...sumLines].join('. ')
  }

  function writeStage(stage: PaymentStage): string | null {
    switch (stage.kind) {
      case 'paid':
        if (stage.paidOn == null) {
          return words.paid
        }

        if (stage.isEarly) {
          return words.paidEarly(writeDay(stage.paidOn, locale))
        }

        return words.paidOn(writeDay(stage.paidOn, locale))

      case 'processing':
        return words.processing

      case 'failed':
        return words.failed

      case 'refunded':
        return words.refunded

      case 'late':
        return words.late(stage.days)

      case 'next':
        if (stage.days == null) {
          return words.next
        }

        return words.dueIn(stage.days)

      case 'later':
        return null
    }
  }

  function pickPayLabel({ payment, stage }: PlacedPayment): string | null {
    if (onPay == null || payment != paymentToPay) {
      return null
    }

    if (stage.kind == 'failed') {
      return words.tryAgain
    }

    return words.pay
  }

  function pickPayStatus({ payment }: PlacedPayment): ButtonStatus {
    if (lastTry?.status == 'loading') {
      return 'loading'
    }

    if (lastTry?.paymentId == payment.id) {
      return lastTry.status
    }

    return 'idle'
  }

  async function pay(payment: PlanPayment) {
    const isDoublePress = isJustNow(paidAt.current)

    if (onPay == null || isPaying.current || isDoublePress) {
      return
    }

    isPaying.current = true
    setLastTry({ paymentId: payment.id, status: 'loading' })

    try {
      await onPay(payment)
      paidAt.current = readTime()
      setLastTry(null)
    } catch {
      setLastTry({ paymentId: payment.id, status: 'failed' })
    } finally {
      isPaying.current = false
    }
  }

  function toggleFold() {
    setIsOpen(isOpen == false)
  }

  if (payments.length == 0) {
    return (
      <Entrance preset={entrance} style={[styles.whole, style]}>
        <View style={variant == 'outline' && styles.outlined}>
          <Text style={styles.quiet}>{words.empty}</Text>
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={[styles.whole, style]}>
      <View style={[styles.card, variant == 'outline' && styles.outlined]}>
        <View style={styles.sums}>
          <Text style={styles.quiet}>{title}</Text>
          <MovingNumber style={[styles.left, isLongAmount && styles.longLeft]}>
            {leftAmount}
          </MovingNumber>
          {sums.total > 0 && (
            <PaymentBar placedPayments={placedPayments} sums={sums} />
          )}
          {sumLines.map(function showSumLine(line) {
            return (
              <Text key={line} style={styles.quiet}>
                {line}
              </Text>
            )
          })}
        </View>

        <View aria-label={title} role="list">
          {shownPayments.map(function showPayment(placedPayment, index) {
            const { payment, stage } = placedPayment

            return (
              <PaymentRow
                amount={writeAmount(payment.amount)}
                day={writeDay(payment.dueOn, locale)}
                feeLine={writeFee(payment)}
                isLast={index == shownPayments.length - 1}
                key={payment.id}
                line={writeStage(stage)}
                payLabel={pickPayLabel(placedPayment)}
                payStatus={pickPayStatus(placedPayment)}
                placedPayment={placedPayment}
                onPay={function payThisOne() {
                  void pay(payment)
                }}
              />
            )
          })}
        </View>

        {isFoldable && (
          <Button
            entrance="none"
            label={foldLabel}
            size="sm"
            variant="outline"
            onPress={toggleFold}
          />
        )}

        <Announcement words={heard.news} />
      </View>
    </Entrance>
  )
}

const DOUBLE_PRESS_MILLISECONDS = 500

function writePaymentKey(payment: PlanPayment): string {
  const { id, amount, fee = 0 } = payment

  return [id, amount, fee, readPaymentStatus(payment)].join(' ')
}

// Longer ones get smaller, so they stay on one line on a small phone.
const LONGEST_LARGE_AMOUNT = 13

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    card: {
      gap: 22,
    },
    outlined: {
      padding: 20,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    sums: {
      gap: 6,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    left: {
      paddingBottom: 6,
      color: design.foreground,
      fontSize: 30,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    longLeft: {
      fontSize: 22,
    },
  })

  return styles
}

prepareStyles(createStyles)

function readTime(): number {
  return Date.now()
}

/** The next button comes to the same place, and a double press would pay it too. */
function isJustNow(time: number): boolean {
  return readTime() - time < DOUBLE_PRESS_MILLISECONDS
}
