import { Gauge } from 'touchmade/gauge'

import copy from '@/copy/gauge.json'
import { writeWhole } from '@/pages/gauge-showcase'

import { FittedSample } from './sample-frame'

const sampleWidth = 236
const sampleHeight = 196

export function GaugeSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <Gauge
        areas={copy.airAreas}
        entrance="none"
        formatTick={writeWhole}
        formatValue={writeWhole}
        label={copy.sampleLabel}
        max={2000}
        value={610}
        variant="needle"
      />
    </FittedSample>
  )
}
