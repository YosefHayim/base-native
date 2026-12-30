import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { GoalBar } from 'touchmade/goal-bar'

import copy from '@/copy/goal-bar.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function GoalBarShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.subtitle}>{copy.showcaseSubtitle}</Text>
      </View>

      <GoalBar
        entrance="none"
        formatValue={writeInItsUnit}
        goals={copy.showcaseGoals}
        label={copy.showcaseLabel}
      />
    </ShowcaseSheet>
  )
}

function writeInItsUnit(amount: number, goalName: string) {
  if (goalName == copy.moneyGoal) {
    return writeEuros(amount)
  }

  return writeCount(amount)
}

export function writeEuros(amount: number) {
  const money = copy.money.replace('{amount}', writeCount(Math.abs(amount)))

  if (amount < 0) {
    return `-${money}`
  }

  return money
}

export function writeCount(amount: number) {
  return amount.toLocaleString('en-GB')
}

const styles = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
  },
  subtitle: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
