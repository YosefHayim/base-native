import { StyleSheet } from 'react-native'
import { DropToAdd, type NewItemPlace } from 'touchmade/drop-to-add'

import copy from '@/copy/drop-to-add.json'

export function DropToAddCardPicture() {
  return (
    <DropToAdd
      createItem={createRow}
      defaultItems={copy.sample.items}
      hint=""
      label={copy.sample.label}
      style={looks.list}
    />
  )
}

function createRow({ items }: NewItemPlace<object>) {
  return { id: `new-${items.length}`, label: copy.newRow }
}

const looks = StyleSheet.create({
  list: {
    width: 208,
    alignSelf: 'center',
  },
})
