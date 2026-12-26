import { StoryViewer } from 'base-native/story-viewer'
import { StyleSheet, View } from 'react-native'

import { TableScene } from '@/pages/story-viewer-scenes'
import { studioStories } from '@/pages/story-viewer-stories'

import { FittedSample } from './sample-frame'

export function StoryViewerSample() {
  return (
    <FittedSample sampleHeight={440} sampleWidth={248}>
      <View style={looks.viewer}>
        <StoryViewer open stage="frame" stories={stillStories} />
      </View>
    </FittedSample>
  )
}

// So long that the lines stand still in the gallery.
const stillStories = studioStories.map(function keepStill(story) {
  return {
    ...story,
    slides: [
      {
        id: story.id,
        label: story.name,
        content: <TableScene />,
        seconds: 1_000_000,
      },
      ...story.slides,
    ],
  }
})

const looks = StyleSheet.create({
  viewer: {
    width: 248,
  },
})
