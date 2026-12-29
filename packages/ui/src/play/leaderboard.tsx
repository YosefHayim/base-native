import { useState } from 'react'
import {
  Animated,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { canUseNativeDriver } from '../device/native-driver'
import { useWords } from '../hooks/use-words'
import { LeaderboardPodium } from './leaderboard-podium'
import { LeaderboardRow, PlayerLine, useGlidingPlace } from './leaderboard-row'
import {
  type LeaderboardPlayer,
  PODIUM_PLACES,
  type RankedPlayer,
  ROW_HEIGHT,
  rankPlayers,
} from './leaderboard-rules'

export type { LeaderboardPlayer, RankedPlayer } from './leaderboard-rules'

export type LeaderboardLayout = 'podium' | 'list'

interface LeaderboardProps {
  label: string
  players: readonly LeaderboardPlayer[]
  ownId?: string
  layout?: LeaderboardLayout
  maxHeight?: number
  onPlayerPress?: (id: string) => void
  ownLabel?: string
  formatPoints?: (points: number) => string
  describePlayer?: (player: RankedPlayer) => string
  style?: StyleProp<ViewStyle>
}

interface OwnRowProps {
  player: RankedPlayer
  top: number
  scrolled: Animated.Value
  windowHeight: number
  ownLabel: string
  pointsText: string
  spokenText: string
  onPress: (() => void) | undefined
}

export function Leaderboard({
  label,
  players,
  ownId,
  layout = 'podium',
  maxHeight,
  onPlayerPress,
  ownLabel,
  formatPoints: ownFormatPoints,
  describePlayer: ownDescribePlayer,
  style,
}: LeaderboardProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('leaderboard', englishWords, { you: ownLabel })
  const locale = useLocale()
  const [scrolled] = useState(function createScrolled() {
    return new Animated.Value(0)
  })

  const rankedPlayers = rankPlayers(players)
  let podiumCount = 0

  if (layout == 'podium') {
    podiumCount = PODIUM_PLACES
  }

  const listPlayers = rankedPlayers.slice(podiumCount)
  const listHeight = listPlayers.length * ROW_HEIGHT
  const windowHeight = Math.min(maxHeight ?? listHeight, listHeight)

  const ownIndex = listPlayers.findIndex(function isOwn(player) {
    return player.id == ownId
  })

  const ownPlayer = listPlayers[ownIndex]

  function formatPoints(points: number): string {
    if (ownFormatPoints != null) {
      return ownFormatPoints(points)
    }

    return points.toLocaleString(locale)
  }

  function describePlayer(player: RankedPlayer): string {
    if (ownDescribePlayer != null) {
      return ownDescribePlayer(player)
    }

    const pointsText = player.points.toLocaleString(locale)

    return describePlayerWithWords(player, pointsText, words)
  }

  function pickPress(player: RankedPlayer): (() => void) | undefined {
    if (onPlayerPress == null) {
      return undefined
    }

    return function pressPlayer() {
      onPlayerPress(player.id)
    }
  }

  // The list keeps an empty place for the own row, which lies above it.
  function drawRow(player: RankedPlayer) {
    if (player.id == ownId) {
      return null
    }

    return (
      <LeaderboardRow
        key={player.id}
        onPress={pickPress(player)}
        own={false}
        ownLabel={words.you}
        player={player}
        pointsText={formatPoints(player.points)}
        spokenText={describePlayer(player)}
        top={listPlayers.indexOf(player) * ROW_HEIGHT}
      />
    )
  }

  return (
    <View aria-label={label} role="list" style={[looks.frame, style]}>
      {layout == 'podium' && (
        <LeaderboardPodium
          describe={describePlayer}
          formatPoints={formatPoints}
          onPlayerPress={onPlayerPress}
          ownId={ownId}
          ownLabel={words.you}
          players={rankedPlayers.slice(0, PODIUM_PLACES)}
        />
      )}

      {listPlayers.length > 0 && (
        <View style={looks.ground}>
          <View style={[looks.window, { height: windowHeight }]}>
            <Animated.ScrollView
              nestedScrollEnabled
              onScroll={Animated.event(
                [{ nativeEvent: { contentOffset: { y: scrolled } } }],
                { useNativeDriver: canUseNativeDriver() },
              )}
              scrollEnabled={listHeight > windowHeight}
              scrollEventThrottle={16}
            >
              <View style={{ height: listHeight }}>
                {listPlayers.map(drawRow)}
              </View>
            </Animated.ScrollView>

            {ownPlayer != null && (
              <OwnRow
                key={ownPlayer.id}
                onPress={pickPress(ownPlayer)}
                ownLabel={words.you}
                player={ownPlayer}
                pointsText={formatPoints(ownPlayer.points)}
                scrolled={scrolled}
                spokenText={describePlayer(ownPlayer)}
                top={ownIndex * ROW_HEIGHT}
                windowHeight={windowHeight}
              />
            )}
          </View>
        </View>
      )}
    </View>
  )
}

// There is one own row, never a copy: it moves with the list and stops at the
// upper or lower edge, so it is always in sight.
function OwnRow({
  player,
  top,
  scrolled,
  windowHeight,
  ownLabel,
  pointsText,
  spokenText,
  onPress,
}: OwnRowProps) {
  const looks = useLooks(describeLooks)
  const place = useGlidingPlace(top)
  const lowestTop = Math.max(windowHeight - ROW_HEIGHT, 1)

  const [wantedTop] = useState(function createWantedTop() {
    return Animated.subtract(place, scrolled)
  })

  const shownTop = wantedTop.interpolate({
    inputRange: [0, lowestTop],
    outputRange: [0, lowestTop],
    extrapolate: 'clamp',
  })

  const lifted = wantedTop.interpolate({
    inputRange: [-LIFT_WAY, 0, lowestTop, lowestTop + LIFT_WAY],
    outputRange: [1, 0, 0, 1],
    extrapolate: 'clamp',
  })

  let pointerEvents: 'auto' | 'none' = 'auto'

  // A row that does nothing lets the finger scroll the list under it.
  if (onPress == null) {
    pointerEvents = 'none'
  }

  return (
    <Animated.View
      pointerEvents={pointerEvents}
      role="listitem"
      style={[looks.ownRow, { transform: [{ translateY: shownTop }] }]}
    >
      <Animated.View style={[looks.ownShadow, { opacity: lifted }]} />
      <PlayerLine
        onPress={onPress}
        own
        ownLabel={ownLabel}
        player={player}
        pointsText={pointsText}
        spokenText={spokenText}
      />
    </Animated.View>
  )
}

const LIFT_WAY = 10

function describePlayerWithWords(
  player: RankedPlayer,
  pointsText: string,
  words: LeaderboardWords,
): string {
  const { rank, name, moved = 0 } = player
  const spokenPlayer = { rank, name, points: pointsText }

  if (moved > 0) {
    return words.playerWhoWentUp({ ...spokenPlayer, places: moved })
  }

  if (moved < 0) {
    const places = Math.abs(moved)

    return words.playerWhoWentDown({ ...spokenPlayer, places })
  }

  return words.player(spokenPlayer)
}

interface SpokenPlayer {
  rank: number
  name: string
  points: string
}

interface MovedPlayer extends SpokenPlayer {
  places: number
}

interface LeaderboardWords {
  you: string
  player: (player: SpokenPlayer) => string
  playerWhoWentUp: (player: MovedPlayer) => string
  playerWhoWentDown: (player: MovedPlayer) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    leaderboard: LeaderboardWords
  }
}

const englishWords = {
  you: 'You',
  // Only heard, with a screen reader.
  player({ rank, name, points }: SpokenPlayer) {
    return `${rank}, ${name}, ${points} points`
  },
  playerWhoWentUp({ rank, name, points, places }: MovedPlayer) {
    return `${rank}, ${name}, ${points} points, up ${places}`
  },
  playerWhoWentDown({ rank, name, points, places }: MovedPlayer) {
    return `${rank}, ${name}, ${points} points, down ${places}`
  },
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
    },
    ground: {
      overflow: 'hidden',
      padding: 6,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    window: {
      overflow: 'hidden',
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
    },
    ownRow: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      zIndex: 2,
    },
    ownShadow: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
      boxShadow: '0 0 18px rgba(0, 0, 0, 0.22), 0 0 3px rgba(0, 0, 0, 0.12)',
    },
  })

  return looks
}

prepareLooks(describeLooks)
