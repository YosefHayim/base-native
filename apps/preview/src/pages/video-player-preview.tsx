import { VideoPlayer } from 'base-native/video-player'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/video-player.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface PlayerSample {
  name: string
  api: string
  size: 'sm' | 'md' | 'lg'
}

const PLAYER_SAMPLES: readonly PlayerSample[] = [
  { name: copy.small, api: copy.smallApi, size: 'sm' },
  { name: copy.medium, api: copy.mediumApi, size: 'md' },
  { name: copy.large, api: copy.largeApi, size: 'lg' },
]

function showPlayerSample(sample: PlayerSample) {
  return (
    <SampleCase
      key={sample.size}
      api={sample.api}
      name={sample.name}
      span="half"
    >
      <View style={looks.player}>
        <VideoPlayer
          entrance="none"
          showThumbnailOverlay
          size={sample.size}
          thumbnailUrl={copy.thumbnailUrl}
          videoUrl={copy.sampleUrl}
        />
      </View>
    </SampleCase>
  )
}

export function VideoPlayerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {PLAYER_SAMPLES.map(showPlayerSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  player: {
    alignSelf: 'stretch',
    width: '100%',
  },
})
