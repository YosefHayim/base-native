import { StyleSheet, useWindowDimensions, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { TrophyIcon } from '../../icons/single/trophy-glyph'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import {
  listPartsInRow,
  type Match,
  type MatchPart,
  type MatchSide,
  type MatchTeam,
  pickTeamInk,
  readPartWidth,
  readShownScore,
  readTeamColor,
  readTeamLetters,
  readWinner,
} from './rules'
import { pickTeamName, type UnknownTeams, writePoints } from './words'

interface TeamBadgeProps {
  team: MatchTeam | null
  side: number
}

// The app's own badge, or the letters of the team on its color. A team that
// nobody knows yet is an empty place.
export function TeamBadge({ team, side }: TeamBadgeProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const round = { width: side, height: side, borderRadius: side / 2 }

  if (team == null) {
    return <View style={[styles.badge, styles.emptyBadge, round]} />
  }

  if (team.picture != null) {
    return <View style={[styles.badge, round]}>{team.picture}</View>
  }

  const color = readTeamColor(team.color)
  let plate = design.secondary
  let ink = design.foreground

  if (color != null) {
    plate = color
    ink = pickTeamInk(color)
  }

  return (
    <View
      style={[
        styles.badge,
        styles.letterBadge,
        round,
        { backgroundColor: plate },
      ]}
    >
      <Text
        // The letters belong to the badge, which keeps its size.
        allowFontScaling={false}
        numberOfLines={1}
        style={[styles.letters, { color: ink, fontSize: side * LETTER_SHARE }]}
      >
        {readTeamLetters(team)}
      </Text>
    </View>
  )
}

interface TeamLinesProps {
  match: Match
  unknownTeams: UnknownTeams
  // The team that somebody follows.
  followedTeamId?: string | undefined
  // The cup beside the winner of a final.
  hasCup?: boolean
  // Short names, where there is no room for the long ones.
  isNarrow?: boolean
  locale: string | undefined
}

// Two teams below each other, for a list and for a tournament.
export function TeamLines({ match, ...lineSettings }: TeamLinesProps) {
  const styles = useStyles(createStyles)

  // Without an opponent there is one line, and not an empty place.
  if (match.status == 'bye') {
    let onlySide: MatchSide = 'home'

    if (match.home == null) {
      onlySide = 'away'
    }

    return (
      <View style={styles.lines}>
        <TeamLine {...lineSettings} match={match} side={onlySide} />
      </View>
    )
  }

  return (
    <View style={styles.lines}>
      <TeamLine {...lineSettings} match={match} side="home" />
      <TeamLine {...lineSettings} match={match} side="away" />
    </View>
  )
}

interface TeamLineProps extends TeamLinesProps {
  side: MatchSide
}

function TeamLine({
  match,
  side,
  unknownTeams,
  followedTeamId,
  hasCup = false,
  isNarrow = false,
  locale,
}: TeamLineProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const team = match[side]
  const score = readShownScore(match)
  const parts = listPartsInRow(match)
  const winner = readWinner(match)
  const hasWon = winner == side && match.status == 'finished'
  const hasLost = winner != null && winner != side
  const isFollowed = team != null && team.id == followedTeamId

  return (
    <View style={styles.line}>
      <TeamBadge side={LINE_BADGE_SIDE} team={team} />

      <View style={styles.nameRoom}>
        <Text
          numberOfLines={1}
          style={[
            styles.lineName,
            (hasLost || team == null) && styles.quiet,
            (hasWon || isFollowed) && styles.strong,
          ]}
        >
          {pickTeamName(team, isNarrow, unknownTeams[side])}
        </Text>
        {team?.seed != null && (
          <Text style={styles.seed}>{writePoints(team.seed, locale)}</Text>
        )}
      </View>

      {hasWon && hasCup && (
        <TrophyIcon color={design.primaryInk} height={16} width={16} />
      )}

      {parts.map(function drawPart(part, place) {
        return (
          <PartPoints
            // biome-ignore lint/suspicious/noArrayIndexKey: a set is its place
            key={place}
            locale={locale}
            part={part}
            side={side}
          />
        )
      })}

      {score != null && parts.length == 0 && (
        <MovingNumber
          style={[
            styles.lineScore,
            hasLost && styles.quiet,
            hasWon && styles.strong,
          ]}
          usualEffect="roll"
        >
          {writePoints(score[side], locale)}
        </MovingNumber>
      )}
    </View>
  )
}

interface PartPointsProps {
  part: MatchPart
  side: MatchSide
  locale: string | undefined
}

// The points of one set. As on a tennis board, the loser of a tie-break shows
// its points beside the set.
export function PartPoints({ part, side, locale }: PartPointsProps) {
  const styles = useStyles(createStyles)
  const { fontScale } = useWindowDimensions()
  const width = readPartWidth(part) * Math.max(1, fontScale)
  let otherSide: MatchSide = 'home'

  if (side == 'home') {
    otherSide = 'away'
  }

  const isAhead = part[side] > part[otherSide]
  const hasLostTieBreak =
    part.tieBreak != null && part.tieBreak[side] < part.tieBreak[otherSide]

  return (
    <View style={[styles.part, { width }]}>
      <Text
        numberOfLines={1}
        style={[styles.partPoints, isAhead && styles.strong]}
      >
        {writePoints(part[side], locale)}
      </Text>
      {hasLostTieBreak && (
        <Text style={styles.tieBreak}>
          {writePoints(part.tieBreak?.[side] ?? 0, locale)}
        </Text>
      )}
    </View>
  )
}

export const LINE_HEIGHT = 28
const LINE_BADGE_SIDE = 20
const LETTER_SHARE = 0.36

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    badge: {
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    // A dark color would disappear on a dark page.
    letterBadge: {
      borderWidth: 1,
      borderColor: design.border,
    },
    emptyBadge: {
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: design.emptyControl,
    },
    letters: {
      fontWeight: '700',
      letterSpacing: -0.2,
      textAlign: 'center',
    },
    lines: {
      flexShrink: 1,
      flexGrow: 1,
      minWidth: 0,
    },
    line: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      minHeight: LINE_HEIGHT,
    },
    nameRoom: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 5,
      minWidth: 0,
    },
    lineName: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    seed: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 3,
      fontVariant: ['tabular-nums'],
    },
    lineScore: {
      minWidth: 28,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      textAlign: 'center',
    },
    quiet: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    strong: {
      color: design.foreground,
      fontWeight: '700',
    },
    part: {
      flexDirection: 'row',
      justifyContent: 'center',
    },
    partPoints: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    // Beside the points, which stay in the middle of their column.
    tieBreak: {
      position: 'absolute',
      top: 0,
      end: -1,
      color: design.mutedForeground,
      fontSize: design.labelSize - 5,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
