import { ChartBars } from 'base-native/chart'

import copy from '@/copy/chart.json'

import { createPlayground } from '../playground-section/playground'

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
  control: ChartBars,
  apiRows: copy.api,
  importsByPath: { 'base-native/chart': { ChartBars } },
  start: <ChartBars series={series} />,
})
