import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { FilterBar, type FilterChoices } from 'touchmade/filter-bar'

import copy from '@/copy/filter-bar.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface Expense {
  name: string
  month: string
  type: string
  payer: string
  amount: number
}

function writeAmount(amount: number) {
  return `$${amount.toLocaleString('en-US')}`
}

// A filter that is not in the sentence lets everything through.
function fits(chosenValues: readonly string[] | undefined, value: string) {
  return chosenValues == null || chosenValues.includes(value)
}

function showExpense(expense: Expense) {
  return (
    <View key={expense.name} style={looks.row}>
      <Text style={looks.name}>{expense.name}</Text>
      <Text style={looks.amount}>{writeAmount(expense.amount)}</Text>
    </View>
  )
}

export function FilterBarShowcase() {
  const [choices, setChoices] = useState<FilterChoices>(copy.showcaseChoices)

  const shownExpenses = copy.showcaseExpenses.filter(function isShown(expense) {
    return (
      fits(choices['month'], expense.month) &&
      fits(choices['type'], expense.type) &&
      fits(choices['payer'], expense.payer)
    )
  })

  const shownNames = shownExpenses.map(function readName(expense) {
    return expense.name
  })

  let total = 0

  for (const expense of shownExpenses) {
    total = total + expense.amount
  }

  return (
    <ShowcaseSheet>
      <View style={looks.head}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>

        <FilterBar
          entrance="none"
          filters={copy.showcaseFilters}
          onValueChange={setChoices}
          subject={copy.showcaseSubject}
          value={choices}
        />
      </View>

      <CrossFade name={shownNames.join()}>
        <View style={looks.expenses}>
          {shownExpenses.map(showExpense)}

          {shownExpenses.length == 0 && (
            <Text style={looks.amount}>{copy.showcaseEmpty}</Text>
          )}

          <View style={[looks.row, looks.total]}>
            <Text style={looks.totalWord}>{copy.showcaseTotal}</Text>
            <Text style={looks.totalWord}>{writeAmount(total)}</Text>
          </View>
        </View>
      </CrossFade>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  head: {
    gap: 8,
  },
  title: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  expenses: {
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  name: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 15,
  },
  amount: {
    color: design.mutedForeground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  total: {
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  totalWord: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
})
