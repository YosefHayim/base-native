import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { type DeviceDrawing, DeviceFrame, DeviceKeys } from './device-frame'

interface DeviceBodyProps {
  drawing: DeviceDrawing
  scale: number
  children: ReactNode
}

// The rounded frame covers the corners of the screen, so the screen itself only
// needs to end somewhere under the frame.
const HIDDEN_CORNER = 0.84

// A device from the front, with a screen that can be used.
export function DeviceBody({ drawing, scale, children }: DeviceBodyProps) {
  const { shape, border } = drawing
  const screenWidth = shape.width - border * 2
  const screenHeight = shape.height - border * 2

  const bodyLook = { width: shape.width * scale, height: shape.height * scale }

  const screenLook = {
    top: border * scale,
    left: border * scale,
    width: screenWidth * scale,
    height: screenHeight * scale,
    borderRadius: (shape.radius - border) * HIDDEN_CORNER * scale,
  }

  const contentLook = {
    width: screenWidth,
    height: screenHeight,
    transform: [{ scale }],
  }

  return (
    <View style={bodyLook} testID="device">
      <DeviceKeys drawing={drawing} scale={scale} />
      <View style={[styles.screen, screenLook]}>
        <View style={[styles.content, contentLook]}>{children}</View>
      </View>
      <DeviceFrame drawing={drawing} scale={scale} />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    position: 'absolute',
    overflow: 'hidden',
    borderCurve: 'continuous',
  },
  // Wider than the screen until it is scaled, so its place may not depend on the
  // side where the app starts to read.
  content: {
    position: 'absolute',
    top: 0,
    left: 0,
    transformOrigin: 'top left',
  },
})
