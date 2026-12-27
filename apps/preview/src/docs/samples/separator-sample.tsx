import { design } from 'base-native/design'
import { Separator } from 'base-native/separator'
import { StyleSheet, Text, View } from 'react-native'

export function SeparatorSample() {
  return (
    <View style={looks.plate}>
      <Text style={looks.words}>Project notes</Text>
      <Separator entrance="none" />
      <Text style={looks.words}>Updated today</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
    gap: design.dialogGap,
  },
  words: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
