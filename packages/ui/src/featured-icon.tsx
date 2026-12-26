import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export type FeaturedIconSize = 'sm' | 'md' | 'lg' | 'xl'

export type FeaturedIconVariant = 'light' | 'dark' | 'outline'

interface FeaturedIconProps {
  children: ReactNode
  size?: FeaturedIconSize
  variant?: FeaturedIconVariant
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function FeaturedIcon({
  children,
  size = 'md',
  variant = 'light',
  style,
  entrance = 'rise',
}: FeaturedIconProps) {
  const looks = useLooks(describeLooks)
  const side = readFeaturedIconSide(size)
  const chosenLook = pickFeaturedIconLook(variant, looks)
  const plateStyle = [looks.plate, chosenLook, { width: side, height: side }]

  return (
    <Entrance preset={entrance} style={[{ width: side, height: side }, style]}>
      <View style={plateStyle}>{children}</View>
    </Entrance>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    plate: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radiusMedium,
    },
    light: {
      backgroundColor: theme.accent,
    },
    dark: {
      backgroundColor: theme.foreground,
    },
    outline: {
      backgroundColor: theme.background,
      borderColor: theme.border,
      borderWidth: 1,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function readFeaturedIconSide(size: FeaturedIconSize): number {
  switch (size) {
    case 'sm':
      return 32

    case 'md':
      return 40

    case 'lg':
      return 48

    case 'xl':
      return 56
  }
}

function pickFeaturedIconLook(tone: FeaturedIconVariant, looks: Looks) {
  switch (tone) {
    case 'light':
      return looks.light

    case 'dark':
      return looks.dark

    case 'outline':
      return looks.outline
  }
}

prepareLooks(describeLooks)
