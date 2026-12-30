import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { TrendLine } from 'touchmade/trend-line'

import copy from '@/copy/trend-line.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>
          {`${days[dayIndex]}. ${copy.showcaseLine}`}
        </Text>
      </View>

      <View>
        {copy.showcaseRows.map(function showRow(row) {
          const amounts = row.amounts.slice(0, DAYS_BEFORE + dayIndex)

          return (
            <View key={row.name} style={styles.row}>
              <View style={styles.words}>
                <Text style={styles.name}>{row.name}</Text>
                <Text style={styles.amount}>{amounts.at(-1)}</Text>
              </View>

              <TrendLine
                amounts={amounts}
                entrance="none"
                goodDirection={readGoodDirection(row.goodDirection)}
                label={row.name}
                style={styles.trend}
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

const styles = StyleSheet.create({
  heading: {
    gap: 2,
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
