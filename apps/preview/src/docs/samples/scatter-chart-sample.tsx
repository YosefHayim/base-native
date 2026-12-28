import { ScatterChart } from 'touchmade/scatter-chart'

import copy from '@/copy/scatter-chart.json'
import { writeEuros } from '@/pages/scatter-chart-showcase'

import { FittedSample } from './sample-frame'

const sampleWidth = 320
const sampleHeight = 350

export function ScatterChartSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <ScatterChart
        acrossLabel={copy.acrossLabel}
        entrance="none"
        formatUp={writeEuros}
        groups={copy.flats}
        label={copy.sampleLabel}
        upLabel={copy.upLabel}
      />
    </FittedSample>
  )
}
