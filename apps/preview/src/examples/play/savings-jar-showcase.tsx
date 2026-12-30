import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { writeWithCommas } from 'touchmade/number-ticker'
import { SavingsJar } from 'touchmade/savings-jar'

import copy from '@/copy/savings-jar.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const FIRST_AMOUNT = 1240
const GOAL = 2000

export function SavingsJarShowcase() {
  const [saved, setSaved] = useState(FIRST_AMOUNT)
  const isGoalReached = saved == GOAL

  function add(amount: number) {
    setSaved(Math.min(saved + amount, GOAL))
  }

  function startAgain() {
    setSaved(FIRST_AMOUNT)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.table}>
        <SavingsJar
          format={writeEuros}
          label={copy.showcaseLabel}
          max={GOAL}
          size="lg"
          value={saved}
        />
      </View>

      {isGoalReached && (
        <View style={styles.next}>
          <Text accessibilityLiveRegion="polite" style={styles.line}>
            {copy.showcaseDone}
          </Text>
          <Button
            entrance="none"
            label={copy.showcaseAgain}
            onPress={startAgain}
            size="sm"
            variant="outline"
          />
        </View>
      )}

      {isGoalReached == false && (
        <View style={styles.next}>
          <Text style={styles.line}>
            {`${writeEuros(GOAL - saved)} ${copy.showcaseLeft}`}
          </Text>
          <AddButtons onAdd={add} />
        </View>
      )}
    </ShowcaseSheet>
  )
}

interface AddButtonsProps {
  onAdd: (amount: number) => void
}

function AddButtons({ onAdd }: AddButtonsProps) {
  function addSmall() {
    onAdd(20)
  }

  function addMiddle() {
    onAdd(50)
  }

  function addLarge() {
    onAdd(200)
  }

  return (
    <View style={styles.buttons}>
      <View style={styles.button}>
        <Button
          entrance="none"
          label={copy.showcaseAddSmall}
          onPress={addSmall}
          size="sm"
          variant="outline"
        />
      </View>
      <View style={styles.button}>
        <Button
          entrance="none"
          label={copy.showcaseAddMiddle}
          onPress={addMiddle}
          size="sm"
          variant="outline"
        />
      </View>
      <View style={styles.button}>
        <Button
          entrance="none"
          label={copy.showcaseAddLarge}
          onPress={addLarge}
          size="sm"
        />
      </View>
    </View>
  )
}

function writeEuros(amount: number): string {
  return `€${writeWithCommas(amount)}`
}

const styles = StyleSheet.create({
  table: {
    marginHorizontal: -12,
    marginTop: -12,
    paddingTop: 24,
    paddingBottom: 20,
    borderRadius: design.radiusExtraLarge,
    borderCurve: 'continuous',
    backgroundColor: design.accent,
  },
  next: {
    minHeight: 76,
    justifyContent: 'space-between',
    gap: 14,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  buttons: {
    flexDirection: 'row',
    gap: 6,
  },
  // The longest label keeps its room on a narrow phone.
  button: {
    flexGrow: 1,
  },
})
