import {
  PieChart,
  type PieChartLayout,
  type PieSlice,
} from 'base-native/pie-chart'
import copy from '@/copy/pie-chart.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const sampleSlices: readonly PieSlice[] = [
  { amount: 42, name: copy.designName },
  { amount: 28, name: copy.researchName },
  { amount: 18, name: copy.buildName },
  { amount: 12, name: copy.launchName },
]

interface PieChartSample {
  api: string
  layout: PieChartLayout
  name: string
}

const PIE_CHART_SAMPLES: readonly PieChartSample[] = [
  { api: copy.pieApi, layout: 'pie', name: copy.pie },
  { api: copy.donutApi, layout: 'donut', name: copy.donut },
]

function showPieChartSample(sample: PieChartSample) {
  return (
    <SampleCase
      key={sample.layout}
      api={sample.api}
      name={sample.name}
      span="half"
    >
      <PieChart entrance="none" layout={sample.layout} slices={sampleSlices} />
    </SampleCase>
  )
}

export function PieChartPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {PIE_CHART_SAMPLES.map(showPieChartSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
