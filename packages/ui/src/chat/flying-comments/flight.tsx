import { type Dispatch, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  StyleSheet,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Text } from '../../words-and-labels/text/text'
import type { Flight, TrafficEvent } from './traffic'

interface FlyingLineProps {
  flight: Flight
  frameWidth: number
  // In points per second.
  speed: number
  isPaused: boolean
  onTraffic: Dispatch<TrafficEvent>
}

// One comment on its way across. It starts behind the edge, and everything in
// one lane is equally fast, so no comment ever catches up with another.
export function FlyingLine({
  flight: { comment, lane },
  frameWidth,
  speed,
  isPaused,
  onTraffic,
}: FlyingLineProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const timeScale = useTimeScale()
  const travelled = useAnimatedValue(0)
  const passedDistance = useRef(0)
  const [width, setWidth] = useState<number | null>(null)
  const { id, name, text, own: isOwn = false } = comment

  const lead = LANE_LEADS[lane % LANE_LEADS.length] ?? 0
  const laneSpeed = speed * (LANE_PACES[lane % LANE_PACES.length] ?? 1)

  useEffect(
    function flyAcross() {
      if (isPaused || width == null) {
        return
      }

      const enteredDistance = lead + width + ROOM_BETWEEN
      const wholeDistance = lead + frameWidth + width

      function flyTo(distance: number, whenThere: () => void) {
        const leftDistance = Math.max(distance - passedDistance.current, 0)

        Animated.timing(travelled, {
          toValue: distance,
          duration: (leftDistance / laneSpeed) * 1000 * timeScale,
          easing: Easing.linear,
          isInteraction: false,
          useNativeDriver: canUseNativeDriver(),
        }).start(function arrive({ finished }) {
          if (finished) {
            passedDistance.current = distance
            whenThere()
          }
        })
      }

      function leavePicture() {
        onTraffic({ kind: 'gone', id })
      }

      function makeRoom() {
        onTraffic({ kind: 'entered', id })
        flyTo(wholeDistance, leavePicture)
      }

      // A very long comment in a narrow picture enters and leaves at once.
      if (passedDistance.current < enteredDistance) {
        flyTo(enteredDistance, makeRoom)
      } else {
        flyTo(wholeDistance, leavePicture)
      }

      return function stopHere() {
        travelled.stopAnimation(function rememberPlace(distance) {
          passedDistance.current = distance
        })
      }
    },
    [
      frameWidth,
      id,
      isPaused,
      laneSpeed,
      lead,
      onTraffic,
      timeScale,
      travelled,
      width,
    ],
  )

  function measureWidth({ nativeEvent }: LayoutChangeEvent) {
    setWidth(nativeEvent.layout.width)
  }

  let direction = -1

  if (isRightToLeft) {
    direction = 1
  }

  return (
    <Animated.View
      onLayout={measureWidth}
      style={[
        styles.line,
        isOwn && styles.ownLine,
        {
          top: EDGE_ROOM + lane * LANE_HEIGHT,
          start: frameWidth + lead,
          transform: [{ translateX: Animated.multiply(travelled, direction) }],
        },
      ]}
    >
      {name != null && (
        <Text
          numberOfLines={1}
          style={[styles.name, isOwn && styles.ownQuietWords]}
        >
          {name}
        </Text>
      )}
      <Text numberOfLines={1} style={[styles.words, isOwn && styles.ownWords]}>
        {text}
      </Text>
    </Animated.View>
  )
}

const LINE_HEIGHT = 30
const LANE_HEIGHT = 38
const EDGE_ROOM = 10
const ROOM_BETWEEN = 28

// Each lane starts a little later and at its own pace, or the comments would
// cross the picture like a wall.
const LANE_LEADS = [0, 90, 40, 130]
const LANE_PACES = [1, 1.16, 0.9, 1.07]

export function countFittingLanes(
  frameHeight: number,
  wantedLanes: number,
): number {
  const fittingLanes = Math.floor((frameHeight - EDGE_ROOM) / LANE_HEIGHT)

  return Math.max(1, Math.min(wantedLanes, fittingLanes))
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    line: {
      position: 'absolute',
      height: LINE_HEIGHT,
      maxWidth: 300,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      borderRadius: LINE_HEIGHT / 2,
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    ownLine: {
      backgroundColor: design.primary,
    },
    name: {
      maxWidth: 110,
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
    },
    words: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
    },
    ownWords: {
      color: design.primaryForeground,
    },
    ownQuietWords: {
      color: design.primaryForeground,
      opacity: 0.75,
    },
  })

  return styles
}

prepareStyles(createStyles)
