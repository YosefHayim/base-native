import { SeatMap } from 'base-native/seat-map'

import copy from '@/copy/seat-map.json'

import { createPlayground } from '../playground-section/playground'

export const seatMapPlayground = createPlayground({
  control: SeatMap,
  apiRows: copy.api,
  importsByPath: {
    'base-native/seat-map': { SeatMap },
  },
  start: <SeatMap />,
})
