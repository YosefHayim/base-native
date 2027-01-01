import { TrendLine } from 'touchmade/trend-line'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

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
