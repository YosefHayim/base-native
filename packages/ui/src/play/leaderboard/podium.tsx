import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { createGlide } from '../../hooks/use-gliding-place'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Avatar } from '../../people/avatar/avatar'
import { Text } from '../../words-and-labels/text/text'
import { PODIUM_PLACES, type RankedPlayer, readPodiumStart } from './rules'

interface LeaderboardPodiumProps {
  players: readonly RankedPlayer[]
  ownId: string | undefined
  ownLabel: string
  formatPoints: (points: number) => string
  describe: (player: RankedPlayer) => string
  onPlayerPress: ((id: string) => void) | undefined
}

interface PodiumPersonProps {
  player: RankedPlayer
  index: number
  placeWidth: number
  arrives: boolean
  nameText: string
  pointsText: string
  spokenText: string
  onPress: (() => void) | undefined
}

interface BlockProps {
  index: number
  rank: number
}

interface PodiumPlace {
  index: number
  placeWidth: number
  arrives: boolean
}

export function LeaderboardPodium({
  players,
  ownId,
  ownLabel,
  formatPoints,
  describe,
  onPlayerPress,
}: LeaderboardPodiumProps) {
  const styles = useStyles(createStyles)
  const [placeWidth, setPlaceWidth] = useState(0)

  // Who stands here from the start is simply there. Others climb up later.
  const [firstIds] = useState(function rememberFirstPlayers() {
    return players.map(function readId(player) {
      return player.id
    })
  })

  function measurePlaces(event: LayoutChangeEvent) {
    setPlaceWidth(event.nativeEvent.layout.width / PODIUM_PLACES)
  }

  return (
    <View onLayout={measurePlaces} style={styles.podium}>
      {players.map(function drawBlock(player, index) {
        return (
          <Block index={index} key={`block-${player.id}`} rank={player.rank} />
        )
      })}

      {players.map(function drawPerson(player, index) {
        let nameText = player.name

        if (player.id == ownId) {
          nameText = ownLabel
        }

        let handlePress: (() => void) | undefined

        if (onPlayerPress != null) {
          handlePress = function pressPlayer() {
            onPlayerPress(player.id)
          }
        }

        return (
          <PodiumPerson
            arrives={firstIds.includes(player.id) == false}
            index={index}
            key={player.id}
            nameText={nameText}
            onPress={handlePress}
            placeWidth={placeWidth}
            player={player}
            pointsText={formatPoints(player.points)}
            spokenText={describe(player)}
          />
        )
      })}
    </View>
  )
}

function PodiumPerson({
  player,
  index,
  placeWidth,
  arrives,
  nameText,
  pointsText,
  spokenText,
  onPress,
}: PodiumPersonProps) {
  const styles = useStyles(createStyles)
  const stand = usePodiumStand({ index, placeWidth, arrives })

  const words = (
    <>
      <Animated.View
        style={[styles.face, { transform: [{ scale: stand.size }] }]}
      >
        <Avatar
          entrance="none"
          name={player.name}
          person={player.person}
          size="xl"
        />
      </Animated.View>
      <Animated.View style={[styles.nameAndPoints, { opacity: stand.words }]}>
        <Text numberOfLines={1} style={styles.name}>
          {nameText}
        </Text>
        <MovingNumber usualEffect="roll" style={styles.points}>
          {pointsText}
        </MovingNumber>
      </Animated.View>
    </>
  )

  return (
    <Animated.View
      role="listitem"
      style={[
        styles.person,
        {
          start: `${readPodiumStart(index, PLACE_PERCENT)}%`,
          bottom: readBlockHeight(index) + 6,
          opacity: stand.shown,
          transform: [{ translateX: stand.across }, { translateY: stand.up }],
        },
      ]}
    >
      {onPress == null && (
        <View
          accessibilityLabel={spokenText}
          accessible
          role="img"
          style={styles.personWords}
        >
          {words}
        </View>
      )}

      {onPress != null && (
        <Pressable
          accessibilityLabel={spokenText}
          accessibilityRole="button"
          onPress={onPress}
          style={styles.personWords}
        >
          {words}
        </Pressable>
      )}
    </Animated.View>
  )
}

// Everybody already stands at the new place. The movement begins where the
// person stood before and shrinks that distance to nothing.
function usePodiumStand({ index, placeWidth, arrives }: PodiumPlace) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const lastIndex = useRef(index)
  const [stand] = useState(function createStand() {
    const stillAway = Number(arrives)

    return {
      across: new Animated.Value(0),
      up: new Animated.Value(stillAway * CLIMB_WAY),
      size: new Animated.Value(readFaceSize(index)),
      shown: new Animated.Value(1 - stillAway),
      words: new Animated.Value(1 - stillAway),
    }
  })

  useEffect(
    function climbUpFromTheList() {
      if (arrives == false) {
        return
      }

      const climb = Animated.parallel([
        createGlide({ place: stand.up, to: 0, isMotionReduced }),
        createGlide({ place: stand.shown, to: 1, isMotionReduced }),
        createWordsReturn(stand.words, timeScale),
      ])

      climb.start()
    },
    [arrives, isMotionReduced, stand, timeScale],
  )

  useLayoutEffect(
    function changePlace() {
      const oldIndex = lastIndex.current

      if (oldIndex == index) {
        return
      }

      const oldStart = readPodiumStart(oldIndex, placeWidth)
      let shift = oldStart - readPodiumStart(index, placeWidth)

      if (isRightToLeft) {
        shift = -shift
      }

      lastIndex.current = index
      stand.across.setValue(shift)
      stand.up.setValue(readBlockHeight(index) - readBlockHeight(oldIndex))

      const move = Animated.parallel([
        createGlide({ place: stand.across, to: 0, isMotionReduced }),
        createGlide({ place: stand.up, to: 0, isMotionReduced }),
        createGlide({
          place: stand.size,
          to: readFaceSize(index),
          isMotionReduced,
        }),
        createWordsReturn(stand.words, timeScale),
      ])

      stand.words.setValue(0)
      move.start()
    },
    [index, isMotionReduced, isRightToLeft, placeWidth, stand, timeScale],
  )

  return stand
}

// Two names that pass each other can't be read, so only the faces travel.
function createWordsReturn(words: Animated.Value, timeScale: number) {
  return Animated.timing(words, {
    toValue: 1,
    delay: 260 * timeScale,
    duration: 240 * timeScale,
    useNativeDriver: canUseNativeDriver(),
  })
}

function Block({ index, rank }: BlockProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const height = readBlockHeight(index)
  const isFirst = index == 0

  let front = design.secondary
  let topOpacity = 1
  let topFill = design.secondaryPressed

  if (isFirst) {
    front = design.primary
    topFill = design.primary
    topOpacity = 0.72
  }

  return (
    <View
      aria-hidden
      style={[
        styles.block,
        { height, start: `${readPodiumStart(index, PLACE_PERCENT)}%` },
      ]}
    >
      <Svg
        height={height}
        preserveAspectRatio="none"
        viewBox={`0 0 100 ${height}`}
        width="100%"
      >
        <Path d={drawTopFace(index)} fill={topFill} opacity={topOpacity} />
        <Path d={`M0 ${TOP_FACE}H100V${height}H0Z`} fill={front} />
      </Svg>

      <Text style={[styles.blockRank, isFirst && styles.firstRank]}>
        {rank}
      </Text>
    </View>
  )
}

const PLACE_PERCENT = 100 / PODIUM_PLACES
const TOP_FACE = 9
const PODIUM_HEIGHT = 218
const CLIMB_WAY = 70
const FACE_BOX = 80

// Seen from the middle, so the outer blocks lean towards the first.
function drawTopFace(index: number): string {
  if (index == 0) {
    return `M5 0H95L100 ${TOP_FACE}H0Z`
  }

  if (index == 1) {
    return `M12 0H100V${TOP_FACE}H0Z`
  }

  return `M0 0H88L100 ${TOP_FACE}H0Z`
}

function readBlockHeight(index: number): number {
  if (index == 0) {
    return 96
  }

  if (index == 1) {
    return 68
  }

  return 50
}

function readFaceSize(index: number): number {
  if (index == 0) {
    return 0.9
  }

  return 0.7
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    podium: {
      height: PODIUM_HEIGHT,
      marginHorizontal: 12,
    },
    person: {
      position: 'absolute',
      width: `${PLACE_PERCENT}%`,
    },
    personWords: {
      alignItems: 'center',
      paddingHorizontal: 4,
    },
    nameAndPoints: {
      maxWidth: '100%',
      alignItems: 'center',
      gap: 1,
    },
    // The face grows from its chin, so it always stands on its name.
    face: {
      width: FACE_BOX,
      height: FACE_BOX,
      marginBottom: 6,
      transformOrigin: 'bottom',
    },
    name: {
      maxWidth: '100%',
      color: design.foreground,
      fontSize: design.labelSize - 1,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 18,
    },
    points: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    block: {
      position: 'absolute',
      bottom: 0,
      width: `${PLACE_PERCENT}%`,
      alignItems: 'center',
    },
    blockRank: {
      position: 'absolute',
      top: TOP_FACE + 8,
      color: design.mutedForeground,
      fontSize: 22,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.6,
      lineHeight: 26,
    },
    firstRank: {
      color: design.primaryForeground,
      fontSize: 30,
      lineHeight: 36,
    },
  })

  return styles
}

prepareStyles(createStyles)
