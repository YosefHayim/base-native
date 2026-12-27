import { DictationButton } from 'base-native/dictation-button'
import { Textarea } from 'base-native/textarea'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/dictation-button.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { usePlayedVoice } from './dictation-button-voice'

export function DictationButtonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.quietApi} name={copy.quietName} span="third">
          <StillButton isListening={false} level={0} />
        </SampleCase>

        <SampleCase api={copy.softApi} name={copy.softName} span="third">
          <StillButton isListening={true} level={0.35} />
        </SampleCase>

        <SampleCase api={copy.loudApi} name={copy.loudName} span="third">
          <StillButton isListening={true} level={0.9} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.fieldNote} title={copy.fieldTitle}>
        <SampleCase api={copy.searchApi} name={copy.searchName} span="full">
          <SpokenRemarks />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
    <View style={looks.remarks}>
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
        style={looks.corner}
        text={text}
      />
    </View>
  )
}

const looks = StyleSheet.create({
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
