import { MemoryShelf } from 'touchmade/memory-shelf'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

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
