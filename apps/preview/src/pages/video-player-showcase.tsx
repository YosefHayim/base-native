import { design } from 'base-native/design'
import { VideoPlayer } from 'base-native/video-player'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/video-player.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function VideoPlayerShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.picture}>
        <VideoPlayer entrance="none" videoUrl={copy.sampleUrl} />
      </View>

      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseLesson}</Text>
        <Text style={looks.line}>{copy.showcaseLessonLine}</Text>
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  picture: {
    overflow: 'hidden',
    borderRadius: design.radiusMedium,
  },
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
