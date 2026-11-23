import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import en from '../en.json'

export function ComponentsScreen() {
  return (
    <View style={looks.page}>
      <Text style={looks.title}>{en.componentsTitle}</Text>
      <Text style={looks.paragraph}>{en.componentsBody}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    gap: 16,
    maxWidth: 720,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  paragraph: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
})
