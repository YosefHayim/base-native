import { Chart } from 'touchmade/chart'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/chart.json'

import { createPlayground } from '@/docs/playground-section/playground'

const series = [
  {
    name: copy.visits,
    readings: [
      { label: copy.jan, amount: copy.visitJanuary },
      { label: copy.feb, amount: copy.visitFebruary },
      { label: copy.mar, amount: copy.visitMarch },
    ],
  },
  {
    name: copy.signups,
    readings: [
      { label: copy.jan, amount: copy.signupJanuary },
      { label: copy.feb, amount: copy.signupFebruary },
      { label: copy.mar, amount: copy.signupMarch },
    ],
  },
]

export const chartPlayground = createPlayground({
  control: Chart,
  apiRows: copy.api,
  otherKitParts: [Tabs, TabsList, TabsTrigger],
  importsByPath: { 'touchmade/chart': { Chart } },
  start: <Chart series={series} type="area" />,
})
