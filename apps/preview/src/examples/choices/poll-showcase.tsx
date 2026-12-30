import { StyleSheet, Text, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { design } from 'touchmade/design'
import { Poll } from 'touchmade/poll'

import copy from '@/copy/poll.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function PollShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.group}>
        <Avatar entrance="none" name={copy.showcaseAskedBy} size="lg" />
        <View style={styles.groupWords}>
          <Text style={styles.name}>{copy.showcaseGroup}</Text>
          <Text style={styles.quiet}>{copy.showcaseGroupNote}</Text>
        </View>
      </View>

      <Poll
        label={copy.showcaseQuestion}
        options={copy.showcaseOptions}
        secondsLeft={copy.showcaseSeconds}
      />

      <Text style={styles.quiet}>{copy.showcaseHint}</Text>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  groupWords: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
