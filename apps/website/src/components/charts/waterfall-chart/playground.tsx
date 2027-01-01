import { WaterfallChart } from 'touchmade/waterfall-chart'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

const chartWidth = { width: 280 }

export const waterfallChartPlayground = createPlayground({
  control: WaterfallChart,
  apiRows: copy.api,
  importsByPath: { 'touchmade/waterfall-chart': { WaterfallChart } },
  start: (
    <WaterfallChart
      label={copy.sampleLabel}
      start={copy.sampleStart}
      steps={copy.sampleSteps}
      style={chartWidth}
    />
  ),
})
