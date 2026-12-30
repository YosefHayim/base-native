import { StyleSheet } from 'react-native'
import { SortableGrid } from 'touchmade/sortable-grid'

import copy from '@/copy/sortable-grid.json'
import {
  CABIN_PHOTOS,
  drawCabinPhoto,
} from '@/examples/layout/sortable-grid-photos'

export function SortableGridCardPicture() {
  return (
    <SortableGrid
      defaultItems={SIX_PHOTOS}
      entrance="none"
      gap={6}
      label={copy.sampleLabel}
      renderItem={drawCabinPhoto}
      style={styles.grid}
    />
  )
}

const SIX_PHOTOS = CABIN_PHOTOS.slice(0, 6)

const styles = StyleSheet.create({
  grid: {
    width: 184,
    alignSelf: 'center',
  },
})
