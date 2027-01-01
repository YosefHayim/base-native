import { PieChart, type PieSlice } from 'touchmade/pie-chart'

import copy from '@/copy/pie-chart.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function PieChartCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={pieSide} cardPictureWidth={pieSide}>
      <PieChart entrance="none" slices={pieSlices} />
    </FittedCardPicture>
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
