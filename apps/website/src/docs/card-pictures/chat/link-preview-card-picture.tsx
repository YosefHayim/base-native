import { StyleSheet } from 'react-native'
import { LinkPreview } from 'touchmade/link-preview'

import copy from '@/copy/link-preview.json'
import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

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
