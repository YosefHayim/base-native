import { BarsWithLine } from 'touchmade/bars-with-line'

import copy from '@/copy/bars-with-line.json'

import { createPlayground } from '@/docs/playground-section/playground'

const chartWidth = { width: 280 }

export const barsWithLinePlayground = createPlayground({
  control: BarsWithLine,
  apiRows: copy.api,
  importsByPath: { 'touchmade/bars-with-line': { BarsWithLine } },
  start: (
    <BarsWithLine
      bars={copy.sampleBars}
      label={copy.sampleLabel}
      line={copy.sampleLine}
      style={chartWidth}
    />
  ),
})
