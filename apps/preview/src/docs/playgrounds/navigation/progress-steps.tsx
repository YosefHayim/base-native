import { ProgressSteps } from 'touchmade/progress-steps'

import copy from '@/copy/progress-steps.json'

import { createPlayground } from '@/docs/playground-section/playground'

const steps = copy.steps.slice(0, 3)

const stepIds = steps.map(function readStepId(step) {
  return step.id
})

export const progressStepsPlayground = createPlayground({
  control: ProgressSteps,
  apiRows: copy.api,
  importsByPath: { 'touchmade/progress-steps': { ProgressSteps } },
  start: (
    <ProgressSteps
      currentLead={copy.currentLead}
      layout="horizontal"
      defaultValue={copy.startingId}
      steps={steps}
    />
  ),
  leavesOut: ['value'],
  kinds: { defaultValue: { type: 'choice', choices: stepIds } },
  isWide: true,
})
