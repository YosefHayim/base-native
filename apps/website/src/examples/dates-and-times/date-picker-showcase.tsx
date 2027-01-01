import { StyleSheet, Text, View } from 'react-native'
import { DatePicker } from 'touchmade/date-picker'
import { design } from 'touchmade/design'

import copy from '@/copy/date-picker.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function DatePickerShowcase() {
  return (
    <ShowcaseSheet>
      <View>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <DatePicker
        entrance="none"
        words={{ placeholder: copy.showcasePlaceholder }}
        mode="date-time"
      />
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
