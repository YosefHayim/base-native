import { DotGlobe } from 'touchmade/dot-globe'

import copy from '@/copy/dot-globe.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const globeSize = { width: 300, maxWidth: '100%', height: 400 } as const

export const dotGlobePlayground = createPlayground({
  control: DotGlobe,
  apiRows: copy.api,
  importsByPath: { 'touchmade/dot-globe': { DotGlobe } },
  start: (
    <DotGlobe
      arcs={[
        { from: 'lisbon', to: 'tokyo' },
        { from: 'lisbon', to: 'new-york' },
      ]}
      onValueChange={changesSetting('value')}
      places={[
        {
          id: 'lisbon',
          title: 'Lisbon',
          latitude: 38.72,
          longitude: -9.14,
        },
        { id: 'tokyo', title: 'Tokyo', latitude: 35.68, longitude: 139.69 },
        {
          id: 'new-york',
          title: 'New York',
          latitude: 40.71,
          longitude: -74.01,
        },
      ]}
      style={globeSize}
      turnsAlone
      value={null}
    />
  ),
  leavesOut: ['defaultValue', 'defaultCenter'],
  dataTypes: {
    places: 'MapPlace[]',
    arcs: 'GlobeArc[]',
    value: 'string | null',
  },
  kinds: {
    value: { type: 'choice', choices: ['lisbon', 'tokyo', 'new-york'] },
  },
})
