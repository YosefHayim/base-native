import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native'

import type { Design } from '../design/design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance/entrance'

export type FeaturedIconSize = 'sm' | 'md' | 'lg' | 'xl'
export type FeaturedIconVariant = 'light' | 'dark' | 'outline'

interface FeaturedIconProps {
  children: ReactNode
  size?: FeaturedIconSize
  variant?: FeaturedIconVariant
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// The icon speaks first. Its plate is round, except at the corner towards the
// words that go on.
export function FeaturedIcon({
  children,
  size = 'md',
  variant = 'light',
  style,
  entrance,
}: FeaturedIconProps) {
  const styles = useStyles(createStyles)

  return (
    <Entrance
      preset={entrance}
      style={[
        styles.plate,
        size == 'sm' && styles.small,
        size == 'md' && styles.medium,
        size == 'lg' && styles.large,
        size == 'xl' && styles.extraLarge,
        variant == 'light' && styles.light,
        variant == 'dark' && styles.dark,
        variant == 'outline' && styles.outline,
        style,
      ]}
    >
      {children}
    </Entrance>
  )
}

export function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    small: {
      width: 32,
      height: 32,
      ...describeCorners(design.radiusLarge),
    },
    medium: {
      width: 40,
      height: 40,
      ...describeCorners(design.radiusNotice),
    },
    large: {
      width: 48,
      height: 48,
      ...describeCorners(design.radiusPanel),
    },
    extraLarge: {
      width: 56,
      height: 56,
      ...describeCorners(design.radiusExtraLarge),
    },
    light: {
      backgroundColor: design.secondary,
    },
    dark: {
      backgroundColor: design.foreground,
    },
    outline: {
      borderWidth: 1,
      borderColor: design.foreground,
    },
  })

  return styles
}

function describeCorners(roundness: number) {
  return { borderRadius: roundness, borderBottomStartRadius: 0 }
}

prepareStyles(createStyles)
