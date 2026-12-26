import { Metric, type MetricChartType } from 'base-native/metric'
import copy from '@/copy/metric.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const weekCounts = [32, 36, 28, 30, 22, 18, 14]

const ordersChange = {
  amount: copy.ordersChange,
  comparison: copy.ordersComparison,
  trend: 'positive' as const,
}

const walkInsChange = {
  amount: copy.walkInsChange,
  comparison: copy.walkInsComparison,
  trend: 'negative' as const,
}

const walkInLine = {
  amounts: weekCounts,
  label: copy.walkInsLineLabel,
}

const ordersLine = {
  amounts: [96, 118, 104, 127, 131, 148],
  label: copy.ordersLineLabel,
}

interface MetricSample {
  api: string
  chartType: MetricChartType
  change: typeof ordersChange | typeof walkInsChange
  figure: string
  id: string
  label: string
  line: typeof walkInLine | null
  name: string
}

const METRIC_SAMPLES: readonly MetricSample[] = [
  {
    api: copy.ordersApi,
    chartType: 'line',
    change: ordersChange,
    figure: copy.ordersFigure,
    id: 'orders',
    label: copy.ordersLabel,
    line: null,
    name: copy.ordersName,
  },
  {
    api: copy.walkInsApi,
    chartType: 'line',
    change: walkInsChange,
    figure: copy.walkInsFigure,
    id: 'walk-ins',
    label: copy.walkInsLabel,
    line: walkInLine,
    name: copy.walkInsName,
  },
  {
    api: copy.ordersAreaApi,
    chartType: 'area',
    change: ordersChange,
    figure: copy.ordersFigure,
    id: 'orders-area',
    label: copy.ordersLabel,
    line: ordersLine,
    name: copy.ordersAreaName,
  },
  {
    api: copy.walkInsBarsApi,
    chartType: 'bars',
    change: walkInsChange,
    figure: copy.walkInsFigure,
    id: 'walk-ins-bars',
    label: copy.walkInsLabel,
    line: walkInLine,
    name: copy.walkInsBarsName,
  },
]

function showMetricSample(sample: MetricSample) {
  return (
    <SampleCase key={sample.id} api={sample.api} name={sample.name} span="half">
      <Metric
        change={sample.change}
        chartType={sample.chartType}
        entrance="none"
        figure={sample.figure}
        label={sample.label}
        line={sample.line}
        mark={null}
        menu={null}
      />
    </SampleCase>
  )
}

export function MetricPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {METRIC_SAMPLES.map(showMetricSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
