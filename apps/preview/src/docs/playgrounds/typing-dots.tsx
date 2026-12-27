import { TypingDots } from 'base-native/typing-dots'

import copy from '@/copy/typing-dots.json'

import { createPlayground } from '../playground-section/playground'

const writers = [{ name: 'Noa' }, { name: 'Daan' }]

export const typingDotsPlayground = createPlayground({
  control: TypingDots,
  apiRows: copy.api,
  importsByPath: { 'base-native/typing-dots': { TypingDots } },
  start: <TypingDots layout="bubble" people={writers} />,
  leavesOut: ['describe'],
})
