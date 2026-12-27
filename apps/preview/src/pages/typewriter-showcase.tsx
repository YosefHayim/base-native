import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { Typewriter } from 'base-native/typewriter'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/typewriter.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <View style={looks.question}>
        <Text style={looks.questionText}>{topic.question}</Text>
      </View>

      <View style={looks.answer}>
        <Typewriter lines={topic.answer} onEnd={finishAnswer} />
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

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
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
