import { ItemDescription } from 'base-native/item'
import { SourcePeek } from 'base-native/source-peek'

import copy from '@/copy/source-peek.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const sourcePeekPlayground = createPlayground({
  control: SourcePeek,
  apiRows: copy.api,
  importsByPath: {
    'base-native/item': { ItemDescription },
    'base-native/source-peek': { SourcePeek },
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
