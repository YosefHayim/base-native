import type { ReactNode } from 'react'
import { Animated, StyleSheet, View } from 'react-native'

import { cutStrips } from './shredder-rules'

interface DocumentSize {
  width: number
  height: number
}

interface StripsProps {
  children: ReactNode
  documentSize: DocumentSize
  // How much of the document is through the blades, in points.
  fed: Animated.Value
  // 0 while the strips hang from the blades, 1 when they are gone.
  fall: Animated.Value
}

// The part of the document that is past the blades, cut along its length. Each
// strip is a window on a copy, so it shows what was really written there.
export function Strips({ children, documentSize, fed, fall }: StripsProps) {
  const { width, height } = documentSize

  const outOfTheBlades = fed.interpolate({
    inputRange: [0, height],
    outputRange: [-height, 0],
  })

  return (
    <View aria-hidden inert style={[styles.strips, { width, height }]}>
      {cutStrips(width).map(function hangStrip(strip) {
        const sway = fed.interpolate({
          inputRange: [0, height],
          outputRange: [0, strip.drift],
        })
        const rotate = fed.interpolate({
          inputRange: [0, height],
          outputRange: ['0deg', `${strip.degrees}deg`],
        })
        const drop = fall.interpolate({
          inputRange: [0, strip.fallsAt, strip.fallsAt + FALL_SHARE, 1],
          outputRange: [0, 0, FALL_WAY, FALL_WAY],
        })

        return (
          <Animated.View
            key={strip.id}
            style={[
              styles.strip,
              {
                left: strip.left,
                width: strip.width,
                height,
                transform: [
                  { translateY: drop },
                  { translateX: sway },
                  { rotate },
                ],
              },
            ]}
          >
            <Animated.View
              style={{
                width,
                height,
                marginLeft: -strip.left,
                transform: [{ translateY: outOfTheBlades }],
              }}
            >
              {children}
            </Animated.View>
          </Animated.View>
        )
      })}
    </View>
  )
}

const FALL_SHARE = 0.6
const FALL_WAY = 420

const styles = StyleSheet.create({
  strips: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
  },
  strip: {
    position: 'absolute',
    top: 0,
    overflow: 'hidden',
    transformOrigin: 'top',
  },
})
