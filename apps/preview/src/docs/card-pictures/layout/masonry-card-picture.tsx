import { StyleSheet } from 'react-native'
import { Masonry } from 'touchmade/masonry'

import copy from '@/copy/masonry.json'
import { renderBunch } from '@/examples/layout/masonry-examples'

export function MasonryCardPicture() {
  return (
    <Masonry
      columns={3}
      defaultWidth={200}
      gap={5}
      items={copy.works.slice(0, 6)}
      renderItem={renderBunch}
      style={styles.board}
    />
  )
}

const styles = StyleSheet.create({
  board: {
    width: 200,
  },
})
