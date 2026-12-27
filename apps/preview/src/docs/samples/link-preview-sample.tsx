import { LinkPreview } from 'base-native/link-preview'
import { StyleSheet } from 'react-native'

import copy from '@/copy/link-preview.json'
import { MadeiraPicture } from '@/pages/expanding-card-pictures'

export function LinkPreviewSample() {
  return (
    <LinkPreview
      onPress={stayHere}
      picture={<MadeiraPicture place="peaks" />}
      style={looks.card}
      title={copy.peaksTitle}
      url={copy.peaksUrl}
    />
  )
}

function stayHere() {}

const looks = StyleSheet.create({
  card: {
    width: 200,
    alignSelf: 'center',
  },
})
