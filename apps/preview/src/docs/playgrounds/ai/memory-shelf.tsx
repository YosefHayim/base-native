import { MemoryShelf } from 'touchmade/memory-shelf'

import copy from '@/copy/memory-shelf.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const shelfWidth = { maxWidth: 420 }

export const memoryShelfPlayground = createPlayground({
  control: MemoryShelf,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/memory-shelf': { MemoryShelf },
  },
  dataTypes: { value: 'Memory[]' },
  start: (
    <MemoryShelf
      allPaused={false}
      style={shelfWidth}
      title={copy.showcaseTitle}
      value={copy.playgroundMemories}
      onAllPausedChange={changesSetting('allPaused')}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue', 'defaultAllPaused'],
})
