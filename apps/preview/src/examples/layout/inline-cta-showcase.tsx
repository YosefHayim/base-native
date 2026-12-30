import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { InlineCta } from 'touchmade/inline-cta'

import copy from '@/copy/inline-cta.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function InlineCtaShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.evening}>{copy.showcaseEvening}</Text>
        <Text style={styles.place}>{copy.showcasePlace}</Text>
      </View>

      <InlineCta
        actionLabel={copy.remindAction}
        description={copy.remindDescription}
        doneLabel={copy.remindDone}
        entrance="none"
        icon="bell"
        onUndo={forgetReminder}
        title={copy.remindTitle}
      />

      <Text style={styles.line}>{copy.showcaseLine}</Text>
    </ShowcaseSheet>
  )
}

// The prompt keeps the answer itself here. An app removes its reminder.
function forgetReminder() {}

const styles = StyleSheet.create({
  words: {
    gap: 4,
  },
  evening: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.3,
    lineHeight: 26,
  },
  place: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  line: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 23,
  },
})
