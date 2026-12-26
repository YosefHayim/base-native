import { MemoryShelf } from 'base-native/memory-shelf'

import copy from '@/copy/memory-shelf.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const shelfWidth = { maxWidth: 420 }

export const memoryShelfPlayground = createPlayground({
  control: MemoryShelf,
  apiRows: copy.api,
  importsByPath: {
    'base-native/memory-shelf': { MemoryShelf },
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
