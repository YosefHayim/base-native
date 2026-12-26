import { SortDeck } from 'base-native/sort-deck'

import copy from '@/copy/sort-deck.json'

import { createPlayground } from '../playground-section/playground'

export const sortDeckPlayground = createPlayground({
  control: SortDeck,
  apiRows: copy.api,
  importsByPath: {
    'base-native/sort-deck': { SortDeck },
  },
  start: <SortDeck />,
})
