import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { DictationButton } from 'touchmade/dictation-button'
import { Textarea } from 'touchmade/textarea'

import copy from '@/copy/dictation-button.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { usePlayedVoice } from './dictation-button-voice'

export function DictationButtonExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.quietApi} name={copy.quietName} span="third">
          <StillButton isListening={false} level={0} />
        </ExampleCase>

        <ExampleCase api={copy.softApi} name={copy.softName} span="third">
          <StillButton isListening={true} level={0.35} />
        </ExampleCase>

        <ExampleCase api={copy.loudApi} name={copy.loudName} span="third">
          <StillButton isListening={true} level={0.9} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.fieldNote} title={copy.fieldTitle}>
        <ExampleCase api={copy.searchApi} name={copy.searchName} span="full">
          <SpokenRemarks />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

interface StillButtonProps {
  isListening: boolean
  level: number
}

function StillButton({ isListening, level }: StillButtonProps) {
  const [text, setText] = useState('')
  const [isOn, setIsOn] = useState(isListening)

  return (
    <DictationButton
      heardWords=""
      level={level}
      listening={isOn}
      onChangeText={setText}
      onListeningChange={setIsOn}
      text={text}
    />
  )
}

function SpokenRemarks() {
  const [text, setText] = useState(copy.areaText)
  const voice = usePlayedVoice(copy.areaWords)

  return (
    <View style={styles.remarks}>
      <Textarea
        onChangeText={setText}
        placeholder={copy.areaLabel}
        value={text}
      />

      <DictationButton
        heardWords={voice.heardWords}
        level={voice.level}
        listening={voice.isListening}
        onChangeText={setText}
        onListeningChange={voice.changeListening}
        style={styles.corner}
        text={text}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  remarks: {
    width: '100%',
    maxWidth: 360,
  },
  corner: {
    position: 'absolute',
    bottom: 4,
    end: 4,
  },
})
