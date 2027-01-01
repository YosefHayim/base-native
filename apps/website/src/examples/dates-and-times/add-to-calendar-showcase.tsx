import { StyleSheet, Text, View } from 'react-native'
import { AddToCalendar } from 'touchmade/add-to-calendar'
import { design } from 'touchmade/design'

import copy from '@/copy/add-to-calendar.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import { dinner } from './add-to-calendar-example'

export function AddToCalendarShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.titles}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <AddToCalendar entrance="none" event={dinner} />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  titles: {
    gap: 2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
