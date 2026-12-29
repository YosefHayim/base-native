import { StyleSheet } from 'react-native'
import { DownloadList } from 'touchmade/download-list'

import { guide, map } from '@/examples/feedback/download-list-example'

const CARD_PICTURE_DOWNLOADS = [map, guide]

export function DownloadListCardPicture() {
  return (
    <DownloadList
      downloads={CARD_PICTURE_DOWNLOADS}
      entrance="none"
      style={looks.card}
      onPause={doNothing}
    />
  )
}

// The whole card of the list leads to the page of the component.
function doNothing() {}

const looks = StyleSheet.create({
  card: {
    width: 270,
    alignSelf: 'center',
  },
})
