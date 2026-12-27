import { Avatar } from 'base-native/avatar'
import { design } from 'base-native/design'
import { Poll } from 'base-native/poll'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/poll.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function PollShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.group}>
        <Avatar entrance="none" name={copy.showcaseAskedBy} size="lg" />
        <View style={looks.groupWords}>
          <Text style={looks.name}>{copy.showcaseGroup}</Text>
          <Text style={looks.quiet}>{copy.showcaseGroupNote}</Text>
        </View>
      </View>

      <Poll
        label={copy.showcaseQuestion}
        options={copy.showcaseOptions}
        secondsLeft={copy.showcaseSeconds}
      />

      <Text style={looks.quiet}>{copy.showcaseHint}</Text>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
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
