import { ItemDescription } from 'touchmade/item'
import { SourcePeek } from 'touchmade/source-peek'

import copy from '@/copy/source-peek.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const sourcePeekPlayground = createPlayground({
  control: SourcePeek,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/item': { ItemDescription },
    'touchmade/source-peek': { SourcePeek },
  },
  start: (
    <ItemDescription>
      {copy.oneSentence}
      <SourcePeek
        label="1–2"
        open={false}
        sources={copy.sources.slice(0, 2)}
        onOpenChange={changesSetting('open')}
      />
    </ItemDescription>
  ),
  leavesOut: ['defaultOpen'],
})
