import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Timeline, type TimelineStatus } from 'touchmade/timeline'

import copy from '@/copy/timeline.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const STEPS = [
  {
    id: 'drop',
    title: copy.showcaseDrop,
    detail: copy.showcaseDropDetail,
    whenLabel: copy.showcaseDropWhen,
  },
  {
    id: 'check',
    title: copy.showcaseCheck,
    detail: copy.showcaseCheckDetail,
    whenLabel: copy.showcaseCheckWhen,
  },
  {
    id: 'repair',
    title: copy.showcaseRepair,
    detail: copy.showcaseRepairDetail,
    whenLabel: copy.showcaseRepairWhen,
  },
  {
    id: 'ready',
    title: copy.showcaseReady,
    detail: copy.showcaseReadyDetail,
    whenLabel: copy.showcaseReadyWhen,
  },
]

export function TimelineShowcase() {
  const [currentStep, setCurrentStep] = useState(2)

  const moments = STEPS.map(function toMoment(step, stepIndex) {
    const status = readStatus(stepIndex, currentStep)

    return { ...step, status }
  })

  function finishStep() {
    setCurrentStep(currentStep + 1)
  }

  function stepBack() {
    setCurrentStep(currentStep - 1)
  }

  return (
    <ShowcaseSheet>
      <Text style={styles.title}>{copy.showcaseTitle}</Text>
      <Timeline entrance="none" moments={moments} />

      <View style={styles.actions}>
        <Button
          entrance="none"
          disabled={currentStep == STEPS.length}
          label={copy.showcaseAdvance}
          onPress={finishStep}
        />
        <Button
          entrance="none"
          disabled={currentStep == 0}
          label={copy.showcaseBack}
          onPress={stepBack}
          variant="secondary"
        />
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
})

function readStatus(stepIndex: number, currentStep: number): TimelineStatus {
  if (stepIndex < currentStep) {
    return 'done'
  }

  if (stepIndex == currentStep) {
    return 'current'
  }

  return 'upcoming'
}
