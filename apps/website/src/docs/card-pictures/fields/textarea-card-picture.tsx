import { StyleSheet, View } from 'react-native'
import { Textarea } from 'touchmade/textarea'

import copy from '@/copy/textarea.json'

export function TextareaCardPicture() {
  return (
    <View style={styles.plate}>
      <Textarea entrance="none" placeholder={copy.placeholder} />
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
