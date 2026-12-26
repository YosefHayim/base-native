import { type Memory, MemoryShelf } from 'base-native/memory-shelf'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/memory-shelf.json'

const firstTwoMemories = copy.showcaseMemories.slice(0, 2)

const sampleMemories = firstTwoMemories.map(
  function pauseSecond(memory, place): Memory {
    if (place == 1) {
      return { ...memory, state: 'paused' }
    }

    return memory
  },
)

export function MemoryShelfSample() {
  return (
    <View inert pointerEvents="none" style={looks.sample}>
      <MemoryShelf defaultValue={sampleMemories} pauseAllLabel="" />
    </View>
  )
}

const looks = StyleSheet.create({
  sample: {
    width: 260,
    alignSelf: 'center',
  },
})
