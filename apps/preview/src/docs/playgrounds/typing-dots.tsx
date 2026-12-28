import { TypingDots } from 'touchmade/typing-dots'

import copy from '@/copy/typing-dots.json'

import { giveFace } from '../example-people'
import { createPlayground } from '../playground-section/playground'

const writers = [{ name: 'Noa' }, { name: 'Daan' }].map(giveFace)

export const typingDotsPlayground = createPlayground({
  control: TypingDots,
  apiRows: copy.api,
  importsByPath: { 'touchmade/typing-dots': { TypingDots } },
  start: <TypingDots layout="bubble" people={writers} />,
  leavesOut: ['describe'],
  dataTypes: { people: 'TypingPerson[]' },
})
