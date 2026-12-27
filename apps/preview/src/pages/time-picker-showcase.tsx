import { design } from 'base-native/design'
import { TimePicker } from 'base-native/time-picker'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/time-picker.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function TimePickerShowcase() {
  return (
    <ShowcaseSheet>
      <View>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <TimePicker
        defaultValue="09:30"
        entrance="none"
        label={copy.pickupLabel}
        maxTime="13:30"
        minTime="07:00"
        placeholder={copy.pickupPlaceholder}
      />

      <Text style={looks.line}>{copy.pickupReady}</Text>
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
