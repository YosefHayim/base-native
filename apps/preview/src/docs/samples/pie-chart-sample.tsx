import { PieChart, type PieSlice } from 'base-native/pie-chart'

import copy from '@/copy/pie-chart.json'

import { FittedSample } from './sample-frame'

export function PieChartSample() {
  return (
    <FittedSample sampleHeight={240} sampleWidth={240}>
      <PieChart entrance="none" slices={pieSlices} />
    </FittedSample>
  )
}

const pieSlices = [
  { amount: 42, name: copy.designName },
  { amount: 28, name: copy.researchName },
  { amount: 18, name: copy.buildName },
  { amount: 12, name: copy.launchName },
] satisfies readonly PieSlice[]
