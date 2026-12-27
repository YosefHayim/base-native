import { Slider } from 'base-native/slider'
import { VoiceOrb } from 'base-native/voice-orb'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/voice-orb.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const STEADY_VOICE = 0.55

export function VoiceOrbPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.idleApi} name={copy.idleName} span="quarter">
          <VoiceOrb />
        </SampleCase>

        <SampleCase
          api={copy.listeningApi}
          name={copy.listeningName}
          span="quarter"
        >
          <VoiceOrb defaultState="listening" level={STEADY_VOICE} />
        </SampleCase>

        <SampleCase
          api={copy.thinkingApi}
          name={copy.thinkingName}
          span="quarter"
        >
          <VoiceOrb defaultState="thinking" />
        </SampleCase>

        <SampleCase
          api={copy.speakingApi}
          name={copy.speakingName}
          span="quarter"
        >
          <VoiceOrb defaultState="speaking" level={STEADY_VOICE} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.voiceNote} title={copy.voiceTitle}>
        <SampleCase api={copy.loudnessApi} name={copy.loudnessName} span="full">
          <LoudnessCase />
        </SampleCase>

        <SampleCase api={copy.sizesApi} name={copy.sizesName} span="full">
          <View style={looks.sizes}>
            <VoiceOrb
              defaultState="listening"
              level={STEADY_VOICE}
              showLabel={false}
              size="sm"
            />
            <VoiceOrb
              defaultState="listening"
              level={STEADY_VOICE}
              showLabel={false}
              size="md"
            />
            <VoiceOrb
              defaultState="listening"
              level={STEADY_VOICE}
              showLabel={false}
              size="lg"
            />
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function LoudnessCase() {
  const [thumbs, setThumbs] = useState<readonly number[]>([0.35])
  const [loudness = 0] = thumbs

  return (
    <View style={looks.loudness}>
      <VoiceOrb defaultState="listening" level={loudness} size="lg" />
      <Slider
        label={copy.loudness}
        max={1}
        min={0}
        onValueChange={setThumbs}
        step={0.05}
        value={thumbs}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  loudness: {
    width: '100%',
    maxWidth: 260,
    gap: 20,
  },
  sizes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
  },
})
