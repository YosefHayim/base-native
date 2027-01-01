import { StyleSheet, View } from 'react-native'
import { type Memory, MemoryShelf } from 'touchmade/memory-shelf'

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

export function MemoryShelfCardPicture() {
  return (
    <View inert pointerEvents="none" style={styles.sample}>
      <MemoryShelf defaultValue={sampleMemories} words={{ pauseAll: '' }} />
    </View>
  )
}

const styles = StyleSheet.create({
  sample: {
    width: 260,
    alignSelf: 'center',
  },
})
