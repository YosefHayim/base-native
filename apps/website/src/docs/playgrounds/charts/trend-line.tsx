import { TrendLine } from 'touchmade/trend-line'

import copy from '@/copy/trend-line.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const trendLinePlayground = createPlayground({
  control: TrendLine,
  apiRows: copy.api,
  importsByPath: { 'touchmade/trend-line': { TrendLine } },
  start: (
    <TrendLine
      amounts={copy.sampleAmounts}
      label={copy.sampleLabel}
      size="lg"
    />
  ),
})
