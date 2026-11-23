import { Progress } from 'base-native/progress'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/progress.json'

const sampleWidth = 240
const sampleAmount = 40

const looks = StyleSheet.create({
  sample: {
    width: sampleWidth,
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

export function ProgressPreview() {
  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{copy.caption}</Text>
      <Progress value={sampleAmount} />
    </View>
  )
}
