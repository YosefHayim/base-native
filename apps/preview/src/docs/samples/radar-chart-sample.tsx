import { RadarChart, type RadarScore } from 'base-native/radar-chart'

import copy from '@/copy/radar-chart.json'

import { FittedSample } from './sample-frame'

export function RadarChartSample() {
  return (
    <FittedSample sampleHeight={chartSide} sampleWidth={chartSide}>
      <RadarChart entrance="none" scores={radarScores} />
    </FittedSample>
  )
}

const EDGE_PAD = 2
const labelLineHalf = 18 / 2
const labelBoxHalf = 96 / 2
const labelRadius = 104 + 14 + labelLineHalf
const chartSide = (labelRadius + labelBoxHalf + EDGE_PAD) * 2

const radarScores = [
  { label: copy.clarity, portion: 0.92 },
  { label: copy.pace, portion: 0.64 },
  { label: copy.care, portion: 0.78 },
  { label: copy.craft, portion: 0.5 },
  { label: copy.reach, portion: 0.84 },
] satisfies readonly RadarScore[]
