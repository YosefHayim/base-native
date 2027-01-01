import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { type CalendarSpan, MonthPicker } from 'touchmade/month-picker'

import copy from '@/copy/month-picker.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

type IncomeMonth = (typeof copy.showcaseMonths)[number]

const firstMonth = new Date(2026, 8, 1)
const lastMonth = new Date(2027, 7, 31)
const firstSpan = { from: new Date(2027, 1, 1), to: new Date(2027, 5, 30) }

const euros = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})

export function MonthPickerShowcase() {
  const [span, setSpan] = useState<CalendarSpan>(firstSpan)
  const chosenMonths = copy.showcaseMonths.filter(isInSpan)
  let received = 0

  for (const { amount } of chosenMonths) {
    received += amount
  }

  function isInSpan({ month }: IncomeMonth) {
    const firstDay = new Date(`${month}-01T00:00`)

    return (
      span.from != null &&
      span.to != null &&
      firstDay >= span.from &&
      firstDay <= span.to
    )
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.line}>{copy.showcaseAddress}</Text>
      </View>

      <MonthPicker
        entrance="none"
        maxDate={lastMonth}
        minDate={firstMonth}
        mode="range"
        onValueChange={setSpan}
        value={span}
      />

      <View style={styles.sum}>
        {span.to != null && (
          <>
            <Text style={styles.line}>{copy.showcaseReceived}</Text>
            <Text style={styles.amount}>{euros.format(received)}</Text>
          </>
        )}
        {span.to == null && (
          <Text style={styles.line}>{copy.showcaseEmpty}</Text>
        )}
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
    lineHeight: 24,
  },
  line: {
    flexShrink: 1,
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  sum: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  amount: {
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.6,
    lineHeight: 32,
  },
})
