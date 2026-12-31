import { StyleSheet, View } from 'react-native'

import { Button } from '../buttons/button'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { Entrance } from '../motion/entrance'
import { MovingNumber } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import { PaymentBar } from './pay-in-parts-bar'
import {
  type PayInPartsProps,
  PaymentList,
  usePayInParts,
} from './pay-in-parts-parts'
import { PaymentRow } from './pay-in-parts-payment'

export type { PayInPartsVariant } from './pay-in-parts-parts'
export type {
  PaymentPace,
  PaymentSplit,
  PaymentStatus,
  PlanPayment,
} from './pay-in-parts-rules'
export { readPlanSums, splitPayments } from './pay-in-parts-rules'

export function PayInParts(settings: PayInPartsProps) {
  const { variant = 'outline' } = settings
  const styles = useStyles(createStyles)
  const plan = usePayInParts(settings)
  const isLongAmount = plan.leftAmount.length > LONGEST_LARGE_AMOUNT
  const whole = [styles.whole, settings.style]

  if (settings.payments.length == 0) {
    return (
      <Entrance preset={settings.entrance} style={whole}>
        <View style={variant == 'outline' && styles.outlined}>
          <Text style={styles.quiet}>{plan.words.empty}</Text>
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={settings.entrance} style={whole}>
      <View style={[styles.card, variant == 'outline' && styles.outlined]}>
        <View style={styles.sums}>
          <Text style={styles.quiet}>{plan.title}</Text>
          <MovingNumber style={[styles.left, isLongAmount && styles.longLeft]}>
            {plan.leftAmount}
          </MovingNumber>
          {plan.sums.total > 0 && (
            <PaymentBar placedPayments={plan.placedPayments} sums={plan.sums} />
          )}
          {plan.sumLines.map(function showSumLine(line) {
            return (
              <Text key={line} style={styles.quiet}>
                {line}
              </Text>
            )
          })}
        </View>

        <PaymentList label={plan.title}>
          {plan.rows.map(function showPayment({ id, ...row }) {
            return <PaymentRow {...row} key={id} />
          })}
        </PaymentList>

        {plan.isFoldable && (
          <Button
            entrance="none"
            label={plan.foldLabel}
            size="sm"
            variant="outline"
            onPress={plan.toggleFold}
          />
        )}

        <Announcement words={plan.news} />
      </View>
    </Entrance>
  )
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
