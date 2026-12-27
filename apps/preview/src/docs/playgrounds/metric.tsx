import { Metric } from 'base-native/metric'

import copy from '@/copy/metric.json'

import { createPlayground } from '../playground-section/playground'

export const metricPlayground = createPlayground({
  control: Metric,
  apiRows: copy.api,
  importsByPath: { 'base-native/metric': { Metric } },
  start: (
    <Metric
      change={null}
      chartType="area"
      figure={copy.walkInsFigure}
      label={copy.walkInsLabel}
      line={{ label: copy.walkInsLineLabel, amounts: [41, 52, 48, 57, 64] }}
      mark={null}
      menu={null}
    />
  ),
})
