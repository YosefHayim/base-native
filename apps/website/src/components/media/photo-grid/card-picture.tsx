import { StyleSheet } from 'react-native'
import { PhotoGrid } from 'touchmade/photo-grid'
import { drawAlbumPhoto, HOLIDAY_ALBUM } from './album'
import copy from './words.json'

export function PhotoGridCardPicture() {
  return (
    <PhotoGrid
      defaultColumns={3}
      defaultSelecting
      defaultValue={CHOSEN_IDS}
      entrance="none"
      height={176}
      label={copy.sampleLabel}
      photos={FIRST_PHOTOS}
      renderPhoto={drawAlbumPhoto}
      style={styles.grid}
      tools={false}
    />
  )
}

const CHOSEN_IDS = ['0-1', '0-2', '0-3']
const FIRST_PHOTOS = HOLIDAY_ALBUM.slice(0, 6)

const styles = StyleSheet.create({
  grid: {
    width: 200,
    alignSelf: 'center',
  },
})
