import { theme } from 'base-native/theme'
import { VideoPlayer } from 'base-native/video-player'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/video-player.json'

const playerSamples = [
  { caption: copy.small, size: 'sm' },
  { caption: copy.medium, size: 'md' },
  { caption: copy.large, size: 'lg' },
] as const

function PlayerSample({
  caption,
  size,
}: {
  caption: string
  size: (typeof playerSamples)[number]['size']
}) {
  return (
    <View style={looks.cell}>
      <Text style={looks.caption}>{caption}</Text>
      <VideoPlayer
        showThumbnailOverlay
        size={size}
        thumbnailUrl={copy.thumbnailUrl}
        videoUrl={copy.sampleUrl}
      />
    </View>
  )
}

function showPlayerSample(sample: (typeof playerSamples)[number]) {
  return (
    <PlayerSample
      key={sample.size}
      caption={sample.caption}
      size={sample.size}
    />
  )
}

export function VideoPlayerPreview() {
  return <View style={looks.stack}>{playerSamples.map(showPlayerSample)}</View>
}

const looks = StyleSheet.create({
  stack: {
    gap: theme.dialogGap,
  },
  cell: {
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
