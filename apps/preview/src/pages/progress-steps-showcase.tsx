import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { ProgressSteps } from 'base-native/progress-steps'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/progress-steps.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const STARTING_STAGE = 1

export function ProgressStepsShowcase() {
  const [stage, setStage] = useState(STARTING_STAGE)

  const lastStage = copy.showcaseSteps.length - 1
  const isReady = stage == lastStage

  function moveStage() {
    if (isReady) {
      setStage(0)

      return
    }

    setStage(stage + 1)
  }

  function readButtonLabel() {
    if (isReady) {
      return copy.showcaseRestart
    }

    return copy.showcaseNext
  }

  const currentStage = copy.showcaseSteps[stage]

  if (currentStage == null) {
    return null
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <ProgressSteps
        key={currentStage.id}
        currentLead={copy.showcaseLead}
        entrance="none"
        layout="vertical"
        defaultValue={currentStage.id}
        steps={copy.showcaseSteps}
      />

      <Button
        entrance="none"
        label={readButtonLabel()}
        size="lg"
        onPress={moveStage}
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
})
