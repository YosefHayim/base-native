import { Flag } from 'touchmade/flag'

import copy from '@/copy/flag.json'

import { createPlayground } from '@/docs/playground-section/playground'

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
