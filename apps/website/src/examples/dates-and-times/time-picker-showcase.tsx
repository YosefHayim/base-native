import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { TimePicker } from 'touchmade/time-picker'

import copy from '@/copy/time-picker.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function TimePickerShowcase() {
  return (
    <ShowcaseSheet>
      <View>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <TimePicker
        defaultValue="09:30"
        entrance="none"
        label={copy.pickupLabel}
        maxTime="13:30"
        minTime="07:00"
        placeholder={copy.pickupPlaceholder}
      />

      <Text style={styles.line}>{copy.pickupReady}</Text>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
