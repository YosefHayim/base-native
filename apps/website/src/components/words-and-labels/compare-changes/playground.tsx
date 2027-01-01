import { CompareChanges } from 'touchmade/compare-changes'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const compareChangesPlayground = createPlayground({
  control: CompareChanges,
  apiRows: copy.api,
  importsByPath: { 'touchmade/compare-changes': { CompareChanges } },
  kinds: {
    linesAround: { type: 'number', least: 0, most: 5, step: 1 },
  },
  start: (
    <CompareChanges
      after={copy.agreementAfter}
      before={copy.agreementBefore}
      label={copy.showcaseLabel}
      layout="auto"
      linesAround={2}
    />
  ),
  isWide: true,
})
