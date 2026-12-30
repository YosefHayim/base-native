import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { ShapeLoader } from 'touchmade/shape-loader'

import copy from '@/copy/shape-loader.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const STEP_MILLISECONDS = 2300

export function ShapeLoaderShowcase() {
  const [stepIndex, setStepIndex] = useState(0)
  const steps = copy.showcaseSteps
  const shownStep = steps[stepIndex]
  const isReady = shownStep == null

  useEffect(
    function goToNextStep() {
      if (isReady) {
        return
      }

      const timer = setTimeout(function finishStep() {
        setStepIndex(stepIndex + 1)
      }, STEP_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(timer)
      }
    },
    [isReady, stepIndex],
  )

  function startAgain() {
    setStepIndex(0)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.waiting}>
        <ShapeLoader done={isReady} entrance="none" size="lg" />

        <View style={styles.words}>
          <Text accessibilityLiveRegion="polite" style={styles.title}>
            {shownStep ?? copy.showcaseReady}
          </Text>
          <Text style={styles.line}>{pickLine(isReady)}</Text>
        </View>
      </View>

      <Button
        disabled={isReady == false}
        entrance="none"
        label={copy.showcaseAgain}
        onPress={startAgain}
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

function pickLine(isReady: boolean): string {
  if (isReady) {
    return copy.showcaseReadyLine
  }

  return copy.showcaseTitle
}

const styles = StyleSheet.create({
  waiting: {
    alignItems: 'center',
    gap: 28,
    paddingTop: 28,
    paddingBottom: 8,
  },
  words: {
    alignItems: 'center',
    gap: 6,
  },
  title: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    textAlign: 'center',
  },
})
