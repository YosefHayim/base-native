import { BubbleChoice } from 'touchmade/bubble-choice'

import copy from '@/copy/bubble-choice.json'

import { FittedSample } from './sample-frame'

const sampleTopics = copy.topics.slice(0, 7)
const pickedTopics = ['space', 'nature']

export function BubbleChoiceSample() {
  return (
    <FittedSample sampleHeight={225} sampleWidth={320}>
      <BubbleChoice
        choices={sampleTopics}
        defaultValue={pickedTopics}
        entrance="none"
        label={copy.manyLabel}
        showLabel={false}
      />
    </FittedSample>
  )
}
