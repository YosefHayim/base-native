import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Progress } from 'touchmade/progress'

import copy from '@/copy/progress.json'

export function ProgressCardPicture() {
  return (
    <View style={styles.plate}>
      <Text style={styles.caption}>{copy.caption}</Text>
      <Progress entrance="none" value={fortyPercent} />
    </View>
  )
}

const styles = StyleSheet.create({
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
