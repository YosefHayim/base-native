import { StyleSheet, View } from 'react-native'
import { StoryViewer } from 'touchmade/story-viewer'

import { TableScene } from '@/pages/story-viewer-scenes'
import { studioStories } from '@/pages/story-viewer-stories'

import { FittedCardPicture } from './card-picture-frame'

export function StoryViewerCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={440} cardPictureWidth={248}>
      <View style={looks.viewer}>
        <StoryViewer open stage="frame" stories={stillStories} />
      </View>
    </FittedCardPicture>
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
