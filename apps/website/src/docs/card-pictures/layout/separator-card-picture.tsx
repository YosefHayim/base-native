import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { JumpSeparator } from 'touchmade/separator'

import copy from '@/copy/separator.json'

const [thisMonth] = copy.months

export function SeparatorCardPicture() {
  return (
    <View style={styles.list}>
      <JumpSeparator
        onValueChange={stay}
        places={copy.months}
        value={thisMonth?.id ?? ''}
      />

      {thisMonth?.rows.slice(0, 2).map(function showExpense(expense) {
        return (
          <View key={expense.label} style={styles.row}>
            <Text style={styles.words}>{expense.label}</Text>
            <Text style={styles.words}>{expense.detail}</Text>
          </View>
        )
      })}
    </View>
  )
}

function stay() {}

const styles = StyleSheet.create({
  list: {
    alignSelf: 'stretch',
    paddingHorizontal: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  words: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
