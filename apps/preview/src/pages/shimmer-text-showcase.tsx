import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { ShimmerText } from 'base-native/shimmer-text'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/shimmer-text.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function ShimmerTextShowcase() {
  const [stepIndex, setStepIndex] = useState(0)
  const isWorking = stepIndex < LAST_STEP

  useEffect(
    function workOnTheAnswer() {
      if (isWorking == false) {
        return
      }

      const nextStep = setTimeout(function finishStep() {
        setStepIndex(stepIndex + 1)
      }, STEP_MILLISECONDS)

      return function stopWorking() {
        clearTimeout(nextStep)
      }
    },
    [isWorking, stepIndex],
  )

  function askAgain() {
    setStepIndex(0)
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <View style={looks.question}>
        <Text style={looks.questionText}>{copy.showcaseQuestion}</Text>
      </View>

      <View style={looks.answer}>
        <ShimmerText active={isWorking}>
          {copy.showcaseSteps[stepIndex] ?? ''}
        </ShimmerText>

        {isWorking == false && (
          <Text style={looks.answerText}>{copy.showcaseAnswer}</Text>
        )}
      </View>

      <Button
        entrance="none"
        disabled={isWorking}
        label={copy.showcaseAsk}
        onPress={askAgain}
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

const LAST_STEP = copy.showcaseSteps.length - 1
const STEP_MILLISECONDS = 3600

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  question: {
    maxWidth: '86%',
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: design.primary,
  },
  questionText: {
    color: design.primaryForeground,
    fontSize: 15,
    lineHeight: 21,
  },
  answer: {
    minHeight: 132,
    gap: 10,
  },
  answerText: {
    color: design.foreground,
    fontSize: 16,
    lineHeight: 24,
  },
})
