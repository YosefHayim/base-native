import { StyleSheet, View } from 'react-native'
import { IndexBar, type IndexBarGroup } from 'touchmade/index-bar'

import copy from '@/copy/index-bar.json'

export function IndexBarCardPicture() {
  return (
    <View style={styles.plate}>
      <IndexBar entrance="none" groups={contactGroups} />
    </View>
  )
}

const indexBarCardPictureWidth = 224

const styles = StyleSheet.create({
  plate: {
    width: indexBarCardPictureWidth,
  },
})

const contactGroups: readonly IndexBarGroup[] = [
  { letter: copy.letterA, names: [copy.amber, copy.ash] },
  { letter: copy.letterB, names: [copy.blair] },
]
