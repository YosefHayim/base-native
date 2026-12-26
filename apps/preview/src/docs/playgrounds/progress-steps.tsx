import { ProgressSteps } from 'base-native/progress-steps'

import copy from '@/copy/progress-steps.json'

import { createPlayground } from '../playground-section/playground'

const steps = copy.steps.slice(0, 3)

const stepIds = steps.map(function readStepId(step) {
  return step.id
})

export const progressStepsPlayground = createPlayground({
  control: ProgressSteps,
  apiRows: copy.api,
  importsByPath: { 'base-native/progress-steps': { ProgressSteps } },
  start: (
    <ProgressSteps
      currentLead={copy.currentLead}
      layout="horizontal"
      defaultValue={copy.startingId}
      steps={steps}
    />
  ),
  kinds: { defaultValue: { type: 'choice', choices: stepIds } },
  isWide: true,
})
