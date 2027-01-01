import { BubbleChoice } from 'touchmade/bubble-choice'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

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
