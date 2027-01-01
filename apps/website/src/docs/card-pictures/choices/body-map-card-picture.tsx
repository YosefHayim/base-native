import { StyleSheet, View } from 'react-native'
import { BodyMap, type BodyMapValue } from 'touchmade/body-map'

import copy from '@/copy/body-map.json'

const SHOULDER_PAIN: BodyMapValue = {
  'left-shoulder': 3,
  neck: 1,
}

export function BodyMapCardPicture() {
  return (
    <View style={styles.window}>
      <BodyMap
        defaultValue={SHOULDER_PAIN}
        label={copy.showcaseTitle}
        size="lg"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  window: {
    height: 190,
    alignSelf: 'center',
    overflow: 'hidden',
  },
})
