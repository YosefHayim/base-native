import { PieChart } from 'touchmade/pie-chart'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/pie-chart.json'

import { createPlayground } from '@/docs/playground-section/playground'

const slices = [
  { amount: 42, name: copy.designName },
  { amount: 28, name: copy.researchName },
  { amount: 18, name: copy.buildName },
  { amount: 12, name: copy.launchName },
]

export const pieChartPlayground = createPlayground({
  control: PieChart,
  apiRows: copy.api,
  otherKitParts: [Tabs, TabsList, TabsTrigger],
  importsByPath: { 'touchmade/pie-chart': { PieChart } },
  start: <PieChart slices={slices} layout="legend" />,
})
