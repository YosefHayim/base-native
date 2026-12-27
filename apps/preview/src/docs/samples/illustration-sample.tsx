import { Illustration } from 'base-native/illustration'
import { cameraScene } from 'base-native/illustration-camera'
import { cartScene } from 'base-native/illustration-cart'
import { trophyScene } from 'base-native/illustration-trophy'
import { StyleSheet, View } from 'react-native'

export function IllustrationSample() {
  return (
    <View style={looks.scenes}>
      <Illustration animated={false} entrance="none" size="sm" subject="box" />
      <Illustration
        animated={false}
        entrance="none"
        size="sm"
        subject={cartScene}
      />
      <Illustration
        animated={false}
        entrance="none"
        size="sm"
        subject={cameraScene}
      />
      <Illustration
        animated={false}
        entrance="none"
        size="sm"
        subject={trophyScene}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  scenes: {
    width: 208,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
})
