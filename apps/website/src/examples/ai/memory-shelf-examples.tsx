import { type Memory, MemoryShelf } from 'touchmade/memory-shelf'

import copy from '@/copy/memory-shelf.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const startMemories: Memory[] = copy.playgroundMemories

const mixedMemories = copy.newMemories.map(function readMemory(memory): Memory {
  if (memory.state == 'new') {
    return { ...memory, state: 'new' }
  }

  return { ...memory, state: 'paused' }
})

export function MemoryShelfExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.startNote} title={copy.startTitle}>
        <ExampleCase api={copy.newApi} name={copy.newName} span="half">
          <MemoryShelf defaultValue={mixedMemories} />
        </ExampleCase>

        <ExampleCase api={copy.allApi} name={copy.allName} span="half">
          <MemoryShelf defaultAllPaused defaultValue={startMemories} />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <MemoryShelf />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
