import { HighlightText } from 'touchmade/highlight-text'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/highlight-text.json'

import { createPlayground } from '@/docs/playground-section/playground'

const largeWords = { fontSize: 20, lineHeight: 30 }

export const highlightTextPlayground = createPlayground({
  control: HighlightText,
  apiRows: copy.api,
  otherKitParts: [TextField],
  importsByPath: {
    'touchmade/highlight-text': { HighlightText },
  },
  start: (
    <HighlightText
      numberOfLines={2}
      search={copy.sampleSearch}
      style={largeWords}
      text={copy.sampleText}
    />
  ),
  kinds: {
    numberOfLines: { type: 'number', least: 1, most: 4, step: 1 },
    search: { type: 'words' },
  },
})
