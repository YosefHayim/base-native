import { StyleSheet } from 'react-native'
import { Shredder } from 'touchmade/shredder'

import copy from '@/copy/shredder.json'
import { Note } from '@/pages/shredder-paper'

export function ShredderSample() {
  return (
    <Shredder label={copy.sample.title} style={looks.shredder}>
      <Note text={copy.sample.text} title={copy.sample.title} />
    </Shredder>
  )
}

const looks = StyleSheet.create({
  shredder: {
    width: 190,
    alignSelf: 'center',
  },
})
