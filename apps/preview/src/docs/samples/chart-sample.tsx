import {
  ChartLine,
  type ChartReading,
  type ChartSeries,
} from 'base-native/chart'

import copy from '@/copy/chart.json'

import { FittedSample } from './sample-frame'

export function ChartSample() {
  return (
    <FittedSample
      sampleHeight={chartSampleHeight}
      sampleWidth={chartSampleWidth}
    >
      <ChartLine entrance="none" series={visitSeries} />
    </FittedSample>
  )
}

const chartSampleWidth = 48 + 264

const chartSampleHeight = 24 + 144 + 16 + 6 * 2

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
