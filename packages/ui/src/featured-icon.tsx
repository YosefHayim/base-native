import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { theme } from './theme'

export type FeaturedIconSize = 's' | 'm' | 'l' | 'xl'

export type FeaturedIconTone = 'light' | 'dark' | 'outline'

function readFeaturedIconSide(size: FeaturedIconSize): number {
  switch (size) {
    case 's':
      return 32

    case 'm':
      return 40

    case 'l':
      return 48

    case 'xl':
      return 56
  }
}

function pickFeaturedIconLook(tone: FeaturedIconTone) {
  switch (tone) {
    case 'light':
      return looks.light

    case 'dark':
      return looks.dark

    case 'outline':
      return looks.outline
  }
}

interface FeaturedIconProps {
  children: ReactNode
  size?: FeaturedIconSize
  tone?: FeaturedIconTone
}

export function FeaturedIcon({
  children,
  size = 'm',
  tone = 'light',
}: FeaturedIconProps) {
  const side = readFeaturedIconSide(size)
  const chosenLook = pickFeaturedIconLook(tone)

  return (
    <View style={[looks.plate, chosenLook, { width: side, height: side }]}>
      {children}
    </View>
  )
}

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
