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

const chartRadius = 104
const labelBoxWidth = 96
const labelLineHeight = 18
const labelGap = 14
const edgePad = 2
const labelLineHalf = labelLineHeight / 2
const labelBoxHalf = labelBoxWidth / 2
const labelRadius = chartRadius + labelGap + labelLineHalf
const chartSide = (labelRadius + labelBoxHalf + edgePad) * 2

const clarityPortion = 0.92
const pacePortion = 0.64
const carePortion = 0.78
const craftPortion = 0.5
const reachPortion = 0.84

const radarScores = [
  { label: copy.clarity, portion: clarityPortion },
  { label: copy.pace, portion: pacePortion },
  { label: copy.care, portion: carePortion },
  { label: copy.craft, portion: craftPortion },
  { label: copy.reach, portion: reachPortion },
] satisfies readonly RadarScore[]
