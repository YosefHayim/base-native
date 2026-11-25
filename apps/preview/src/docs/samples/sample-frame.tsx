import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

interface SampleFrameProps {
  children: ReactNode
}

interface FittedSampleProps {
  children: ReactNode
  sampleHeight: number
  sampleWidth: number
}

export function SampleFrame({ children }: SampleFrameProps) {
  return (
    <View pointerEvents="none" style={looks.frame}>
      {children}
    </View>
  )
}

export function FittedSample({
  children,
  sampleHeight,
  sampleWidth,
}: FittedSampleProps) {
  const fittedScale = pickFittedScale(sampleWidth, sampleHeight)

  const fittedLook = {
    height: sampleHeight,
    transform: [{ scale: fittedScale }],
    width: sampleWidth,
  }

  return <View style={fittedLook}>{children}</View>
}

const sampleFrameHeight = 168

const looks = StyleSheet.create({
  frame: {
    width: '100%',
    height: sampleFrameHeight,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.accent,
  },
})

function pickFittedScale(sampleWidth: number, sampleHeight: number): number {
  const widthScale = sampleSlotWidth / sampleWidth
  const heightScale = sampleFrameHeight / sampleHeight

  return Math.min(widthScale, heightScale)
}

// Narrowest card content: the 220 card minus 20 padding on each side.
const sampleSlotWidth = 180
