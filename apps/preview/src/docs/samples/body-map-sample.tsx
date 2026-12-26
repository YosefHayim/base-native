import { BodyMap, type BodyMapValue } from 'base-native/body-map'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/body-map.json'

const SHOULDER_PAIN: BodyMapValue = {
  'left-shoulder': 3,
  neck: 1,
}

export function BodyMapSample() {
  return (
    <View style={looks.window}>
      <BodyMap
        defaultValue={SHOULDER_PAIN}
        label={copy.showcaseTitle}
        size="lg"
      />
    </View>
  )
}

const looks = StyleSheet.create({
  window: {
    height: 190,
    alignSelf: 'center',
    overflow: 'hidden',
  },
})
