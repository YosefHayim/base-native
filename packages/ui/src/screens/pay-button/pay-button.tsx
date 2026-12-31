import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { LockIcon } from '../../icons/single/lock-glyph'
import { CrossFade } from '../../motion/cross-fade'
import { Text } from '../../words-and-labels/text/text'
import { CheckoutProblem } from '../checkout-screen/problem'
import { useCheckoutWords } from '../checkout-screen/words'
import { ScreenButton } from '../screen-button'
import { type PayButtonProps, pickNewsName } from './parts'

// The bottom of a checkout. While nobody knows whether a payment arrived,
// there is no pay button at all.
export function PayButton({
  payment,
  newsRef,
  amount,
  amountBefore = null,
  problem = null,
  note,
  words: passedWords,
  onPay,
  onCheckAgain,
  onOtherPayment,
  style,
}: PayButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const words = useCheckoutWords(passedWords)
  const status = payment?.status ?? 'ready'
  const isUnsure = status == 'unsure' || status == 'checking'

  if (isUnsure) {
    return (
      <View style={[styles.whole, style]}>
        <View ref={newsRef} style={styles.sentence}>
          <Text style={styles.strong}>{words.unsure}</Text>
          <Text style={styles.quiet}>{words.unsureLine}</Text>
        </View>
        {onCheckAgain != null && (
          <ScreenButton
            isWaiting={status == 'checking'}
            label={words.checkAgain}
            variant="outline"
            onPress={onCheckAgain}
          />
        )}
      </View>
    )
  }

  const isPaying = status == 'paying'
  const isDeclined = status == 'declined'
  const payLabel = words.pay.replace('{amount}', amount)

  return (
    <View style={[styles.whole, style]}>
      <View ref={newsRef}>
        <CrossFade name={pickNewsName({ status, problem, amountBefore })}>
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
            <CheckoutProblem message={payment?.message ?? words.declined} />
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
          <LockIcon
            color={design.primaryForeground}
            height={18}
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
