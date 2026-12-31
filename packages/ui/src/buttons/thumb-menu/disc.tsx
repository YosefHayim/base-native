import { useEffect } from 'react'
import { Animated, Pressable, StyleSheet } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'
import { DISC_SIZE, type Point } from './arc'

export interface ThumbMenuAction {
  id: string
  label: string
  // An SVG path on a 24 by 24 field, drawn as a line.
  icon?: string
  destructive?: boolean
}

interface ActionIconProps {
  action: ThumbMenuAction
  color: string
}

export function ActionIcon({ action, color }: ActionIconProps) {
  const styles = useStyles(createStyles)

  if (action.icon == null) {
    // Split into whole characters, so an emoji isn't cut in half.
    const [firstLetter] = Array.from(action.label)

    return <Text style={[styles.letter, { color }]}>{firstLetter}</Text>
  }

  return (
    <Svg fill="none" height={22} viewBox="0 0 24 24" width={22}>
      <Path
        d={action.icon}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

interface FanDiscProps {
  action: ThumbMenuAction
  from: Point
  to: Point
  // Where its left style puts it. A right-to-left phone counts differently.
  left: number
  highlighted: boolean
  onHighlight: (id: string) => void
  onPick: (id: string) => void
}

export function FanDisc(props: FanDiscProps) {
  const { action, from, to, left, highlighted, onHighlight, onPick } = props
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isMotionReduced = useReducedMotion()

  const opened = useAnimatedValue(Number(isMotionReduced))
  const forward = useAnimatedValue(0)

  useEffect(
    function fanOut() {
      if (isMotionReduced) {
        opened.setValue(1)
        return
      }

      Animated.spring(opened, {
        toValue: 1,
        speed: 24,
        bounciness: 6,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [isMotionReduced, opened],
  )

  useEffect(
    function comeForward() {
      if (isMotionReduced) {
        forward.setValue(Number(highlighted))
        return
      }

      Animated.spring(forward, {
        toValue: Number(highlighted),
        speed: 40,
        bounciness: 8,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [highlighted, isMotionReduced, forward],
  )

  // A step off the background, so a disc stands out from the dimmed dark page.
  let discColor = design.secondary
  let iconColor = design.foreground

  if (action.destructive) {
    iconColor = design.destructiveInk
  }

  if (highlighted) {
    discColor = design.primary
    iconColor = design.primaryForeground
  }

  if (highlighted && action.destructive) {
    discColor = design.destructive
    iconColor = design.destructiveForeground
  }

  const movement = {
    opacity: opened,
    transform: [
      {
        translateX: opened.interpolate({
          inputRange: [0, 1],
          outputRange: [from.x - to.x, 0],
        }),
      },
      {
        translateY: opened.interpolate({
          inputRange: [0, 1],
          outputRange: [from.y - to.y, 0],
        }),
      },
      {
        scale: forward.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.22],
        }),
      },
    ],
  }
  const place = {
    left,
    top: to.y - DISC_SIZE / 2,
  }

  function highlight() {
    onHighlight(action.id)
  }

  function pick() {
    onPick(action.id)
  }

  return (
    // Not hover: the discs fly out from under a resting pointer, and only a
    // pointer that moves means to pick one.
    <Animated.View
      onPointerMove={highlight}
      style={[styles.slot, place, movement]}
    >
      <Pressable
        accessibilityLabel={action.label}
        accessibilityRole="menuitem"
        onFocus={highlight}
        onPress={pick}
        style={[styles.disc, { backgroundColor: discColor }]}
      >
        <ActionIcon action={action} color={iconColor} />
      </Pressable>
    </Animated.View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    slot: {
      position: 'absolute',
    },
    disc: {
      width: DISC_SIZE,
      height: DISC_SIZE,
      borderRadius: DISC_SIZE / 2,
      borderWidth: 1,
      borderColor: design.border,
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: design.panelShadow,
    },
    letter: {
      fontSize: design.titleSize,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
