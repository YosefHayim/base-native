import { ProgressSteps } from 'base-native/progress-steps'
import { theme } from 'base-native/theme'

import copy from '@/copy/progress-steps.json'

import { FittedSample } from './sample-frame'

export function ProgressStepsSample() {
  return (
    <FittedSample
      sampleHeight={progressSampleHeight}
      sampleWidth={theme.dialogMaxWidth}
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
