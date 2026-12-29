import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'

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
  const looks = useLooks(describeLooks)

  return (
    <Entrance preset={entrance}>
      <View
        style={[
          looks.plate,
          size == 'sm' && looks.small,
          size == 'md' && looks.medium,
          size == 'lg' && looks.large,
          size == 'xl' && looks.extraLarge,
          variant == 'light' && looks.light,
          variant == 'dark' && looks.dark,
          variant == 'outline' && looks.outline,
          style,
        ]}
      >
        {children}
      </View>
    </Entrance>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      backgroundColor: design.primary,
    },
    outline: {
      borderWidth: 1,
      borderColor: design.foreground,
    },
  })

  return looks
}

function describeCorners(roundness: number) {
  return { borderRadius: roundness, borderBottomStartRadius: 0 }
}

prepareLooks(describeLooks)
