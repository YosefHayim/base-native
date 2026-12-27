import { TrendLine } from 'base-native/trend-line'

import copy from '@/copy/trend-line.json'

import { createPlayground } from '../playground-section/playground'

export const trendLinePlayground = createPlayground({
  control: TrendLine,
  apiRows: copy.api,
  importsByPath: { 'base-native/trend-line': { TrendLine } },
  start: (
    <TrendLine
      amounts={copy.sampleAmounts}
      label={copy.sampleLabel}
      size="lg"
    />
  ),
})
