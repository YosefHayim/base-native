import { BackgroundPattern } from 'base-native/background-pattern'

import { FittedSample } from './sample-frame'

export function BackgroundPatternSample() {
  return (
    <FittedSample
      sampleHeight={patternSampleHeight}
      sampleWidth={patternSampleWidth}
    >
      <BackgroundPattern entrance="none" />
    </FittedSample>
  )
}

// The grid draws into this default box.
const patternSampleWidth = 240
const patternSampleHeight = 120
