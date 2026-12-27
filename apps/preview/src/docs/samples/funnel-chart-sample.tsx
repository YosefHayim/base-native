import { FunnelChart } from 'base-native/funnel-chart'

import copy from '@/copy/funnel-chart.json'

import { FittedSample } from './sample-frame'

export function FunnelChartSample() {
  return (
    <FittedSample sampleHeight={320} sampleWidth={300}>
      <FunnelChart
        entrance="none"
        label={copy.sampleLabel}
        steps={copy.sampleSteps}
      />
    </FittedSample>
  )
}
