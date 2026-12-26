import { Bubble, BubbleContent, BubbleReactions } from 'base-native/bubble'

import copy from '@/copy/bubble.json'

import { createPlayground } from '../playground-section/playground'

export const bubblePlayground = createPlayground({
  control: Bubble,
  apiRows: copy.api,
  importsByPath: {
    'base-native/bubble': { Bubble, BubbleContent, BubbleReactions },
  },
  start: (
    <Bubble>
      <BubbleContent>{copy.showcaseQuestion}</BubbleContent>
      <BubbleReactions>{copy.reaction}</BubbleReactions>
    </Bubble>
  ),
  alsoTries: ['BubbleReactions side', 'BubbleReactions align'],
})
