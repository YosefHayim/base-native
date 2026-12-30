import type { ComponentProps, ReactNode } from 'react'
import { Animated, StyleSheet, View } from 'react-native'

import type { DrawnIconProps } from '../icon-shapes'

// What every moving icon takes beside the thing that makes it move.
export interface MovingIconLook
  extends Pick<DrawnIconProps, 'color' | 'strokeWidth'> {
  size?: number
}

interface IconLayersProps {
  children: ReactNode
  size: number
}

interface IconLayerProps {
  children: ReactNode
  motion?: ComponentProps<typeof Animated.View>['style']
}

// Parts of one icon lie on top of each other, so that each can move alone.
export function IconLayers({ children, size }: IconLayersProps) {
  return <View style={{ height: size, width: size }}>{children}</View>
}

export function IconLayer({ children, motion }: IconLayerProps) {
  return (
    <Animated.View style={[styles.layer, motion]}>{children}</Animated.View>
  )
}

const styles = StyleSheet.create({
  layer: {
    left: 0,
    position: 'absolute',
    top: 0,
  },
})
