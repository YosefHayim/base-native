import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
} from 'base-native/bubble'

import copy from '@/copy/bubble.json'

export function BubblePreview() {
  return (
    <BubbleGroup>
      <Bubble>
        <BubbleContent>{copy.startMessage}</BubbleContent>
      </Bubble>

      <Bubble align="end" variant="secondary">
        <BubbleContent>{copy.endMessage}</BubbleContent>
        <BubbleReactions>{copy.reaction}</BubbleReactions>
      </Bubble>
    </BubbleGroup>
  )
}
