import { StyleSheet } from 'react-native'
import { WeighingScale } from 'touchmade/weighing-scale'

import copy from '@/copy/weighing-scale.json'

import { movingReasons } from '../weighing-scale-example'

const twoReasons = movingReasons.slice(0, 2)

export function WeighingScaleSample() {
  return (
    <WeighingScale
      defaultWeights={twoReasons}
      endLabel={copy.showcase.go}
      startLabel={copy.showcase.stay}
      style={looks.scale}
    />
  )
}

const looks = StyleSheet.create({
  scale: {
    width: 260,
  },
})
