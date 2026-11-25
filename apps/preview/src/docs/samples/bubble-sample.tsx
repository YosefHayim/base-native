import { Bubble, BubbleContent } from 'base-native/bubble'

import copy from '@/copy/bubble.json'

import { FittedSample } from './sample-frame'

export function BubbleSample() {
  return (
    <FittedSample
      sampleHeight={bubbleSampleHeight}
      sampleWidth={bubbleSampleWidth}
    >
      <Bubble entrance="none">
        <BubbleContent>{copy.startMessage}</BubbleContent>
      </Bubble>
    </FittedSample>
  )
}

// The start message on one line, plus the bubble padding.
const bubbleSampleWidth = 250
const bubbleSampleHeight = 46
