import { design } from 'base-native/design'
import { PullToRefresh } from 'base-native/pull-to-refresh'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/pull-to-refresh.json'

export function PullToRefreshSample() {
  return (
    <View style={looks.plate}>
      <PullToRefresh cues={copy} entrance="none" status="refreshing">
        <View style={looks.feed}>
          <Text style={looks.line}>{copy.firstLine}</Text>
          <Text style={looks.line}>{copy.secondLine}</Text>
          <Text style={looks.line}>{copy.thirdLine}</Text>
        </View>
      </PullToRefresh>
    </View>
  )
}

const pullSampleWidth = 224

const looks = StyleSheet.create({
  plate: {
    width: pullSampleWidth,
  },
  feed: {
    paddingHorizontal: design.buttonPaddingHorizontal,
  },
  line: {
    color: design.foreground,
    fontSize: design.bodySize,
    paddingVertical: design.captionGap,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
})
