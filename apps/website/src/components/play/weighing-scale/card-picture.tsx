import { StyleSheet } from 'react-native'
import { WeighingScale } from 'touchmade/weighing-scale'
import { movingReasons } from '@/docs/example-apps/weighing-scale-example'
import copy from './words.json'

const twoReasons = movingReasons.slice(0, 2)

export function WeighingScaleCardPicture() {
  return (
    <WeighingScale
      defaultWeights={twoReasons}
      endLabel={copy.showcase.go}
      startLabel={copy.showcase.stay}
      style={styles.scale}
    />
  )
}

const styles = StyleSheet.create({
  scale: {
    width: 260,
  },
})
