import { RadarChart } from 'touchmade/radar-chart'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/radar-chart.json'

import { createPlayground } from '@/docs/playground-section/playground'

const scores = [
  { label: copy.clarity, portion: 0.92 },
  { label: copy.pace, portion: 0.64 },
  { label: copy.care, portion: 0.78 },
  { label: copy.craft, portion: 0.5 },
]

const looks = {
  chart: { width: 300, maxWidth: '100%' },
} as const

export const radarChartPlayground = createPlayground({
  control: RadarChart,
  apiRows: copy.api,
  otherKitParts: [Tabs, TabsList, TabsTrigger],
  importsByPath: { 'touchmade/radar-chart': { RadarChart } },
  start: <RadarChart scores={scores} style={looks.chart} />,
})
