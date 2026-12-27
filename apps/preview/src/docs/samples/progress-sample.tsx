import { design } from 'base-native/design'
import { Progress } from 'base-native/progress'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/progress.json'

export function ProgressSample() {
  return (
    <View style={looks.plate}>
      <Text style={looks.caption}>{copy.caption}</Text>
      <Progress entrance="none" value={fortyPercent} />
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
    gap: design.captionGap,
  },
  caption: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})

const fortyPercent = 40
