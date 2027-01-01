import { type ComponentRef, useRef } from 'react'
import {
  type LayoutChangeEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { design } from 'touchmade/design'
import { JumpSeparator } from 'touchmade/separator'

import copy from '@/copy/separator.json'

// Each month is two children of the list: its line, then its rows.
const linePositions = copy.months.map(function readLinePosition(_, position) {
  return position * 2
})

export function MonthList() {
  const list = useRef<ComponentRef<typeof ScrollView>>(null)
  const heights = useRef(new Map<string, number>())

  function goToMonth(monthId: string) {
    let top = 0

    for (const month of copy.months) {
      if (month.id == monthId) {
        list.current?.scrollTo({ y: top, animated: true })
        return
      }

      top += LINE_HEIGHT + (heights.current.get(month.id) ?? 0)
    }
  }

  return (
    <ScrollView
      ref={list}
      showsVerticalScrollIndicator={false}
      stickyHeaderIndices={linePositions}
      style={styles.list}
    >
      {copy.months.flatMap(function showMonth(month) {
        function rememberHeight(event: LayoutChangeEvent) {
          heights.current.set(month.id, event.nativeEvent.layout.height)
        }

        return [
          <JumpSeparator
            key={month.id}
            onValueChange={goToMonth}
            places={copy.months}
            style={styles.line}
            value={month.id}
          />,
          <View
            key={`${month.id}-rows`}
            onLayout={rememberHeight}
            style={styles.rows}
          >
            {month.rows.map(function showExpense({ label, detail }) {
              return (
                <View key={label} style={styles.row}>
                  <Text style={styles.words}>{label}</Text>
                  <Text style={styles.amount}>{detail}</Text>
                </View>
              )
            })}
          </View>,
        ]
      })}

      <View style={styles.end} />
    </ScrollView>
  )
}

const LINE_HEIGHT = 44

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  line: {
    height: LINE_HEIGHT,
    paddingHorizontal: 20,
  },
  rows: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
  },
  words: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 15,
    lineHeight: 21,
  },
  amount: {
    color: design.foreground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    lineHeight: 21,
  },
  // Room for the last month to reach the top too.
  end: {
    height: 200,
  },
})
