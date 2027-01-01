import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { NumberKeypad } from 'touchmade/number-keypad'

import copy from '@/copy/number-keypad.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface BalanceLineProps {
  balanceCents: number
  missingCents: number
}

export function NumberKeypadShowcase() {
  const [amount, setAmount] = useState('')
  const [balanceCents, setBalanceCents] = useState(125000)
  const [sentCents, setSentCents] = useState(0)

  const amountCents = Math.round(Number(amount) * 100)
  const missingCents = amountCents - balanceCents
  const isTooMuch = missingCents > 0

  function send() {
    setSentCents(amountCents)
    setBalanceCents(balanceCents - amountCents)
    setAmount('')
  }

  function startAgain() {
    setSentCents(0)
  }

  if (sentCents > 0) {
    const sentDollars = formatDollars(sentCents)
    const dollarsLeft = formatDollars(balanceCents)

    return (
      <ShowcaseSheet>
        <View style={styles.receipt}>
          <Text style={styles.receiptTitle}>
            {copy.showcase.sent.replace('{amount}', sentDollars)}
          </Text>
          <Text style={styles.line}>{copy.showcase.arrives}</Text>
          <Text style={styles.line}>
            {copy.showcase.left.replace('{balance}', dollarsLeft)}
          </Text>
        </View>

        <Button
          entrance="none"
          label={copy.showcase.again}
          onPress={startAgain}
          size="lg"
          variant="outline"
        />
      </ShowcaseSheet>
    )
  }

  const amountDollars = formatDollars(amountCents)

  return (
    <ShowcaseSheet>
      <View style={styles.receiver}>
        <Text style={styles.receiverName}>{copy.showcase.to}</Text>
        <Text style={styles.line}>{copy.showcase.account}</Text>
      </View>

      <View style={styles.amountArea}>
        <Text
          accessibilityLiveRegion="polite"
          numberOfLines={1}
          style={[styles.amount, isTooMuch && styles.refused]}
        >
          {formatTypedDollars(amount)}
        </Text>

        <BalanceLine balanceCents={balanceCents} missingCents={missingCents} />
      </View>

      <NumberKeypad
        entrance="none"
        maxLength={6}
        onValueChange={setAmount}
        value={amount}
      />

      <Button
        entrance="none"
        disabled={amountCents == 0 || isTooMuch}
        label={copy.showcase.send.replace('{amount}', amountDollars)}
        onPress={send}
        size="lg"
      />
    </ShowcaseSheet>
  )
}

function BalanceLine({ balanceCents, missingCents }: BalanceLineProps) {
  if (missingCents > 0) {
    const missingDollars = formatDollars(missingCents)

    return (
      <Text role="alert" style={[styles.line, styles.refused]}>
        {copy.showcase.tooMuch.replace('{missing}', missingDollars)}
      </Text>
    )
  }

  const balanceDollars = formatDollars(balanceCents)

  return (
    <Text style={styles.line}>
      {copy.showcase.balance.replace('{balance}', balanceDollars)}
    </Text>
  )
}

function formatDollars(cents: number): string {
  const dollars = cents / 100

  return dollars.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
}

// While typing, the amount shows only what was typed: "12." and not "12.00".
function formatTypedDollars(amount: string): string {
  const [wholePart, decimals] = amount.split('.')
  const wholeDollars = Number(wholePart).toLocaleString('en-US')

  if (decimals == null) {
    return `$${wholeDollars}`
  }

  return `$${wholeDollars}.${decimals}`
}

const styles = StyleSheet.create({
  receiver: {
    alignItems: 'center',
    gap: 2,
  },
  receiverName: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  amountArea: {
    alignItems: 'center',
    gap: 4,
  },
  amount: {
    color: design.foreground,
    fontSize: 48,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -1.5,
    lineHeight: 56,
  },
  refused: {
    color: design.destructiveInk,
  },
  receipt: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 24,
  },
  receiptTitle: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
    textAlign: 'center',
  },
})
