import { BubbleChoice } from 'touchmade/bubble-choice'

import copy from '@/copy/bubble-choice.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

const sampleTopics = copy.topics.slice(0, 7)
const pickedTopics = ['space', 'nature']

export function BubbleChoiceCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={225} cardPictureWidth={320}>
      <BubbleChoice
        choices={sampleTopics}
        defaultValue={pickedTopics}
        entrance="none"
        label={copy.manyLabel}
        showLabel={false}
      />
    </FittedCardPicture>
  )
}
