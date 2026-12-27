import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Separator } from 'touchmade/separator'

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
