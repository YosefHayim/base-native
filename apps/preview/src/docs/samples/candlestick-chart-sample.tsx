import { CandlestickChart } from 'base-native/candlestick-chart'

import copy from '@/copy/candlestick-chart.json'
import { harbourDays } from '@/pages/candlestick-chart-days'
import { writeEuros } from '@/pages/candlestick-chart-showcase'

import { FittedSample } from './sample-frame'

const sampleWidth = 292
const sampleHeight = 360

export function CandlestickChartSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <CandlestickChart
        days={harbourDays}
        entrance="none"
        formatValue={writeEuros}
        label={copy.showcaseLabel}
        span={22}
      />
    </FittedSample>
  )
}
