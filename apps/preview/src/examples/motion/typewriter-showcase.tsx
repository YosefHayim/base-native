import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Typewriter } from 'touchmade/typewriter'

import copy from '@/copy/typewriter.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function TypewriterShowcase() {
  const [topicIndex, setTopicIndex] = useState(0)
  const [isAnswered, setIsAnswered] = useState(false)

  const topics = copy.showcaseTopics
  const nextIndex = (topicIndex + 1) % topics.length
  const topic = topics[topicIndex]
  const nextTopic = topics[nextIndex]

  if (topic == null || nextTopic == null) {
    return null
  }

  function finishAnswer() {
    setIsAnswered(true)
  }

  function askNext() {
    setIsAnswered(false)
    setTopicIndex(nextIndex)
  }

  return (
    <ShowcaseSheet>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      <View style={styles.question}>
        <Text style={styles.questionText}>{topic.question}</Text>
      </View>

      <View style={styles.answer}>
        <Typewriter lines={topic.answer} onFinish={finishAnswer} />
      </View>

      <Button
        entrance="none"
        disabled={isAnswered == false}
        label={nextTopic.question}
        onPress={askNext}
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  question: {
    maxWidth: '86%',
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: design.primary,
  },
  questionText: {
    color: design.primaryForeground,
    fontSize: 15,
    lineHeight: 21,
  },
  answer: {
    minHeight: 160,
  },
})
