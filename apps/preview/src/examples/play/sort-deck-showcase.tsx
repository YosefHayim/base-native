import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  SortDeck,
  type SortDeckDecision,
  type SortDeckSide,
} from 'touchmade/sort-deck'

import copy from '@/copy/sort-deck.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

function toCard(expense: (typeof copy.showcaseExpenses)[number]) {
  const amount = writeEuros(expense.cents)

  return {
    id: expense.id,
    label: `${expense.merchant}, ${amount}, ${expense.details}, ${expense.note}`,
    content: (
      <View style={styles.expense}>
        <View>
          <Text style={styles.merchant}>{expense.merchant}</Text>
          <Text style={styles.line}>{expense.details}</Text>
        </View>

        <Text style={styles.amount}>{amount}</Text>
        <Text style={styles.note}>{expense.note}</Text>
      </View>
    ),
  }
}

export function SortDeckShowcase() {
  const [decisions, setDecisions] = useState<SortDeckDecision[]>([])
  const approvedTotal = writeEuros(sumCents(decisions, 'right'))

  function startAgain() {
    setDecisions([])
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.line}>
          {`${approvedTotal} ${copy.showcaseApproved}`}
        </Text>
      </View>

      <SortDeck
        empty={<Summary decisions={decisions} onRestart={startAgain} />}
        items={copy.showcaseExpenses.map(toCard)}
        onValueChange={setDecisions}
        sides={copy.showcaseSides}
        value={decisions}
      />
    </ShowcaseSheet>
  )
}

interface SummaryProps {
  decisions: SortDeckDecision[]
  onRestart: () => void
}

const SUMMARY_SIDES: SortDeckSide[] = ['right', 'up', 'left']

function Summary({ decisions, onRestart }: SummaryProps) {
  return (
    <View style={styles.summary}>
      <Text style={styles.merchant}>{copy.showcaseDone}</Text>

      <View style={styles.rows}>
        {SUMMARY_SIDES.map(function drawRow(side) {
          const sideDecisions = decisions.filter(function isOnSide(decision) {
            return decision.side == side
          })
          const total = writeEuros(sumCents(decisions, side))

          return (
            <View key={side} style={styles.row}>
              <Text style={styles.rowWord}>
                {`${copy.showcaseResults[side]} ${sideDecisions.length}`}
              </Text>
              <Text style={styles.rowSum}>{total}</Text>
            </View>
          )
        })}
      </View>

      <Button
        entrance="none"
        label={copy.showcaseRestart}
        onPress={onRestart}
        variant="outline"
      />
    </View>
  )
}

function sumCents(decisions: SortDeckDecision[], side: SortDeckSide) {
  let total = 0

  for (const expense of copy.showcaseExpenses) {
    const isOnSide = decisions.some(function matches(decision) {
      return decision.id == expense.id && decision.side == side
    })

    if (isOnSide) {
      total += expense.cents
    }
  }

  return total
}

function writeEuros(cents: number) {
  return `€${(cents / 100).toFixed(2)}`
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  expense: {
    flex: 1,
    justifyContent: 'space-between',
  },
  merchant: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  amount: {
    color: design.foreground,
    fontSize: 40,
    fontWeight: '600',
    letterSpacing: -1.2,
    fontVariant: ['tabular-nums'],
  },
  note: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: design.border,
    color: design.mutedForeground,
    fontSize: 14,
  },
  summary: {
    alignSelf: 'stretch',
    gap: 12,
  },
  rows: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rowWord: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  rowSum: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
})
