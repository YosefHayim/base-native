import { design } from 'touchmade/design'
import { ProgressSteps } from 'touchmade/progress-steps'

import copy from '@/copy/progress-steps.json'

import { FittedSample } from './sample-frame'

export function ProgressStepsSample() {
  return (
    <FittedSample
      sampleHeight={progressSampleHeight}
      sampleWidth={design.dialogMaxWidth}
    >
      <ProgressSteps
        currentLead={copy.currentLead}
        entrance="none"
        layout="horizontal"
        defaultValue={copy.startingId}
        steps={copy.steps.slice(0, shownStepCount)}
      />
    </FittedSample>
  )
}

const shownStepCount = 3
const progressSampleHeight = 90
