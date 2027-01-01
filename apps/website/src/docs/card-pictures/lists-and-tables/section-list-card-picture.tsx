import { StyleSheet } from 'react-native'
import { design } from 'touchmade/design'
import { SectionList } from 'touchmade/section-list'

import copy from '@/copy/section-list.json'

const LETTERS = Array.from('ABCDEFGH')

export function SectionListCardPicture() {
  return (
    <SectionList
      entrance="none"
      indexLetters={LETTERS}
      rowHeight={36}
      sections={[
        { id: 'a', title: 'A', rows: listNames(0, 2) },
        { id: 'b', title: 'B', rows: listNames(3, 4) },
      ]}
      style={styles.list}
    />
  )
}

function listNames(first: number, end: number) {
  return copy.singers.slice(first, end).map(function keepName(singer) {
    return { id: singer.id, title: singer.title }
  })
}

const styles = StyleSheet.create({
  list: {
    width: 200,
    height: 170,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusLarge,
  },
})
