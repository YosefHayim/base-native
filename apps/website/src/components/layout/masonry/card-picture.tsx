import { StyleSheet } from 'react-native'
import { Masonry } from 'touchmade/masonry'
import { renderBunch } from './examples'
import copy from './words.json'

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
