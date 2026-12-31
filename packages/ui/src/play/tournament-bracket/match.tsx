import { Animated, Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import { Text } from '../../words-and-labels/text/text'
import { TeamLines } from '../match-score/lines'
import type { Match } from '../match-score/rules'
import {
  type MatchScoreWords,
  type UnknownTeams,
  writeSpokenMatch,
  writeStatus,
} from '../match-score/words'

// How far down something stands. It moves while the bracket goes to another
// round.
export type Down = number | Animated.AnimatedInterpolation<number>

interface BracketMatchProps {
  match: Match
  down: Down
  height: number
  width: number
  // Above it, such as "Third place".
  title?: string
  hasCup: boolean
  followedTeamId: string | undefined
  unknownTeams: UnknownTeams
  words: MatchScoreWords
  locale: string | undefined
  onPress: ((matchId: string) => void) | undefined
}

export function BracketMatch({
  match,
  down,
  height,
  width,
  title,
  hasCup,
  followedTeamId,
  unknownTeams,
  words,
  locale,
  onPress,
}: BracketMatchProps) {
  const styles = useStyles(createStyles)
  const isBye = match.status == 'bye'
  // "Time not set" under thirty matches says nothing, so the line stays empty.
  const hasNoTime = match.status == 'scheduled' && match.startsAt == null
  const isLive = match.status == 'live'
  const status = writeStatus({ match, words, locale, isConnected: true })
  const spokenMatch = writeSpokenMatch({
    match,
    words,
    locale,
    unknownTeams,
    isConnected: true,
  })
  const spokenParts = [title, spokenMatch].filter(Boolean)

  const face = (
    <>
      <TeamLines
        followedTeamId={followedTeamId}
        hasCup={hasCup}
        locale={locale}
        match={match}
        unknownTeams={unknownTeams}
      />
      <View style={styles.status}>
        {isLive && <View style={styles.liveMark} />}
        {hasNoTime == false && (
          <Text
            numberOfLines={1}
            style={[styles.statusWords, isLive && styles.liveWords]}
          >
            {status}
          </Text>
        )}
      </View>
    </>
  )

  const plateLook = [styles.plate, isBye && styles.byePlate, { height }]

  return (
    <Animated.View
      role="listitem"
      style={[
        styles.place,
        { width, top: -height / 2, transform: [{ translateY: down }] },
      ]}
    >
      {title != null && (
        <Text aria-hidden={true} numberOfLines={1} style={styles.title}>
          {title}
        </Text>
      )}

      {(onPress == null || isBye) && (
        <View
          accessibilityLabel={spokenParts.join(', ')}
          accessible={true}
          role="img"
          style={plateLook}
        >
          {face}
        </View>
      )}

      {onPress != null && isBye == false && (
        <Pressable
          accessibilityLabel={spokenParts.join(', ')}
          accessibilityRole="button"
          onPress={function openMatch() {
            onPress(match.id)
          }}
          style={function pickPlate({ pressed }) {
            return [
              plateLook,
              styles.pressablePlate,
              pressed && styles.pressedPlate,
            ]
          }}
        >
          {face}
        </Pressable>
      )}
    </Animated.View>
  )
}

const LIVE_MARK_SIDE = 6
const TITLE_HEIGHT = 22

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    place: {
      position: 'absolute',
      start: 0,
    },
    title: {
      position: 'absolute',
      top: -TITLE_HEIGHT,
      start: 0,
      end: 0,
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
    },
    plate: {
      justifyContent: 'center',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    // There is no game here, so it is quieter than one.
    byePlate: {
      borderStyle: 'dashed',
    },
    pressablePlate: {
      ...drawInsideRing(design.radiusLarge),
    },
    pressedPlate: {
      backgroundColor: design.accent,
    },
    status: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 18,
    },
    statusWords: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
      fontVariant: ['tabular-nums'],
    },
    liveWords: {
      color: design.foreground,
      fontWeight: '600',
    },
    liveMark: {
      width: LIVE_MARK_SIDE,
      height: LIVE_MARK_SIDE,
      borderRadius: LIVE_MARK_SIDE / 2,
      backgroundColor: design.destructiveInk,
    },
  })

  return styles
}

prepareStyles(createStyles)
