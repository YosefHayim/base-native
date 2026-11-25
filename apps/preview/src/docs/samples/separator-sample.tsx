import { Separator } from 'base-native/separator'
import { StyleSheet, View } from 'react-native'

export function SeparatorSample() {
  return (
    <View style={looks.plate}>
      <Separator entrance="none" />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
