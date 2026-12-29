import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { Toggle } from 'touchmade/toggle'
import { TypingDots } from 'touchmade/typing-dots'

import copy from '@/copy/typing-dots.json'
import { giveFace } from '@/docs/example-people'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const NOA = giveFace({ name: 'Noa' })
const DAAN = giveFace({ name: 'Daan' })
const MILA = giveFace({ name: 'Mila' })
const ONE_WRITER = [NOA]
const TWO_WRITERS = [NOA, DAAN]
const THREE_WRITERS = [NOA, DAAN, MILA]

export function TypingDotsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <SampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <TypingDots people={ONE_WRITER} style={looks.hugging} />
        </SampleCase>

        <SampleCase api={copy.severalApi} name={copy.severalName} span="half">
          <TypingDots people={THREE_WRITERS} style={looks.hugging} />
        </SampleCase>

        <SampleCase api={copy.lineApi} name={copy.lineName} span="half">
          <TypingDots
            layout="line"
            people={TWO_WRITERS}
            style={looks.hugging}
          />
        </SampleCase>

        <SampleCase api={copy.ownWordsApi} name={copy.ownWordsName} span="half">
          <TypingDots
            avatars={false}
            layout="line"
            people={ONE_WRITER}
            style={looks.hugging}
            words={{ oneIsWriting: describeCourier }}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.foldNote} title={copy.foldTitle}>
        <SampleCase api={copy.foldApi} name={copy.foldName} span="full">
          <ComingAndGoing />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
    <View style={looks.chat}>
      <View style={looks.lines}>
        <Bubble align="end" entrance="none">
          <BubbleContent>{copy.foldMessage}</BubbleContent>
        </Bubble>
        <TypingDots people={writers} />
      </View>

      <View style={looks.toggles}>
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

const looks = StyleSheet.create({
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
