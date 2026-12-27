import { design } from 'base-native/design'
import {
  PlayButton,
  type PlayButtonSize,
  type PlayMarkKind,
} from 'base-native/play-button'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/play-button.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface PlaySizeSample {
  api: string
  name: string
  size: PlayButtonSize
}

function readPlayCaption(isPlaying: boolean): string {
  const isPaused = isPlaying == false

  if (isPaused) {
    return copy.paused
  }

  return copy.playing
}

function readPlayMark(isPlaying: boolean): PlayMarkKind {
  const isPaused = isPlaying == false

  if (isPaused) {
    return 'play'
  }

  return 'pause'
}

function PlaybackSample() {
  const [isPlaying, setIsPlaying] = useState(false)

  function handlePlayPress() {
    const isPaused = isPlaying == false

    setIsPlaying(isPaused)
  }

  const caption = readPlayCaption(isPlaying)
  const mark = readPlayMark(isPlaying)

  return (
    <View style={looks.row}>
      <PlayButton entrance="none" mark={mark} onPress={handlePlayPress} />
      <Text style={looks.caption}>{caption}</Text>
    </View>
  )
}

function showPlaySize(sample: PlaySizeSample) {
  return (
    <SampleCase
      api={sample.api}
      key={sample.size}
      name={sample.name}
      span="quarter"
    >
      <PlayButton entrance="none" size={sample.size} />
    </SampleCase>
  )
}

export function PlayButtonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.playbackNote} title={copy.playbackTitle}>
        <SampleCase
          api={copy.playbackApi}
          name={copy.playbackName}
          span="third"
        >
          <PlaybackSample />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {PLAY_SIZE_SAMPLES.map(showPlaySize)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.dialogGap,
  },
  caption: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})

const PLAY_SIZE_SAMPLES: readonly PlaySizeSample[] = [
  { api: copy.smallApi, name: copy.smallName, size: 'sm' },
  { api: copy.mediumApi, name: copy.mediumName, size: 'md' },
  { api: copy.largeApi, name: copy.largeName, size: 'lg' },
  { api: copy.extraLargeApi, name: copy.extraLargeName, size: 'xl' },
]
