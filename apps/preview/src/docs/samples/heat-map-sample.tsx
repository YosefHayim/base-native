import { HeatMap } from 'base-native/heat-map'

import copy from '@/copy/heat-map.json'

import { FittedSample } from './sample-frame'

const sampleWidth = 292
const sampleHeight = 196

export function HeatMapSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <HeatMap
        columns={copy.hours}
        entrance="none"
        label={copy.showcaseLabel}
        max={100}
        rows={copy.weekdays}
        values={copy.termValues}
      />
    </FittedSample>
  )
}
