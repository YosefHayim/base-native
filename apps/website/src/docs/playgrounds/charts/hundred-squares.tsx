import { HundredSquares } from 'touchmade/hundred-squares'

import copy from '@/copy/hundred-squares.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const hundredSquaresPlayground = createPlayground({
  control: HundredSquares,
  apiRows: copy.api,
  importsByPath: { 'touchmade/hundred-squares': { HundredSquares } },
  start: (
    <HundredSquares
      defaultValue="Website"
      label={copy.sampleLabel}
      parts={copy.sampleParts}
    />
  ),
  leavesOut: ['value', 'onValueChange'],
})
