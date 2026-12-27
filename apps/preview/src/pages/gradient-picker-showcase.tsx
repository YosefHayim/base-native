import { design } from 'base-native/design'
import { GradientPicker } from 'base-native/gradient-picker'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/gradient-picker.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const posterCopy = { ...copy, colors: copy.showcaseColors }

export function GradientPickerShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.column}>
        <View style={looks.heading}>
          <Text style={looks.title}>{copy.showcaseTitle}</Text>
          <Text style={looks.line}>{copy.showcaseLine}</Text>
        </View>

        <GradientPicker
          copy={posterCopy}
          entrance="none"
          defaultKind="linear"
        />
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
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
  },
  column: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 280,
    gap: 24,
  },
})
