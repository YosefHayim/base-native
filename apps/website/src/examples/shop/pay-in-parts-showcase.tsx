import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { PayInParts, type PlanPayment } from 'touchmade/pay-in-parts'

import copy from '@/copy/pay-in-parts.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import { dayAfterSecond, onePaid } from './pay-in-parts-plans'

const BANK_MILLISECONDS = 900

// The second payment is late. The bank refuses the third one once, so every
// state comes by on the way to the last one.
export function PayInPartsShowcase() {
  const [payments, setPayments] = useState<readonly PlanPayment[]>(onePaid)

  const isDone = payments.every(function isPaid({ paidOn }) {
    return paidOn != null
  })

  async function askBank(payment: PlanPayment) {
    await wait(BANK_MILLISECONDS)

    const isRefused = payment == onePaid[2]

    setPayments(function answer(currentPayments) {
      return currentPayments.map(function answerOne(currentPayment) {
        if (currentPayment.id != payment.id) {
          return currentPayment
        }

        if (isRefused) {
          return { ...payment, status: 'failed', note: copy.note }
        }

        return {
          id: payment.id,
          amount: payment.amount,
          dueOn: payment.dueOn,
          paidOn: dayAfterSecond,
        }
      })
    })
  }

  function startAgain() {
    setPayments(onePaid)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <PayInParts
        currency="USD"
        entrance="none"
        locale={copy.locale}
        payments={payments}
        today={dayAfterSecond}
        variant="ghost"
        onPay={askBank}
      />

      {isDone && (
        <Button
          label={copy.startAgain}
          size="sm"
          variant="outline"
          onPress={startAgain}
        />
      )}
    </ShowcaseSheet>
  )
}

function wait(milliseconds: number): Promise<void> {
  return new Promise(function waitForTimer(resolve) {
    setTimeout(resolve, milliseconds)
  })
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
