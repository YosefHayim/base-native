import { ScatterChart } from 'touchmade/scatter-chart'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

const chartWidth = { width: 300 }

export const scatterChartPlayground = createPlayground({
  control: ScatterChart,
  apiRows: copy.api,
  importsByPath: { 'touchmade/scatter-chart': { ScatterChart } },
  start: (
    <ScatterChart
      acrossLabel={copy.bubblesAcross}
      groups={copy.cafes}
      label={copy.bubblesLabel}
      style={chartWidth}
      trend={true}
      upLabel={copy.bubblesUp}
    />
  ),
})
