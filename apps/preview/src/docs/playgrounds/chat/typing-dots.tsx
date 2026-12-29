import { Avatar } from 'touchmade/avatar'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { TypingDots } from 'touchmade/typing-dots'

import copy from '@/copy/typing-dots.json'

import { giveFace } from '@/docs/example-apps/example-people'
import { createPlayground } from '@/docs/playground-section/playground'

const writers = [{ name: 'Noa' }, { name: 'Daan' }].map(giveFace)

export const typingDotsPlayground = createPlayground({
  control: TypingDots,
  apiRows: copy.api,
  otherKitParts: [Avatar, Bubble, BubbleContent],
  importsByPath: { 'touchmade/typing-dots': { TypingDots } },
  start: <TypingDots layout="bubble" people={writers} />,
  leavesOut: ['describe'],
  dataTypes: { people: 'TypingPerson[]' },
})
