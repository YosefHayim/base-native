import { SeatMap } from 'base-native/seat-map'

import copy from '@/copy/seat-map.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const planWidth = { width: 300, maxWidth: '100%' } as const

export const seatMapPlayground = createPlayground({
  control: SeatMap,
  apiRows: copy.api,
  importsByPath: {
    'base-native/seat-map': { SeatMap },
  },
  start: (
    <SeatMap
      max={4}
      onValueChange={changesSetting('value')}
      rows={[
        {
          id: 'a',
          label: 'A',
          seats: [
            { id: 'A1', label: '1', state: 'free' },
            { id: 'A2', label: '2', state: 'taken' },
            { id: 'A3', label: '3', state: 'free' },
            { id: 'A4', label: '4', state: 'free' },
          ],
        },
        {
          id: 'b',
          label: 'B',
          seats: [
            { id: 'B1', label: '1', state: 'free', kind: 'wheelchair' },
            { id: 'B2', label: '2', state: 'free' },
            { id: 'B3', label: '3', state: 'free' },
            { id: 'B4', label: '4', state: 'taken' },
          ],
        },
      ]}
      style={planWidth}
      together={1}
      value={['A3']}
    />
  ),
  leavesOut: ['defaultValue'],
  kinds: {
    max: { type: 'number', least: 1, most: 8, step: 1 },
    together: { type: 'number', least: 1, most: 4, step: 1 },
  },
  dataTypes: { rows: 'SeatRow[]' },
})
