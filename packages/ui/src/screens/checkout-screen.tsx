import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import type { CopyForApp } from '../device/copy-text'
import { Skeleton } from '../feedback/skeleton'
import { useBackButton } from '../hooks/use-back-button'
import type { ScreenAnswer } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { creditCardScene } from '../illustrations/illustration-credit-card'
import { writeMoney } from '../shop/money-text'
import { OrderSummary } from '../shop/order-summary'
import { type OrderAmounts, readOrderTotal } from '../shop/order-summary-sums'
import type { CheckoutPayment, PaymentAnswer } from './checkout-payment'
import { focusLostByPressing } from './checkout-screen-focus'
import { writeCheckoutNews } from './checkout-screen-news'
import { CheckoutPay } from './checkout-screen-pay'
import { CheckoutProblem } from './checkout-screen-problem'
import {
  type CheckoutWords,
  englishCheckoutScreenWords,
} from './checkout-screen-words'
import { LoadFailed, type OrderScreenStatus } from './order-screen-parts'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'
import { ScreenRow } from './screen-row'
import { type SuccessFact, SuccessScreen } from './success-screen'
import { type PaymentRequest, useCheckoutPayment } from './use-checkout-payment'

export type { OrderAmounts } from '../shop/order-summary-sums'
export type { CheckoutPayment, PaymentAnswer } from './checkout-payment'
export type { CheckoutWords } from './checkout-screen-words'
export type { PaymentRequest } from './use-checkout-payment'

// What was chosen for one row, in the words of your app.
export interface CheckoutChoice {
  title: string
  line?: string
  // Instead of the usual sign, such as the logo of a card.
  sign?: ReactNode
}

interface CheckoutScreenProps {
  // The same for every try to pay this order.
  orderId: string
  // The number people see. The order id when there is none.
  orderNumber?: string
  // Cents. The total is always their sum.
  amounts: OrderAmounts
  currency: string
  locale?: string
  status?: OrderScreenStatus
  // Null when nothing is chosen yet.
  address: CheckoutChoice | null
  delivery: CheckoutChoice | null
  payment: CheckoutChoice | null
  // They open your own screens.
  onAddress: () => void
  onDelivery: () => void
  onPayment: () => void
  onPay: (request: PaymentRequest) => Promise<PaymentAnswer>
  // Asked after the connection broke while paying.
  onCheckPayment: (paymentId: string) => Promise<PaymentAnswer>
  // Keep it on the phone under its orderId, and give it back when the app opens
  // again. What belongs to another order is left alone.
  onPaymentChange?: ((state: CheckoutPayment) => void) | undefined
  defaultPaymentState?: CheckoutPayment
  onDone: () => void
  onTrack?: (() => void) | undefined
  // A phone has no clipboard without a package, so the app copies.
  onCopy?: CopyForApp | undefined
  onRetry?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  onBack?: (() => void) | undefined
  note?: string | undefined
  words?: Partial<CheckoutWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

type MissingChoice = 'address' | 'delivery' | 'payment'

// The key gives every order a payment of its own. Without it, the next order
// would look paid as well.
export function CheckoutScreen(settings: CheckoutScreenProps) {
  return <CheckoutOfOrder key={settings.orderId} {...settings} />
}

function CheckoutOfOrder({
  orderId,
  orderNumber = orderId,
  amounts,
  currency,
  locale: passedLocale,
  status = 'ready',
  address,
  delivery,
  payment: chosenPayment,
  onAddress,
  onDelivery,
  onPayment,
  onPay,
  onCheckPayment,
  onPaymentChange,
  defaultPaymentState,
  onDone,
  onTrack,
  onCopy,
  onRetry,
  onBack,
  note,
  words: passedWords,
  insets,
  style,
}: CheckoutScreenProps) {
  const words = useWords(
    'checkoutScreen',
    englishCheckoutScreenWords,
    passedWords,
  )
  const styles = useStyles(createStyles)
  const locale = useLocale(passedLocale)
  const isOffline = status == 'offline'
  const { payment, pay, check } = useCheckoutPayment({
    orderId,
    defaultPayment: defaultPaymentState,
    offline: isOffline,
    onPay,
    onCheckPayment,
    onPaymentChange,
  })
  const { newsRef, followPress } = useFocusAfterPress(payment.status)
  // Nobody leaves while the money is on its way.
  useBackButton(payment.status == 'paying', stayHere)

  const total = readOrderTotal(amounts)
  const { totalBefore, isSeen } = useTotalChange(total)
  const [missing, setMissing] = useState<MissingChoice | null>(null)
  const [pressCount, setPressCount] = useState(0)
  const [offlineProblem, setOfflineProblem] = useState<string | null>(null)

  const isPaymentOpen =
    payment.status == 'paying' ||
    payment.status == 'checking' ||
    payment.status == 'unsure'
  const missingNow = keepMissing(missing, {
    address,
    delivery,
    payment: chosenPayment,
  })

  function writeAmount(cents: number) {
    return writeMoney({ cents, currency, locale })
  }

  function payNow() {
    // The amount jumped under the finger. Nobody agreed to the new one yet.
    if (isSeen() == false) {
      return
    }

    const firstMissing = findMissing({
      address,
      delivery,
      payment: chosenPayment,
    })

    setMissing(firstMissing)

    if (firstMissing != null) {
      setPressCount(pressCount + 1)
      return
    }

    if (isOffline) {
      setOfflineProblem(words.offlinePay)
      return
    }

    setOfflineProblem(null)
    followPress()
    pay(total)
  }

  const frame = { backLabel: words.back, insets, style }

  if (payment.status == 'paid') {
    const facts: SuccessFact[] = [
      { label: words.orderNumber, value: orderNumber, copyable: true },
    ]

    // What was charged, not what is in the cart by now.
    if (payment.total != null) {
      facts.push({ label: words.total, value: writeAmount(payment.total) })
    }

    if (delivery != null) {
      facts.push({ label: words.arrives, value: delivery.title })
    }

    const successWords = {
      done: words.done,
      more: words.done,
      copied: words.copied,
      copy: function writeCopy() {
        return words.copyOrderNumber
      },
    }

    const goodNews = {
      facts,
      insets,
      line: words.paidLine,
      title: words.paid,
      onCopy,
    }

    return (
      <View ref={newsRef} style={[styles.paid, style]}>
        {onTrack == null && (
          <SuccessScreen {...goodNews} words={successWords} onDone={onDone} />
        )}

        {/* The parcel is what people want to see next, so it leads. */}
        {onTrack != null && (
          <SuccessScreen
            {...goodNews}
            words={{ ...successWords, done: words.track }}
            onDone={onTrack}
            onMore={onDone}
          />
        )}
      </View>
    )
  }

  if (status == 'loading') {
    return (
      <ScreenFrame {...frame} title={words.title} onBack={onBack}>
        <LoadingCheckout label={words.orderLoading} />
      </ScreenFrame>
    )
  }

  if (status == 'failed') {
    return (
      <LoadFailed
        {...frame}
        scene={creditCardScene}
        words={words}
        onBack={onBack}
        onRetry={onRetry}
      />
    )
  }

  let backAction = onBack
  let amountBefore: string | null = null
  let offlineLine: string | undefined
  let shownProblem: string | null = null
  let spokenProblem = describeMissing(missingNow, words)
  let shownTotal = total

  // Nobody leaves while the money is on its way.
  if (payment.status == 'paying') {
    backAction = undefined
    shownTotal = payment.total ?? total
  }

  if (totalBefore != null) {
    amountBefore = writeAmount(totalBefore)
  }

  if (isOffline) {
    offlineLine = words.offline
    shownProblem = offlineProblem
    spokenProblem = spokenProblem ?? offlineProblem
  }

  const news = writeCheckoutNews({
    payment,
    amount: writeAmount(shownTotal),
    amountBefore,
    problem: spokenProblem,
    words,
  })

  return (
    <ScreenFrame
      {...frame}
      footer={
        <CheckoutPay
          amount={writeAmount(shownTotal)}
          amountBefore={amountBefore}
          note={note}
          payment={payment}
          problem={shownProblem}
          words={words}
          newsRef={newsRef}
          onCheckAgain={function checkOnceMore() {
            followPress()
            check()
          }}
          onOtherPayment={onPayment}
          onPay={payNow}
        />
      }
      line={offlineLine}
      pageId={`press ${pressCount}`}
      title={words.title}
      onBack={backAction}
    >
      <View style={styles.rows}>
        <ChoiceRow
          choice={address}
          emptyTitle={words.addAddress}
          isLocked={isPaymentOpen}
          isMissing={missingNow == 'address'}
          missingWords={words.addressMissing}
          sign="place"
          onPress={onAddress}
        />
        <ChoiceRow
          choice={delivery}
          emptyTitle={words.addDelivery}
          isLocked={isPaymentOpen}
          isMissing={missingNow == 'delivery'}
          missingWords={words.deliveryMissing}
          sign="calendar"
          onPress={onDelivery}
        />
        <ChoiceRow
          choice={chosenPayment}
          emptyTitle={words.addPayment}
          isLocked={isPaymentOpen}
          isMissing={missingNow == 'payment'}
          missingWords={words.paymentMissing}
          sign="card"
          onPress={onPayment}
        />
      </View>

      <OrderSummary
        {...amounts}
        {...(locale != null && { locale })}
        currency={currency}
        defaultOpen={true}
        entrance="none"
        folding="always"
        words={{
          subtotal: words.subtotal,
          delivery: words.delivery,
          tax: words.tax,
          taxIncluded: words.taxIncluded,
          total: words.total,
          free: words.free,
          notKnownYet: words.deliveryUnknown,
          countPieces: function writePieces(pieces) {
            if (pieces == 1) {
              return words.onePiece
            }

            return words.pieces.replace('{count}', String(pieces))
          },
        }}
        title={words.order}
        variant="ghost"
      />

      <Announcement words={news} />
    </ScreenFrame>
  )
}

// The pressed button waits or goes away, and the focus would go with it. Only
// after a press: a checkout that opens leaves the focus where it is.
function useFocusAfterPress(status: CheckoutPayment['status']) {
  const newsRef = useRef<ViewInstance>(null)
  const wasPressed = useRef(false)

  useEffect(
    function focusWhatHappened() {
      if (wasPressed.current && status != 'ready') {
        focusLostByPressing(newsRef.current)
      }
    },
    [status],
  )

  function followPress() {
    wasPressed.current = true
  }

  return { newsRef, followPress }
}

// Somebody who already moves the finger needs this long to see a new amount.
const SEEING_MILLISECONDS = 700

function useTotalChange(total: number) {
  const [totals, setTotals] = useState<{ now: number; before: number | null }>({
    now: total,
    before: null,
  })
  const changedAt = useRef(0)

  if (totals.now != total) {
    setTotals({ now: total, before: totals.now })
  }

  useEffect(
    function rememberWhenItChanged() {
      if (totals.before != null) {
        changedAt.current = Date.now()
      }
    },
    [totals],
  )

  function isSeen() {
    return Date.now() - changedAt.current >= SEEING_MILLISECONDS
  }

  return { totalBefore: totals.before, isSeen }
}

type Choices = Record<MissingChoice, CheckoutChoice | null>

function findMissing(choices: Choices): MissingChoice | null {
  if (choices.address == null) {
    return 'address'
  }

  if (choices.delivery == null) {
    return 'delivery'
  }

  if (choices.payment == null) {
    return 'payment'
  }

  return null
}

function stayHere() {
  return
}

// The words about a missing choice go as soon as it is made.
function keepMissing(missing: MissingChoice | null, choices: Choices) {
  if (missing == null || choices[missing] != null) {
    return null
  }

  return missing
}

function describeMissing(missing: MissingChoice | null, words: CheckoutWords) {
  switch (missing) {
    case 'address':
      return words.addressMissing

    case 'delivery':
      return words.deliveryMissing

    case 'payment':
      return words.paymentMissing

    case null:
      return null
  }
}

interface ChoiceRowProps {
  choice: CheckoutChoice | null
  emptyTitle: string
  sign: IconName
  isMissing: boolean
  missingWords: string
  isLocked: boolean
  onPress: () => void
}

function ChoiceRow({
  choice,
  emptyTitle,
  sign,
  isMissing,
  missingWords,
  isLocked,
  onPress,
}: ChoiceRowProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const usualSign = (
    <Icon color={design.foreground} height={22} name={sign} width={22} />
  )

  return (
    <View>
      <ScreenRow
        disabled={isLocked}
        line={choice?.line}
        sign={choice?.sign ?? usualSign}
        style={styles.row}
        title={choice?.title ?? emptyTitle}
        onPress={onPress}
      />
      {isMissing && (
        <View style={styles.problem}>
          <CheckoutProblem message={missingWords} />
        </View>
      )}
    </View>
  )
}

const WAITING_ROWS = ['address', 'delivery', 'payment', 'order']

interface LoadingCheckoutProps {
  label: string
}

function LoadingCheckout({ label }: LoadingCheckoutProps) {
  const styles = useStyles(createStyles)

  return (
    <View
      accessibilityLabel={label}
      accessible
      role="status"
      style={styles.waiting}
    >
      {WAITING_ROWS.map(function showWaitingRow(row) {
        return (
          <View key={row} style={styles.waitingRow}>
            <Skeleton entrance="none" style={styles.waitingSign} />
            <View style={styles.waitingWords}>
              <Skeleton entrance="none" style={styles.waitingTitle} />
              <Skeleton entrance="none" style={styles.waitingLine} />
            </View>
          </View>
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    paid: {
      flex: 1,
    },
    rows: {
      marginTop: -8,
      borderBottomWidth: 1,
      borderColor: design.border,
      overflow: 'hidden',
    },
    row: {
      minHeight: 68,
    },
    // Starts where the words of the row start.
    problem: {
      paddingBottom: 12,
      paddingStart: 38,
    },
    waiting: {
      gap: 28,
    },
    waitingRow: {
      flexDirection: 'row',
      gap: 14,
    },
    waitingSign: {
      width: 24,
      height: 24,
      borderRadius: 12,
    },
    waitingWords: {
      flex: 1,
      gap: 8,
    },
    waitingTitle: {
      width: 168,
      height: 14,
    },
    waitingLine: {
      width: 116,
      height: 12,
    },
  })

  return styles
}

prepareStyles(createStyles)
