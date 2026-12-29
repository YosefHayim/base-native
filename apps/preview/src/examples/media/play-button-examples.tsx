import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  PlayButton,
  type PlayButtonSize,
  type PlayMarkKind,
} from 'touchmade/play-button'

import copy from '@/copy/play-button.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface PlaySizeExample {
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

function PlaybackExample() {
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

function showPlaySize(example: PlaySizeExample) {
  return (
    <ExampleCase
      api={example.api}
      key={example.size}
      name={example.name}
      span="quarter"
    >
      <PlayButton entrance="none" size={example.size} />
    </ExampleCase>
  )
}

export function PlayButtonExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.playbackNote} title={copy.playbackTitle}>
        <ExampleCase
          api={copy.playbackApi}
          name={copy.playbackName}
          span="third"
        >
          <PlaybackExample />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {PLAY_SIZE_EXAMPLES.map(showPlaySize)}
      </ExampleGroup>
    </ExampleBoard>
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

const PLAY_SIZE_EXAMPLES: readonly PlaySizeExample[] = [
  { api: copy.smallApi, name: copy.smallName, size: 'sm' },
  { api: copy.mediumApi, name: copy.mediumName, size: 'md' },
  { api: copy.largeApi, name: copy.largeName, size: 'lg' },
  { api: copy.extraLargeApi, name: copy.extraLargeName, size: 'xl' },
]
