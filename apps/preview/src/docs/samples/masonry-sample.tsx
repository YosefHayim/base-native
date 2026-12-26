import { Masonry } from 'base-native/masonry'
import { StyleSheet } from 'react-native'

import copy from '@/copy/masonry.json'
import { renderBunch } from '@/pages/masonry-preview'

export function MasonrySample() {
  return (
    <Masonry
      columns={3}
      defaultWidth={200}
      gap={5}
      items={copy.works.slice(0, 6)}
      renderItem={renderBunch}
      style={looks.board}
    />
  )
}

const looks = StyleSheet.create({
  board: {
    width: 200,
  },
})
