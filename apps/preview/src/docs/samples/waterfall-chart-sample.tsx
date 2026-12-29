import { WaterfallChart } from 'touchmade/waterfall-chart'

import copy from '@/copy/waterfall-chart.json'

import { FittedSample } from './sample-frame'

export function WaterfallChartSample() {
  return (
    <FittedSample sampleHeight={330} sampleWidth={300}>
      <WaterfallChart
        entrance="none"
        label={copy.sampleLabel}
        start={copy.sampleStart}
        steps={copy.sampleSteps}
      />
    </FittedSample>
  )
}
