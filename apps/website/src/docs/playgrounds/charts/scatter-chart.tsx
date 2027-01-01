import { ScatterChart } from 'touchmade/scatter-chart'

import copy from '@/copy/scatter-chart.json'

import { createPlayground } from '@/docs/playground-section/playground'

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
