import { Bubble, BubbleContent, BubbleReactions } from 'touchmade/bubble'

import copy from '@/copy/bubble.json'

import { createPlayground } from '@/docs/playground-section/playground'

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
