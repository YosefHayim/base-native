import { Button } from 'base-native/button'
import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import { FilterBar } from 'base-native/filter-bar'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/filter-bar.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Expense {
  name: string
  month: string
  category: string
  amount: number
}

function showExpense(expense: Expense) {
  return (
    <View key={expense.name} style={looks.expense}>
      <Text style={looks.name}>{expense.name}</Text>
      <Text style={looks.amount}>
        ₪{expense.amount.toLocaleString('en-US')}
      </Text>
    </View>
  )
}

export function FilterBarShowcase() {
  const [month, setMonth] = useState('March')
  const [hasTravelFilter, setHasTravelFilter] = useState(true)

  const shownExpenses = copy.showcaseExpenses.filter(function isShown(expense) {
    if (expense.month != month) {
      return false
    }

    if (hasTravelFilter) {
      return expense.category == 'Travel'
    }

    return true
  })

  let total = 0

  for (const expense of shownExpenses) {
    total = total + expense.amount
  }

  function showMonth(monthName: string) {
    return (
      <FilterBar.Period
        key={monthName}
        selected={month == monthName}
        label={monthName}
        onPress={function chooseMonth() {
          setMonth(monthName)
        }}
      />
    )
  }

  function removeTravelFilter() {
    setHasTravelFilter(false)
  }

  function addTravelFilter() {
    setHasTravelFilter(true)
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <FilterBar.Root entrance="none">
        <FilterBar.Content>
          {copy.showcaseMonths.map(showMonth)}
        </FilterBar.Content>

        <CrossFade name={String(hasTravelFilter)} style={looks.filterLine}>
          <View style={looks.filter}>
            {hasTravelFilter && (
              <FilterBar.Clause
                fieldLabel={copy.showcaseField}
                onRemove={removeTravelFilter}
                operatorLabel={copy.operatorIs}
                pickedLabel={copy.showcasePicked}
                removeLabel={copy.removeFilter}
              />
            )}

            {hasTravelFilter == false && (
              <Button
                entrance="none"
                label={copy.showcaseAddFilter}
                onPress={addTravelFilter}
                variant="outline"
              />
            )}
          </View>
        </CrossFade>
      </FilterBar.Root>

      <CrossFade name={`${month} ${hasTravelFilter}`}>
        <View style={looks.expenses}>{shownExpenses.map(showExpense)}</View>
      </CrossFade>

      <View style={looks.total}>
        <Text style={looks.totalWord}>{copy.showcaseTotal}</Text>
        <Text style={looks.totalWord}>₪{total.toLocaleString('en-US')}</Text>
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  filterLine: {
    width: '100%',
  },
  filter: {
    flexDirection: 'row',
  },
  expenses: {
    gap: 12,
  },
  expense: {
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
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
