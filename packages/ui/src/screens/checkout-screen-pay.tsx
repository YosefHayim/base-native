import type { RefObject } from 'react'
import { StyleSheet, View, type ViewInstance } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Icon } from '../icons/icon'
import { CrossFade } from '../motion/cross-fade'
import { Text } from '../words-and-labels/text'
import type { CheckoutPayment } from './checkout-payment'
import { CheckoutProblem } from './checkout-screen-problem'
import type { CheckoutWords } from './checkout-screen-words'
import { ScreenButton } from './screen-button'

interface CheckoutPayProps {
  payment: CheckoutPayment
  // What happened, in words. The focus goes there after a press.
  newsRef: RefObject<ViewInstance | null>
  // Already written, such as $84.20.
  amount: string
  // What it was before the last change.
  amountBefore: string | null
  // Something is missing, or there is no connection.
  problem: string | null
  // One line below the button, such as what somebody agrees to.
  note: string | undefined
  words: CheckoutWords
  onPay: () => void
  onCheckAgain: () => void
  onOtherPayment: (() => void) | undefined
}

// The bottom of the checkout. While nobody knows whether a payment arrived,
// there is no pay button at all.
export function CheckoutPay({
  payment,
  newsRef,
  amount,
  amountBefore,
  problem,
  note,
  words,
  onPay,
  onCheckAgain,
  onOtherPayment,
}: CheckoutPayProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { status } = payment
  const isUnsure = status == 'unsure' || status == 'checking'

  if (isUnsure) {
    return (
      <View style={styles.whole}>
        <View ref={newsRef} style={styles.sentence}>
          <Text style={styles.strong}>{words.unsure}</Text>
          <Text style={styles.quiet}>{words.unsureLine}</Text>
        </View>
        <ScreenButton
          isWaiting={status == 'checking'}
          label={words.checkAgain}
          variant="outline"
          onPress={onCheckAgain}
        />
      </View>
    )
  }

  const isPaying = status == 'paying'
  const isDeclined = status == 'declined'
  const payLabel = words.pay.replace('{amount}', amount)

  function pickNews() {
    if (isPaying) {
      return 'paying'
    }

    if (problem != null) {
      return `problem ${problem}`
    }

    if (status == 'ready') {
      return `before ${amountBefore}`
    }

    return status
  }

  return (
    <View style={styles.whole}>
      <View ref={newsRef}>
        <CrossFade name={pickNews()}>
          {isPaying && (
            <View style={styles.sentence}>
              <Text style={styles.strong}>
                {words.paying.replace('{amount}', amount)}
              </Text>
              <Text style={styles.quiet}>{words.payingLine}</Text>
            </View>
          )}

          {isPaying == false && problem != null && (
            <CheckoutProblem message={problem} />
          )}

          {isDeclined && problem == null && (
            <CheckoutProblem message={payment.message ?? words.declined} />
          )}

          {status == 'not-charged' && problem == null && (
            <Text style={styles.quiet}>{words.notCharged}</Text>
          )}

          {status == 'ready' && problem == null && amountBefore != null && (
            <Text style={styles.quiet}>
              {words.totalBefore.replace('{amount}', amountBefore)}
            </Text>
          )}
        </CrossFade>
      </View>

      <ScreenButton
        isWaiting={isPaying}
        label={payLabel}
        sign={
          <Icon
            color={design.primaryForeground}
            height={18}
            name="lock"
            strokeWidth={1.75}
            width={18}
          />
        }
        onPress={onPay}
      />

      {isDeclined && onOtherPayment != null && (
        <ScreenButton
          label={words.otherPayment}
          variant="outline"
          onPress={onOtherPayment}
        />
      )}

      {note != null && <Text style={styles.note}>{note}</Text>}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      gap: 12,
    },
    sentence: {
      gap: 2,
    },
    strong: {
      color: design.foreground,
      fontSize: 16,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 22,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    note: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
