import { PlacesMap } from 'touchmade/places-map'

import copy from '@/copy/places-map.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const mapSize = { width: 300, maxWidth: '100%', height: 420 } as const

export const placesMapPlayground = createPlayground({
  control: PlacesMap,
  apiRows: copy.api,
  importsByPath: { 'touchmade/places-map': { PlacesMap } },
  start: (
    <PlacesMap
      largestZoom={9}
      onValueChange={changesSetting('value')}
      places={[
        {
          id: 'farol',
          title: 'Farol Velho',
          latitude: 38.71,
          longitude: -9.48,
        },
        { id: 'boca', title: 'Boca do Mar', latitude: 37.02, longitude: -8.99 },
        { id: 'fyr', title: 'Ytre Fyr', latitude: 62.33, longitude: 5.27 },
      ]}
      style={mapSize}
      value={null}
    />
  ),
  leavesOut: ['defaultValue', 'defaultView', 'tiles'],
  dataTypes: { places: 'MapPlace[]', value: 'string | null' },
  kinds: {
    largestZoom: { type: 'number', least: 4, most: 12, step: 1 },
    value: { type: 'choice', choices: ['farol', 'boca', 'fyr'] },
  },
})
