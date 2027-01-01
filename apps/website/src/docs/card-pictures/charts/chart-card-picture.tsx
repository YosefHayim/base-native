import { ChartLine, type ChartReading, type ChartSeries } from 'touchmade/chart'

import copy from '@/copy/chart.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function ChartCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={chartCardPictureHeight}
      cardPictureWidth={chartCardPictureWidth}
    >
      <ChartLine entrance="none" series={visitSeries} />
    </FittedCardPicture>
  )
}

const chartSideWidth = 48
const chartPlotWidth = 264
const chartCardPictureWidth = chartSideWidth + chartPlotWidth
const legendRowHeight = 24
const chartPlotHeight = 144
const chartLabelRowHeight = 16
const chartRowGap = 6
const chartGapCount = 2
const chartCardPictureHeight =
  legendRowHeight +
  chartPlotHeight +
  chartLabelRowHeight +
  chartRowGap * chartGapCount

const visitReadings = [
  { label: copy.jan, amount: copy.visitJanuary },
  { label: copy.feb, amount: copy.visitFebruary },
  { label: copy.mar, amount: copy.visitMarch },
  { label: copy.apr, amount: copy.visitApril },
  { label: copy.may, amount: copy.visitMay },
  { label: copy.jun, amount: copy.visitJune },
] satisfies readonly ChartReading[]

const visits = {
  name: copy.visits,
  readings: visitReadings,
} satisfies ChartSeries

const visitSeries = [visits] satisfies readonly ChartSeries[]
