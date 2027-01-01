import { StyleSheet } from 'react-native'
import { Shredder } from 'touchmade/shredder'
import { Note } from './paper'
import copy from './words.json'

export function ShredderCardPicture() {
  return (
    <Shredder label={copy.sample.title} style={styles.shredder}>
      <Note text={copy.sample.text} title={copy.sample.title} />
    </Shredder>
  )
}

const styles = StyleSheet.create({
  shredder: {
    width: 190,
    alignSelf: 'center',
  },
})
