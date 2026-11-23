import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import en from '../en.json'

export function IntroductionScreen() {
  return (
    <View style={looks.page}>
      <Text style={looks.title}>{en.introductionTitle}</Text>
      <Text style={looks.paragraph}>{en.introductionBody}</Text>
      <Text style={looks.paragraph}>{en.introductionFrame}</Text>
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
