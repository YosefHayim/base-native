import { Separator } from 'base-native/separator'
import { theme } from 'base-native/theme'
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
    gap: theme.dialogGap,
  },
  words: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})
