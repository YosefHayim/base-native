import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { TrendLine } from 'base-native/trend-line'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/trend-line.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const days = copy.showcaseDays

// A line needs a start: Monday to Wednesday are always there.
const DAYS_BEFORE = 3

export function TrendLineShowcase() {
  const [dayIndex, setDayIndex] = useState(1)
  const isWeekOver = dayIndex == days.length - 1

  function closeDay() {
    setDayIndex(dayIndex + 1)
  }

  function startAgain() {
    setDayIndex(0)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>
          {`${days[dayIndex]}. ${copy.showcaseLine}`}
        </Text>
      </View>

      <View>
        {copy.showcaseRows.map(function showRow(row) {
          const amounts = row.amounts.slice(0, DAYS_BEFORE + dayIndex)

          return (
            <View key={row.name} style={looks.row}>
              <View style={looks.words}>
                <Text style={looks.name}>{row.name}</Text>
                <Text style={looks.amount}>{amounts.at(-1)}</Text>
              </View>

              <TrendLine
                amounts={amounts}
                entrance="none"
                goodDirection={readGoodDirection(row.goodDirection)}
                label={row.name}
                style={looks.trend}
              />
            </View>
          )
        })}
      </View>

      {isWeekOver && (
        <Button
          entrance="none"
          label={copy.showcaseRestart}
          onPress={startAgain}
          variant="outline"
        />
      )}

      {isWeekOver == false && (
        <Button entrance="none" label={copy.showcaseAdd} onPress={closeDay} />
      )}
    </ShowcaseSheet>
  )
}

function readGoodDirection(goodDirection: string) {
  if (goodDirection == 'down') {
    return 'down'
  }

  return 'up'
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: design.border,
  },
  words: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  name: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  amount: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.4,
  },
  // Every row gives the line the same place, however long the number is.
  trend: {
    width: 140,
  },
})
