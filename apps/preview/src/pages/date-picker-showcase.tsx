import { StyleSheet, Text, View } from 'react-native'
import { DatePicker } from 'touchmade/date-picker'
import { design } from 'touchmade/design'

import copy from '@/copy/date-picker.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function DatePickerShowcase() {
  return (
    <ShowcaseSheet>
      <View>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <DatePicker
        entrance="none"
        labels={{ ...copy.labels, placeholder: copy.showcasePlaceholder }}
        mode="date-time"
      />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
