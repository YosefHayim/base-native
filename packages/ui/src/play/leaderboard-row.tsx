import { useEffect, useState } from 'react'
import { Animated, Pressable, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { MovingNumber } from '../motion/moving-number'
import { Avatar } from '../people/avatar'
import { type RankedPlayer, ROW_HEIGHT } from './leaderboard-rules'

interface PlayerLineProps {
  player: RankedPlayer
  own: boolean
  ownLabel: string
  pointsText: string
  spokenText: string
  onPress: (() => void) | undefined
}

interface LeaderboardRowProps extends PlayerLineProps {
  top: number
}

interface MovedMarkProps {
  moved: number
}

interface Glide {
  place: Animated.Value
  to: number
  isMotionReduced: boolean
}

export function LeaderboardRow({ top, ...line }: LeaderboardRowProps) {
  const looks = useLooks(describeLooks)
  const place = useGlidingPlace(top)
  const [lastTop, setLastTop] = useState(top)
  const [isClimbing, setIsClimbing] = useState(false)

  // Who climbs passes in front of the others.
  if (lastTop != top) {
    setLastTop(top)
    setIsClimbing(top < lastTop)
  }

  return (
    <Animated.View
      role="listitem"
      style={[
        looks.row,
        isClimbing && looks.climbing,
        { transform: [{ translateY: place }] },
      ]}
    >
      <PlayerLine {...line} />
    </Animated.View>
  )
}

export function PlayerLine({
  player,
  own,
  ownLabel,
  pointsText,
  spokenText,
  onPress,
}: PlayerLineProps) {
  const looks = useLooks(describeLooks)
  const moved = player.moved ?? 0
  let nameLines = 2

  // The own tag may need the second line.
  if (own) {
    nameLines = 1
  }

  const words = (
    <>
      <View style={looks.rankPlace}>
        <Text style={[looks.rank, own && looks.ownRank]}>{player.rank}</Text>
      </View>

      <Avatar entrance="none" name={player.name} person={player.person} />

      <View style={looks.nameLine}>
        <Text numberOfLines={nameLines} style={looks.name}>
          {player.name}
        </Text>
        {own && <Text style={looks.ownTag}>{ownLabel}</Text>}
      </View>

      <MovedMark moved={moved} />

      <MovingNumber usualEffect="roll" style={looks.points}>
        {pointsText}
      </MovingNumber>
    </>
  )

  if (onPress == null) {
    return (
      <View
        accessibilityLabel={spokenText}
        accessible
        role="img"
        style={[looks.line, own && looks.ownLine]}
      >
        {words}
      </View>
    )
  }

  return (
    <Pressable
      accessibilityLabel={spokenText}
      accessibilityRole="button"
      onPress={onPress}
      style={function pickLineLook({ pressed }) {
        return [looks.line, own && looks.ownLine, pressed && looks.pressedLine]
      }}
    >
      {words}
    </Pressable>
  )
}

// Up and down are told by the way the arrow points, not by a color alone.
function MovedMark({ moved }: MovedMarkProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  if (moved == 0) {
    return null
  }

  let arrow = 'M5 8.5 1.4 3.4a.6.6 0 0 1 .5-.9h6.2a.6.6 0 0 1 .5.9z'
  let ink = design.mutedForeground

  if (moved > 0) {
    arrow = 'M5 1.5 8.6 6.6a.6.6 0 0 1-.5.9H1.9a.6.6 0 0 1-.5-.9z'
    ink = design.primaryInk
  }

  return (
    <View style={looks.moved}>
      <Svg height={10} viewBox="0 0 10 10" width={10}>
        <Path d={arrow} fill={ink} />
      </Svg>
      <Text style={[looks.movedCount, { color: ink }]}>{Math.abs(moved)}</Text>
    </View>
  )
}

export function useGlidingPlace(top: number): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const [place] = useState(function createPlace() {
    return new Animated.Value(top)
  })

  useEffect(
    function glideToPlace() {
      const glide = createGlide({ place, to: top, isMotionReduced })

      glide.start()

      return function stopGlide() {
        glide.stop()
      }
    },
    [isMotionReduced, place, top],
  )

  return place
}

export function createGlide({ place, to, isMotionReduced }: Glide) {
  if (isMotionReduced) {
    return Animated.timing(place, {
      toValue: to,
      duration: 0,
      useNativeDriver: canUseNativeDriver(),
    })
  }

  return Animated.spring(place, {
    toValue: to,
    stiffness: 170,
    damping: 24,
    mass: 1,
    useNativeDriver: canUseNativeDriver(),
  })
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    row: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      backgroundColor: design.background,
    },
    climbing: {
      zIndex: 1,
    },
    line: {
      height: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingStart: 8,
      paddingEnd: 14,
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
      ...drawInsideRing(design.radiusNotice),
    },
    ownLine: {
      backgroundColor: design.secondary,
    },
    pressedLine: {
      backgroundColor: design.secondaryPressed,
    },
    rankPlace: {
      minWidth: 24,
      alignItems: 'center',
    },
    rank: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      fontWeight: '500',
    },
    ownRank: {
      color: design.foreground,
      fontWeight: '700',
    },
    nameLine: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      columnGap: 6,
    },
    name: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize - 1,
      fontWeight: '500',
      letterSpacing: -0.2,
    },
    ownTag: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
    },
    moved: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
    },
    movedCount: {
      fontSize: design.labelSize - 2,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
    },
    points: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)
