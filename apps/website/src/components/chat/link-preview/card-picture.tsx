import { StyleSheet } from 'react-native'
import { LinkPreview } from 'touchmade/link-preview'
import { MadeiraPicture } from '@/components/overlays/expanding-card/pictures'
import copy from './words.json'

export function LinkPreviewCardPicture() {
  return (
    <LinkPreview
      onPress={stayHere}
      picture={<MadeiraPicture place="peaks" />}
      style={styles.card}
      title={copy.peaksTitle}
      url={copy.peaksUrl}
    />
  )
}

function stayHere() {}

const styles = StyleSheet.create({
  card: {
    width: 200,
    alignSelf: 'center',
  },
})
