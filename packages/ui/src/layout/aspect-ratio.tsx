import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from '../motion/entrance/entrance'
import { splitPlace } from '../motion/style-places'

interface AspectRatioProps {
  ratio?: number
  children?: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function AspectRatio({
  ratio = 1,
  children,
  style,
  entrance,
}: AspectRatioProps) {
  const ratioLook = StyleSheet.create({
    plate: {
      aspectRatio: ratio,
    },
  })

  const { place, look } = splitPlace(style, [styles.frame, ratioLook.plate])

  return (
    <Entrance preset={entrance} style={[styles.frame, place]}>
      <View style={look}>{children}</View>
    </Entrance>
  )
}

// Width gives the ratio a side to measure. Overflow keeps children inside.
const styles = StyleSheet.create({
  frame: {
    width: '100%',
    overflow: 'hidden',
  },
})
