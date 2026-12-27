import { HeatMap } from 'base-native/heat-map'

import copy from '@/copy/heat-map.json'

import { createPlayground } from '../playground-section/playground'

const mapWidth = { width: 280 }

export const heatMapPlayground = createPlayground({
  control: HeatMap,
  apiRows: copy.api,
  importsByPath: {
    'base-native/heat-map': { HeatMap },
  },
  kinds: {
    min: { type: 'number', least: 0, most: 16, step: 1 },
    max: { type: 'number', least: 20, most: 40, step: 1 },
  },
  start: (
    <HeatMap
      columns={copy.roomsColumns}
      label={copy.roomsLabel}
      max={26}
      min={16}
      rows={copy.roomsRows}
      style={mapWidth}
      values={copy.roomsValues}
    />
  ),
})
