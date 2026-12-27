import { Slider } from 'base-native/slider'
import type { VoiceOrb } from 'base-native/voice-orb'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

interface BoardCopy {
  statesTitle: string
  statesNote: string
  idleName: string
  idleApi: string
  listeningName: string
  listeningApi: string
  thinkingName: string
  thinkingApi: string
  speakingName: string
  speakingApi: string
  voiceTitle: string
  voiceNote: string
  loudnessName: string
  loudnessApi: string
  sizesName: string
  sizesApi: string
}

interface VoiceDrawingBoardProps {
  copy: BoardCopy
  // The orb, or any drawing with the same props.
  Drawing: typeof VoiceOrb
}

const STEADY_VOICE = 0.55

export function VoiceDrawingBoard({ copy, Drawing }: VoiceDrawingBoardProps) {
  // Opened by its own address, the page has no colors yet.
  useEffect(function installBoardDesign() {
    installThemeColors()
  }, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.idleApi} name={copy.idleName} span="quarter">
          <Drawing />
        </SampleCase>

        <SampleCase
          api={copy.listeningApi}
          name={copy.listeningName}
          span="quarter"
        >
          <Drawing defaultState="listening" level={STEADY_VOICE} />
        </SampleCase>

        <SampleCase
          api={copy.thinkingApi}
          name={copy.thinkingName}
          span="quarter"
        >
          <Drawing defaultState="thinking" />
        </SampleCase>

        <SampleCase
          api={copy.speakingApi}
          name={copy.speakingName}
          span="quarter"
        >
          <Drawing defaultState="speaking" level={STEADY_VOICE} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.voiceNote} title={copy.voiceTitle}>
        <SampleCase api={copy.loudnessApi} name={copy.loudnessName} span="full">
          <LoudnessCase Drawing={Drawing} label={copy.loudnessName} />
        </SampleCase>

        <SampleCase api={copy.sizesApi} name={copy.sizesName} span="full">
          <View style={looks.sizes}>
            <Drawing
              defaultState="listening"
              level={STEADY_VOICE}
              showLabel={false}
              size="sm"
            />
            <Drawing
              defaultState="listening"
              level={STEADY_VOICE}
              showLabel={false}
              size="md"
            />
            <Drawing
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

interface LoudnessCaseProps extends Pick<VoiceDrawingBoardProps, 'Drawing'> {
  label: string
}

function LoudnessCase({ Drawing, label }: LoudnessCaseProps) {
  const [thumbs, setThumbs] = useState<readonly number[]>([0.35])
  const [loudness = 0] = thumbs

  return (
    <View style={looks.loudness}>
      <Drawing defaultState="listening" level={loudness} size="lg" />
      <Slider
        label={label}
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
