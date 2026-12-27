import { CandlestickChart } from 'base-native/candlestick-chart'

import copy from '@/copy/candlestick-chart.json'

import { createPlayground } from '../playground-section/playground'

const chartWidth = { width: 280 }

export const candlestickChartPlayground = createPlayground({
  control: CandlestickChart,
  apiRows: copy.api,
  importsByPath: {
    'base-native/candlestick-chart': { CandlestickChart },
  },
  kinds: {
    span: { type: 'number', least: 1, most: 6, step: 1 },
  },
  start: (
    <CandlestickChart
      days={copy.playDays}
      label={copy.showcaseLabel}
      span={6}
      style={chartWidth}
    />
  ),
})
