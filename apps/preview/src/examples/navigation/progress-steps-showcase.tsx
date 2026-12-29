import { useState } from 'react'
import { Button } from 'touchmade/button'
import { ProgressSteps } from 'touchmade/progress-steps'

import copy from '@/copy/progress-steps.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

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
