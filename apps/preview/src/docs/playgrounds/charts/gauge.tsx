import { Gauge } from 'touchmade/gauge'

import copy from '@/copy/gauge.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const gaugePlayground = createPlayground({
  control: Gauge,
  apiRows: copy.api,
  importsByPath: { 'touchmade/gauge': { Gauge } },
  kinds: {
    value: { type: 'number', least: 400, most: 2000, step: 20 },
    min: { type: 'number', least: 0, most: 600, step: 100 },
    max: { type: 'number', least: 1200, most: 3000, step: 100 },
  },
  start: (
    <Gauge
      areas={copy.airAreas}
      label={copy.sampleLabel}
      mark={copy.outside}
      max={2000}
      min={0}
      value={980}
    />
  ),
})
