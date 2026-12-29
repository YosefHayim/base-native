import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Teleprompter } from 'touchmade/teleprompter'

import copy from '@/copy/teleprompter.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function TeleprompterShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcase.title}</Text>
        <Text style={looks.line}>{copy.showcase.line}</Text>
      </View>

      <Teleprompter text={copy.speech} />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
