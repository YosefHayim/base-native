import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { Toggle } from 'touchmade/toggle'
import { TypingDots } from 'touchmade/typing-dots'

import copy from '@/copy/typing-dots.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { giveFace } from '@/docs/example-apps/example-people'

const NOA = giveFace({ name: 'Noa' })
const DAAN = giveFace({ name: 'Daan' })
const MILA = giveFace({ name: 'Mila' })
const ONE_WRITER = [NOA]
const TWO_WRITERS = [NOA, DAAN]
const THREE_WRITERS = [NOA, DAAN, MILA]

export function TypingDotsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <ExampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <TypingDots people={ONE_WRITER} style={styles.hugging} />
        </ExampleCase>

        <ExampleCase api={copy.severalApi} name={copy.severalName} span="half">
          <TypingDots people={THREE_WRITERS} style={styles.hugging} />
        </ExampleCase>

        <ExampleCase api={copy.lineApi} name={copy.lineName} span="half">
          <TypingDots
            layout="line"
            people={TWO_WRITERS}
            style={styles.hugging}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.ownWordsApi}
          name={copy.ownWordsName}
          span="half"
        >
          <TypingDots
            avatars={false}
            layout="line"
            people={ONE_WRITER}
            style={styles.hugging}
            words={{ oneIsWriting: describeCourier }}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.foldNote} title={copy.foldTitle}>
        <ExampleCase api={copy.foldApi} name={copy.foldName} span="full">
          <ComingAndGoing />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function ComingAndGoing() {
  const [isNoaWriting, setIsNoaWriting] = useState(true)
  const [isDaanWriting, setIsDaanWriting] = useState(false)
  const writers = []

  if (isNoaWriting) {
    writers.push(NOA)
  }

  if (isDaanWriting) {
    writers.push(DAAN)
  }

  return (
    <View style={styles.chat}>
      <View style={styles.lines}>
        <Bubble align="end" entrance="none">
          <BubbleContent>{copy.foldMessage}</BubbleContent>
        </Bubble>
        <TypingDots people={writers} />
      </View>

      <View style={styles.toggles}>
        <Toggle
          entrance="none"
          onPressedChange={setIsNoaWriting}
          pressed={isNoaWriting}
          variant="outline"
        >
          {copy.foldNoa}
        </Toggle>
        <Toggle
          entrance="none"
          onPressedChange={setIsDaanWriting}
          pressed={isDaanWriting}
          variant="outline"
        >
          {copy.foldDaan}
        </Toggle>
      </View>
    </View>
  )
}

function describeCourier() {
  return copy.courierWords
}

const styles = StyleSheet.create({
  hugging: {
    alignSelf: 'center',
  },
  chat: {
    width: '100%',
    maxWidth: 320,
    gap: 20,
  },
  lines: {
    minHeight: 96,
    justifyContent: 'flex-end',
    gap: 10,
  },
  toggles: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
})
