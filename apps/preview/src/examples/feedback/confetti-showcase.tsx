import { useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { Confetti, type ConfettiHandle } from 'touchmade/confetti'
import { design } from 'touchmade/design'
import { Progress } from 'touchmade/progress'

import copy from '@/copy/confetti.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function ConfettiShowcase() {
  const confetti = useRef<ConfettiHandle>(null)
  const [isGoalReached, setIsGoalReached] = useState(false)

  const savings = readSavings(isGoalReached)

  function handlePress() {
    if (isGoalReached) {
      setIsGoalReached(false)
      return
    }

    setIsGoalReached(true)
    confetti.current?.fire()
  }

  return (
    <View style={styles.stage}>
      <ShowcaseSheet>
        <View style={styles.heading}>
          <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
          <Text style={styles.line}>{copy.showcaseLine}</Text>
        </View>

        <View style={styles.savings}>
          <View style={styles.amounts}>
            <Text style={styles.amount}>{savings.amount}</Text>
            <Text style={styles.line}>{savings.caption}</Text>
          </View>
          <Progress entrance="none" value={savings.percent} />
        </View>

        <Button
          entrance="none"
          label={savings.press}
          onPress={handlePress}
          variant={savings.variant}
        />
      </ShowcaseSheet>

      <Confetti ref={confetti} />
    </View>
  )
}

function readSavings(isGoalReached: boolean) {
  if (isGoalReached) {
    return {
      amount: copy.showcaseAfter,
      caption: copy.showcaseReached,
      percent: 100,
      press: copy.showcaseRestart,
      variant: 'outline' as const,
    }
  }

  return {
    amount: copy.showcaseBefore,
    caption: copy.showcaseGoal,
    percent: 98.7,
    press: copy.showcaseSave,
    variant: 'primary' as const,
  }
}

const styles = StyleSheet.create({
  // Covers the padding of the page's stage, so the paper flies over all of it.
  stage: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 420,
    marginHorizontal: -20,
    marginVertical: -40,
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  heading: {
    gap: 4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  savings: {
    gap: 12,
  },
  amounts: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  amount: {
    color: design.foreground,
    fontSize: 32,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -1,
  },
})
