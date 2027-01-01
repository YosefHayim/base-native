import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { type Memory, MemoryShelf } from 'touchmade/memory-shelf'

import copy from '@/copy/memory-shelf.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const rememberedAtStart: Memory[] = copy.showcaseMemories
const newMemory: Memory = { ...copy.showcaseNewMemory, state: 'new' }

export function MemoryShelfShowcase() {
  const [memories, setMemories] = useState(rememberedAtStart)
  const [isAllPaused, setIsAllPaused] = useState(false)

  const isNewTold = memories.some(function isTold(memory) {
    return memory.id == newMemory.id
  })

  function rememberNewMemory() {
    setMemories([...memories, newMemory])
  }

  const usedMemories = memories.filter(function isUsed(memory) {
    return memory.topic == 'Food' && memory.state != 'paused'
  })
  const usedTexts = usedMemories.map(function readText(memory) {
    return memory.text
  })
  let answer = usedTexts.join(' · ')

  if (isAllPaused || answer == '') {
    answer = copy.showcaseAnswerEmpty
  }

  return (
    <ShowcaseSheet>
      <MemoryShelf
        allPaused={isAllPaused}
        onAllPausedChange={setIsAllPaused}
        onValueChange={setMemories}
        title={copy.showcaseTitle}
        value={memories}
      />

      {isNewTold == false && (
        <Button
          entrance="none"
          label={copy.showcaseTell}
          onPress={rememberNewMemory}
          variant="outline"
        />
      )}

      <View accessibilityLiveRegion="polite" style={styles.answer}>
        <Text style={styles.answerTitle}>{copy.showcaseAnswerTitle}</Text>
        <Text style={styles.answerWords}>{answer}</Text>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  answer: {
    gap: 2,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  answerTitle: {
    color: design.mutedForeground,
    fontSize: 12,
  },
  answerWords: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
})
