import { Bubble, BubbleContent, BubbleReactions } from 'touchmade/bubble'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const bubblePlayground = createPlayground({
  control: Bubble,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/bubble': { Bubble, BubbleContent, BubbleReactions },
  },
  start: (
    <Bubble>
      <BubbleContent>{copy.showcaseQuestion}</BubbleContent>
      <BubbleReactions>{copy.reaction}</BubbleReactions>
    </Bubble>
  ),
  alsoTries: ['BubbleReactions side', 'BubbleReactions align'],
})
