import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { FittedSample } from './sample-frame'

interface ClippedSampleProps {
  children: ReactNode
  sampleWidth?: number
}

export const clippedSampleWidth = 280

const clippedSampleHeight = 196

export function ClippedSample({
  children,
  sampleWidth = clippedSampleWidth,
}: ClippedSampleProps) {
  const widthLook = { width: sampleWidth }

  return (
    <FittedSample sampleHeight={clippedSampleHeight} sampleWidth={sampleWidth}>
      <View style={[looks.clip, widthLook]}>{children}</View>
    </FittedSample>
  )
}

const looks = StyleSheet.create({
  clip: {
    height: clippedSampleHeight,
    overflow: 'hidden',
  },
})
