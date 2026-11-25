import { PieChart, type PieSlice } from 'base-native/pie-chart'

import copy from '@/copy/pie-chart.json'

import { FittedSample } from './sample-frame'

export function PieChartSample() {
  return (
    <FittedSample sampleHeight={pieSide} sampleWidth={pieSide}>
      <PieChart entrance="none" slices={pieSlices} />
    </FittedSample>
  )
}

const pieSide = 240

const designHours = 42
const researchHours = 28
const buildHours = 18
const launchHours = 12

const pieSlices = [
  { amount: designHours, name: copy.designName },
  { amount: researchHours, name: copy.researchName },
  { amount: buildHours, name: copy.buildName },
  { amount: launchHours, name: copy.launchName },
] satisfies readonly PieSlice[]
