import { ExpandingCard } from 'base-native/expanding-card'

import copy from '@/copy/expanding-card.json'

import { createPlayground } from '../playground-section/playground'

export const expandingCardPlayground = createPlayground({
  control: ExpandingCard,
  apiRows: copy.api,
  importsByPath: {
    'base-native/expanding-card': { ExpandingCard },
  },
  start: <ExpandingCard />,
})
