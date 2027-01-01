import { StyleSheet, View } from 'react-native'
import { StoryViewer } from 'touchmade/story-viewer'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { TableScene } from '@/examples/media/story-viewer-scenes'
import { studioStories } from '@/examples/media/story-viewer-stories'

export function StoryViewerCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={440} cardPictureWidth={248}>
      <View style={styles.viewer}>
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

const styles = StyleSheet.create({
  viewer: {
    width: 248,
  },
})
