import { StyleSheet, View } from 'react-native'

import type { CheckoutPayment } from './checkout-payment'
import type { CheckoutWords } from './checkout-screen-words'
import { CrossFade } from './cross-fade'
import { Icon } from './icon'
import { ProblemLine } from './order-screen-parts'
import { ScreenButton } from './screen-button'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

interface CheckoutPayProps {
  payment: CheckoutPayment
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
  amount,
  amountBefore,
  problem,
  note,
  words,
  onPay,
  onCheckAgain,
  onOtherPayment,
}: CheckoutPayProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)
  const { status } = payment
  const isUnsure = status == 'unsure' || status == 'checking'

  if (isUnsure) {
    return (
      <View style={looks.whole}>
        <View accessibilityLiveRegion="polite" style={looks.sentence}>
          <Text style={looks.strong}>{words.unsure}</Text>
          <Text style={looks.quiet}>{words.unsureLine}</Text>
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
    <View style={looks.whole}>
      <CrossFade name={pickNews()}>
        {isPaying && (
          <View accessibilityLiveRegion="polite" style={looks.sentence}>
            <Text style={looks.strong}>
              {words.paying.replace('{amount}', amount)}
            </Text>
            <Text style={looks.quiet}>{words.payingLine}</Text>
          </View>
        )}

        {isPaying == false && problem != null && (
          <ProblemLine message={problem} />
        )}

        {isDeclined && problem == null && (
          <ProblemLine message={payment.message ?? words.failed} />
        )}

        {status == 'not-charged' && problem == null && (
          <Text accessibilityLiveRegion="polite" style={looks.quiet}>
            {words.notCharged}
          </Text>
        )}

        {status == 'ready' && problem == null && amountBefore != null && (
          <Text accessibilityLiveRegion="polite" style={looks.quiet}>
            {words.totalBefore.replace('{amount}', amountBefore)}
          </Text>
        )}
      </CrossFade>

      <ScreenButton
        isWaiting={isPaying}
        label={payLabel}
        sign={
          <Icon
            color={theme.primaryForeground}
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

      {note != null && <Text style={looks.note}>{note}</Text>}
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    whole: {
      gap: 12,
    },
    sentence: {
      gap: 2,
    },
    strong: {
      color: theme.foreground,
      fontSize: 16,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 22,
    },
    quiet: {
      color: theme.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    note: {
      color: theme.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
