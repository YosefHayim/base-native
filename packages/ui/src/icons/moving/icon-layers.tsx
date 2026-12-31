import type { ComponentProps, ReactNode } from 'react'
import { Animated, StyleSheet, View } from 'react-native'

import type { DrawnIconProps } from '../icon/shapes'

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

interface SplitIconLayersProps extends IconLayersProps {
  // From useIconMove: it runs from 0 to 1, and is 1 at rest.
  progress: Animated.Value
  // The still icon in one piece.
  stillIcon: ReactNode
}

// Some still icons are one line that a moving icon has in parts. The parts are
// smoothed a little differently at their edges, so at rest the still icon shows.
export function SplitIconLayers({
  children,
  progress,
  size,
  stillIcon,
}: SplitIconLayersProps) {
  const stillOpacity = progress.interpolate({
    inputRange: [0, 0.99, 1],
    outputRange: [0, 0, 1],
  })
  const partsOpacity = progress.interpolate({
    inputRange: [0, 0.99, 1],
    outputRange: [1, 1, 0],
  })

  return (
    <IconLayers size={size}>
      <IconLayer motion={{ opacity: stillOpacity }}>{stillIcon}</IconLayer>
      <IconLayer motion={{ opacity: partsOpacity }}>
        <IconLayers size={size}>{children}</IconLayers>
      </IconLayer>
    </IconLayers>
  )
}

const styles = StyleSheet.create({
  layer: {
    left: 0,
    position: 'absolute',
    top: 0,
  },
})
