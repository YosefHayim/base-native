import { HundredSquares } from 'touchmade/hundred-squares'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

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
