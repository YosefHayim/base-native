import { type Memory, MemoryShelf } from 'base-native/memory-shelf'

import copy from '@/copy/memory-shelf.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const startMemories: Memory[] = copy.playgroundMemories

const mixedMemories = copy.newMemories.map(function readMemory(memory): Memory {
  if (memory.state == 'new') {
    return { ...memory, state: 'new' }
  }

  return { ...memory, state: 'paused' }
})

export function MemoryShelfPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.startNote} title={copy.startTitle}>
        <SampleCase api={copy.newApi} name={copy.newName} span="half">
          <MemoryShelf defaultValue={mixedMemories} />
        </SampleCase>

        <SampleCase api={copy.allApi} name={copy.allName} span="half">
          <MemoryShelf defaultAllPaused defaultValue={startMemories} />
        </SampleCase>

        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <MemoryShelf />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
