import { Metric } from 'touchmade/metric'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/metric.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const metricPlayground = createPlayground({
  control: Metric,
  apiRows: copy.api,
  otherKitParts: [Tabs, TabsList, TabsTrigger],
  importsByPath: { 'touchmade/metric': { Metric } },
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
