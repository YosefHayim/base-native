import { Textarea } from 'base-native/textarea'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/textarea.json'

export function TextareaSample() {
  return (
    <View style={looks.plate}>
      <Textarea entrance="none" placeholder={copy.placeholder} />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
