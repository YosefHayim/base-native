import { DepartureBoard } from 'base-native/departure-board'

import copy from '@/copy/departure-board.json'

import { createPlayground } from '../playground-section/playground'

export const departureBoardPlayground = createPlayground({
  control: DepartureBoard,
  apiRows: copy.api,
  importsByPath: {
    'base-native/departure-board': { DepartureBoard },
  },
  start: <DepartureBoard />,
})
