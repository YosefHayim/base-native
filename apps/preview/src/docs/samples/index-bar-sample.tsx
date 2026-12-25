import { IndexBar, type IndexBarGroup } from 'base-native/index-bar'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/index-bar.json'

export function IndexBarSample() {
  return (
    <View style={looks.plate}>
      <IndexBar entrance="none" groups={contactGroups} />
    </View>
  )
}

const indexBarSampleWidth = 224

const looks = StyleSheet.create({
  plate: {
    width: indexBarSampleWidth,
  },
})

const contactGroups: readonly IndexBarGroup[] = [
  { letter: copy.letterA, names: [copy.amber, copy.ash] },
  { letter: copy.letterB, names: [copy.blair] },
]
