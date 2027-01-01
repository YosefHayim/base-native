import { PieChart } from 'touchmade/pie-chart'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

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
