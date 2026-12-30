import { type ReactNode, useId } from 'react'
import { Animated, StyleSheet, type ViewStyle } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { useRightToLeft } from '../hooks/use-right-to-left'
import {
  type EdgePair,
  FADE_STEPS,
  readScrollRoom,
  type ScrollFadeOrientation,
} from './scroll-fade-rules'

export interface ScrollFadeEdgesProps {
  children: ReactNode
  scrolled: Animated.Value
  contentLength: number
  windowLength: number
  orientation: ScrollFadeOrientation
  countsBackwards: boolean
  fadeSize: number
  faded: EdgePair<boolean>
  colors: EdgePair<string>
}

type Side = 'top' | 'bottom' | 'left' | 'right'

// React Native can't make the content itself see-through, so on a phone the
// color behind it is laid over its edges.
export function ScrollFadeEdges({
  children,
  scrolled,
  contentLength,
  windowLength,
  orientation,
  fadeSize,
  faded,
  colors,
}: ScrollFadeEdgesProps) {
  const room = readScrollRoom({ contentLength, windowLength })
  const [firstSide, lastSide] = pickSides(orientation)

  if (room == 0 || fadeSize <= 0) {
    return children
  }

  const firstOpacity = scrolled.interpolate({
    inputRange: [0, fadeSize],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })
  const lastOpacity = scrolled.interpolate({
    inputRange: [room - fadeSize, room],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })

  return (
    <>
      {children}

      {faded.first && (
        <Fade
          color={colors.first}
          opacity={firstOpacity}
          side={firstSide}
          size={fadeSize}
        />
      )}
      {faded.last && (
        <Fade
          color={colors.last}
          opacity={lastOpacity}
          side={lastSide}
          size={fadeSize}
        />
      )}
    </>
  )
}

interface FadeProps {
  color: string
  opacity: Animated.AnimatedInterpolation<number>
  side: Side
  size: number
}

function Fade({ color, opacity, side, size }: FadeProps) {
  const isRightToLeft = useRightToLeft()
  const paintId = `scroll-fade-${useId().replaceAll(':', '')}`
  const place = placeFade({ side, size, isRightToLeft })

  return (
    <Animated.View
      aria-hidden
      pointerEvents="none"
      style={[styles.fade, place, { opacity }]}
    >
      <Svg height="100%" width="100%">
        <Defs>
          <LinearGradient id={paintId} {...gradientWays[side]}>
            {FADE_STEPS.map(function showStep({ place: offset, cover }) {
              return (
                <Stop
                  key={offset}
                  offset={offset}
                  stopColor={color}
                  stopOpacity={cover}
                />
              )
            })}
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${paintId})`} height="100%" width="100%" />
      </Svg>
    </Animated.View>
  )
}

function pickSides(orientation: ScrollFadeOrientation): readonly [Side, Side] {
  if (orientation == 'horizontal') {
    return ['left', 'right']
  }

  return ['top', 'bottom']
}

interface FadePlace {
  side: Side
  size: number
  isRightToLeft: boolean
}

// A scroll counts from the left side of the glass, also right to left. There a
// phone swaps left and right in styles, so start and end say it clearly.
function placeFade({ side, size, isRightToLeft }: FadePlace): ViewStyle {
  if (side == 'top') {
    return { top: 0, start: 0, end: 0, height: size }
  }

  if (side == 'bottom') {
    return { bottom: 0, start: 0, end: 0, height: size }
  }

  const isAtStart = (side == 'left') != isRightToLeft

  if (isAtStart) {
    return { start: 0, top: 0, bottom: 0, width: size }
  }

  return { end: 0, top: 0, bottom: 0, width: size }
}

// From the edge into the content.
const gradientWays = {
  top: { x1: '0', y1: '0', x2: '0', y2: '1' },
  bottom: { x1: '0', y1: '1', x2: '0', y2: '0' },
  left: { x1: '0', y1: '0', x2: '1', y2: '0' },
  right: { x1: '1', y1: '0', x2: '0', y2: '0' },
}

const styles = StyleSheet.create({
  fade: {
    position: 'absolute',
  },
})
