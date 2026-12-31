import { StyleSheet, View } from 'react-native'
import { Illustration } from 'touchmade/illustration'
import { cameraScene } from 'touchmade/illustration-camera'
import { cartScene } from 'touchmade/illustration-cart'
import { trophyScene } from 'touchmade/illustration-trophy'

export function IllustrationsCardPicture() {
  return (
    <View style={styles.scenes}>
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

const styles = StyleSheet.create({
  scenes: {
    width: 208,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
})
