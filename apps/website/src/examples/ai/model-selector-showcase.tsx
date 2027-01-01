import { useEffect, useRef, useState } from 'react'
import {
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { ChatInput } from 'touchmade/chat-input'
import { design } from 'touchmade/design'
import type { EntrancePreset } from 'touchmade/entrance'
import { type ModelChoice, ModelSelector } from 'touchmade/model-selector'

import copy from '@/copy/model-selector.json'
import { docsColors } from '@/docs/theme/docs-colors'

import { birdModels } from './model-selector-models'

interface ChatLine {
  id: string
  text: string
  // Who answered. Nobody for what the person wrote.
  modelName?: string
}

const FIRST_LINES: readonly ChatLine[] = [
  { id: 'question', text: copy.showcaseQuestion },
  { id: 'answer', text: copy.showcaseAnswer, modelName: copy.heron },
]
const FIRST_CHOICE: ModelChoice = { modelId: 'heron', thinking: 'balanced' }
const ANSWER_MILLISECONDS = 1800

export function ModelSelectorShowcase() {
  const [lines, setLines] = useState(FIRST_LINES)
  const [choice, setChoice] = useState(FIRST_CHOICE)
  const [isAnswering, setIsAnswering] = useState(false)
  const threadRef = useRef<ScrollViewInstance>(null)

  const chosenModel = birdModels.find(function isChosen(model) {
    return model.id == choice.modelId
  })
  const modelName = chosenModel?.name ?? ''

  useEffect(
    function answerLastQuestion() {
      if (isAnswering == false) {
        return
      }

      const answer = setTimeout(function showAnswer() {
        const id = `answer-${lines.length}`

        setLines([...lines, { id, text: copy.showcaseNextAnswer, modelName }])
        setIsAnswering(false)
      }, ANSWER_MILLISECONDS)

      return function stopAnswer() {
        clearTimeout(answer)
      }
    },
    [isAnswering, lines, modelName],
  )

  function askQuestion(text: string) {
    setLines([...lines, { id: `question-${lines.length}`, text }])
    setIsAnswering(true)
  }

  function scrollToLatest() {
    threadRef.current?.scrollToEnd({ animated: false })
  }

  return (
    <View style={styles.screen}>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.quiet}>{copy.showcaseNote}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.lines}
        ref={threadRef}
        style={styles.thread}
        onContentSizeChange={scrollToLatest}
        onLayout={scrollToLatest}
      >
        {lines.map(showLine)}
        {isAnswering && (
          <Text style={styles.quiet}>
            {copy.showcaseWriting.replace('{model}', modelName)}
          </Text>
        )}
      </ScrollView>

      <ChatInput
        actions={
          <ModelSelector
            compact
            disabled={isAnswering}
            entrance="none"
            models={birdModels}
            value={choice}
            onValueChange={setChoice}
          />
        }
        busy={isAnswering}
        defaultValue={copy.showcaseDraft}
        entrance="none"
        placeholder={copy.showcasePlaceholder}
        style={styles.input}
        onSend={askQuestion}
        onStop={function stopAnswering() {
          setIsAnswering(false)
        }}
      />
    </View>
  )
}

function showLine({ id, text, modelName }: ChatLine) {
  if (modelName == null) {
    let arrival: EntrancePreset = 'fade'

    // The first question is there from the start, only new ones come in.
    if (id == FIRST_LINES[0]?.id) {
      arrival = 'none'
    }

    return (
      <Bubble align="end" entrance={arrival} key={id}>
        <BubbleContent>{text}</BubbleContent>
      </Bubble>
    )
  }

  return (
    <View key={id} style={styles.answer}>
      <Text style={styles.words}>{text}</Text>
      <Text style={styles.quiet}>{modelName}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  // A fixed height, so the field grows upward and the page stays still.
  screen: {
    width: '100%',
    maxWidth: 400,
    height: 520,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  heading: {
    gap: 2,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
  },
  title: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  thread: {
    flex: 1,
  },
  lines: {
    flexGrow: 1,
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  answer: {
    gap: 6,
  },
  words: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 23,
  },
  input: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
})
