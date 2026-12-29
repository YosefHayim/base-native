import { useEffect } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text'

interface SightColumnProps {
  heading: string
  lines: string[]
  isSeen: boolean
  // Lines that arrive after the first picture settle into place.
  settlesNewLines: boolean
}

export function SightColumn({
  heading,
  lines,
  isSeen,
  settlesNewLines,
}: SightColumnProps) {
  const looks = useLooks(describeLooks)

  if (lines.length == 0) {
    return null
  }

  return (
    <View accessibilityLabel={heading} role="list" style={looks.column}>
      <Text style={looks.columnHeading}>{heading}</Text>
      {lines.map(function drawLine(line) {
        return (
          <SightLine
            isSeen={isSeen}
            key={line}
            line={line}
            settles={settlesNewLines}
          />
        )
      })}
    </View>
  )
}

interface SightLineProps {
  line: string
  isSeen: boolean
  settles: boolean
}

// The line moves and never fades, so its words can be read all the way.
function SightLine({ line, isSeen, settles }: SightLineProps) {
  const looks = useLooks(describeLooks)
  const isReducedMotion = useReducedMotion()
  let startLift = 0

  if (settles) {
    startLift = 10
  }

  const lift = useAnimatedValue(startLift)

  useEffect(
    function settleIntoPlace() {
      if (isReducedMotion) {
        lift.setValue(0)
        return
      }

      const movement = Animated.spring(lift, {
        toValue: 0,
        friction: 7,
        tension: 50,
        useNativeDriver: canUseNativeDriver(),
      })
      movement.start()

      return function stopMovement() {
        movement.stop()
      }
    },
    [lift, isReducedMotion],
  )

  const settling = { transform: [{ translateY: lift }] }
  let markLook = looks.neverMark
  let lineLook = looks.neverLine

  if (isSeen) {
    markLook = looks.seenMark
    lineLook = looks.seenLine
  }

  return (
    <Animated.View role="listitem" style={[looks.sight, settling]}>
      <View aria-hidden style={looks.markPlace}>
        <View style={markLook} />
      </View>
      <Text style={lineLook}>{line}</Text>
    </Animated.View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    column: {
      flexGrow: 1,
      flexBasis: 112,
      gap: 7,
    },
    columnHeading: {
      paddingBottom: 6,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
    },
    sight: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
    },
    markPlace: {
      width: 8,
      height: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    seenMark: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: design.primary,
    },
    neverMark: {
      width: 8,
      height: 1.5,
      backgroundColor: design.mutedForeground,
    },
    seenLine: {
      flex: 1,
      color: design.foreground,
      fontSize: 13,
      lineHeight: 18,
    },
    neverLine: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return looks
}

prepareLooks(describeLooks)
