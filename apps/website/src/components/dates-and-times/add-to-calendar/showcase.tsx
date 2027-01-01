import { StyleSheet, Text, View } from 'react-native'
import { AddToCalendar } from 'touchmade/add-to-calendar'
import { design } from 'touchmade/design'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import { dinner } from './example'
import copy from './words.json'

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
