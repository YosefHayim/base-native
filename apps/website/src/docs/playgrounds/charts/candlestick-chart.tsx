import { CandlestickChart } from 'touchmade/candlestick-chart'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/candlestick-chart.json'

import { createPlayground } from '@/docs/playground-section/playground'

const chartWidth = { width: 280 }

export const candlestickChartPlayground = createPlayground({
  control: CandlestickChart,
  apiRows: copy.api,
  otherKitParts: [Tabs, TabsList, TabsTrigger],
  importsByPath: {
    'touchmade/candlestick-chart': { CandlestickChart },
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
