import { View } from 'react-native'
import { MapStopPin, MapStops } from 'touchmade/map-stops'

import copy from '@/copy/map-stops.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const mapSize = { width: 290, maxWidth: '100%', height: 460 } as const
const pinPlace = { position: 'absolute', top: 60, start: 130 } as const

export const mapStopsPlayground = createPlayground({
  control: MapStops,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/map-stops': { MapStopPin, MapStops },
    'react-native': { View },
  },
  start: (
    <MapStops
      onOpenChange={changesSetting('open')}
      onStopsChange={changesSetting('stops')}
      onValueChange={changesSetting('value')}
      open
      startsAt={570}
      stops={[
        { id: 'bakery', label: 'Corner bakery', stay: 30 },
        { id: 'museum', label: 'Clock museum', stay: 75 },
        { id: 'market', label: 'Fish market', stay: 35, closes: 690 },
      ]}
      style={mapSize}
      value={null}
    >
      <View style={pinPlace}>
        <MapStopPin chosen number={1} />
      </View>
    </MapStops>
  ),
  leavesOut: ['defaultOpen', 'defaultStops', 'defaultValue'],
  dataTypes: { stops: 'MapStop[]', value: 'string | null' },
  kinds: {
    startsAt: { type: 'number', least: 480, most: 720, step: 15 },
    value: { type: 'choice', choices: ['bakery', 'museum', 'market'] },
  },
})
