import { ProgressSteps } from 'base-native/progress-steps'
import { theme } from 'base-native/theme'

import copy from '@/copy/progress-steps.json'

import { FittedSample } from './sample-frame'

export function ProgressStepsSample() {
  return (
    <FittedSample
      sampleHeight={progressSampleHeight}
      sampleWidth={progressSampleWidth}
    >
      <ProgressSteps
        completeMark={copy.completeMark}
        currentLead={copy.currentLead}
        entrance="none"
        layout="horizontal"
        startingId={copy.startingId}
        steps={copy.steps}
      />
    </FittedSample>
  )
}

// 14px copy lays out on an 18px line. The track does not set a line height.
const labelLineHeight = 18
const progressSampleWidth = theme.dialogMaxWidth
const progressSampleHeight =
  labelLineHeight +
  theme.actionGap +
  theme.controlHeightSmall +
  theme.captionGap +
  labelLineHeight
