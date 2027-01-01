import { Flag } from 'touchmade/flag'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const flagPlayground = createPlayground({
  control: Flag,
  apiRows: copy.api,
  importsByPath: { 'touchmade/flag': { Flag } },
  start: <Flag code="JP" size="xl" />,
  leavesOut: ['width', 'height'],
  kinds: {
    code: {
      type: 'choice',
      choices: ['JP', 'US', 'IL', 'GB', 'FR', 'DE', 'BR', 'IN'],
    },
  },
})
