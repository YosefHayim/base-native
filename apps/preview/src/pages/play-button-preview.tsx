import { PlayButton, type PlayMarkKind } from 'base-native/play-button'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/play-button.json'

const playButtonSizes = ['s', 'm', 'l', 'xl'] as const

function StillPlayButton({ size }: { size: (typeof playButtonSizes)[number] }) {
  return <PlayButton size={size} />
}

function showStillPlayButton(size: (typeof playButtonSizes)[number]) {
  return <StillPlayButton key={size} size={size} />
}

function readPlayCaption(isPlaying: boolean): string {
  if (isPlaying) {
    return copy.playing
  }

  return copy.paused
}

function readPlayMark(isPlaying: boolean): PlayMarkKind {
  if (isPlaying) {
    return 'pause'
  }

  return 'play'
}

export function PlayButtonPreview() {
  const [isPlaying, setIsPlaying] = useState(false)

  function handlePlayPress() {
    const isPaused = isPlaying == false

    setIsPlaying(isPaused)
  }

  const caption = readPlayCaption(isPlaying)

  return (
    <View style={looks.stack}>
      <View style={looks.row}>
        <PlayButton mark={readPlayMark(isPlaying)} onPress={handlePlayPress} />
        <Text style={looks.caption}>{caption}</Text>
      </View>
      <View style={looks.row}>{playButtonSizes.map(showStillPlayButton)}</View>
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    gap: theme.dialogGap,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.dialogGap,
  },
  caption: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})
