import { Button } from 'base-native/button'
import { Confetti, type ConfettiHandle } from 'base-native/confetti'
import { design } from 'base-native/design'
import { Progress } from 'base-native/progress'
import { useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/confetti.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
    <View style={looks.stage}>
      <ShowcaseSheet>
        <View style={looks.heading}>
          <Text style={looks.title}>{copy.showcaseTitle}</Text>
          <Text style={looks.line}>{copy.showcaseLine}</Text>
        </View>

        <View style={looks.savings}>
          <View style={looks.amounts}>
            <Text style={looks.amount}>{savings.amount}</Text>
            <Text style={looks.line}>{savings.caption}</Text>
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

const looks = StyleSheet.create({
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
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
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
