import { Progress } from 'base-native/progress'
import { theme } from 'base-native/theme'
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
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

const fortyPercent = 40
