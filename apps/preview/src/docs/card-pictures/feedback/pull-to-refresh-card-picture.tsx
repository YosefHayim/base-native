import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { PullToRefresh } from 'touchmade/pull-to-refresh'

import copy from '@/copy/pull-to-refresh.json'

export function PullToRefreshCardPicture() {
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

const pullCardPictureWidth = 224

const looks = StyleSheet.create({
  plate: {
    width: pullCardPictureWidth,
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
