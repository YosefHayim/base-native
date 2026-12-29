import {
  PieChart,
  type PieChartLayout,
  type PieSlice,
} from 'touchmade/pie-chart'
import copy from '@/copy/pie-chart.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const designHours = 42
const researchHours = 28
const buildHours = 18
const launchHours = 12

const sampleSlices: readonly PieSlice[] = [
  { amount: designHours, name: copy.designName },
  { amount: researchHours, name: copy.researchName },
  { amount: buildHours, name: copy.buildName },
  { amount: launchHours, name: copy.launchName },
]

interface PieChartExample {
  api: string
  layout: PieChartLayout
  name: string
}

const PIE_CHART_EXAMPLES: readonly PieChartExample[] = [
  { api: copy.pieApi, layout: 'pie', name: copy.pie },
  { api: copy.donutApi, layout: 'donut', name: copy.donut },
]

function showPieChartExample(example: PieChartExample) {
  return (
    <ExampleCase
      key={example.layout}
      api={example.api}
      name={example.name}
      span="half"
    >
      <PieChart entrance="none" layout={example.layout} slices={sampleSlices} />
    </ExampleCase>
  )
}

export function PieChartExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {PIE_CHART_EXAMPLES.map(showPieChartExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}
