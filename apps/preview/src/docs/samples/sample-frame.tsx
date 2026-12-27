import { design } from 'base-native/design'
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
      <View style={looks.slot}>{children}</View>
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

const slotWidth = 240
const slotHeight = 168
const frameHeight = 200
const fullScale = 1

const looks = StyleSheet.create({
  frame: {
    width: '100%',
    height: frameHeight,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: design.background,
  },
  slot: {
    width: slotWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

function pickFittedScale(sampleWidth: number, sampleHeight: number): number {
  const widthScale = slotWidth / sampleWidth
  const heightScale = slotHeight / sampleHeight

  return Math.min(fullScale, widthScale, heightScale)
}
