import { StyleSheet, useWindowDimensions, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Icon } from '../icons/icon'
import { MovingNumber } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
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
} from './match-score-rules'
import {
  pickTeamName,
  type UnknownTeams,
  writePoints,
} from './match-score-words'

interface TeamBadgeProps {
  team: MatchTeam | null
  side: number
}

// The app's own badge, or the letters of the team on its color. A team that
// nobody knows yet is an empty place.
export function TeamBadge({ team, side }: TeamBadgeProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const round = { width: side, height: side, borderRadius: side / 2 }

  if (team == null) {
    return <View style={[looks.badge, looks.emptyBadge, round]} />
  }

  if (team.picture != null) {
    return <View style={[looks.badge, round]}>{team.picture}</View>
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
        looks.badge,
        looks.letterBadge,
        round,
        { backgroundColor: plate },
      ]}
    >
      <Text
        // The letters belong to the badge, which keeps its size.
        allowFontScaling={false}
        numberOfLines={1}
        style={[looks.letters, { color: ink, fontSize: side * LETTER_SHARE }]}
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
  const looks = useLooks(describeLooks)

  // Without an opponent there is one line, and not an empty place.
  if (match.status == 'bye') {
    let onlySide: MatchSide = 'home'

    if (match.home == null) {
      onlySide = 'away'
    }

    return (
      <View style={looks.lines}>
        <TeamLine {...lineSettings} match={match} side={onlySide} />
      </View>
    )
  }

  return (
    <View style={looks.lines}>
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
  const looks = useLooks(describeLooks)
  const team = match[side]
  const score = readShownScore(match)
  const parts = listPartsInRow(match)
  const winner = readWinner(match)
  const hasWon = winner == side && match.status == 'finished'
  const hasLost = winner != null && winner != side
  const isFollowed = team != null && team.id == followedTeamId

  return (
    <View style={looks.line}>
      <TeamBadge side={LINE_BADGE_SIDE} team={team} />

      <View style={looks.nameRoom}>
        <Text
          numberOfLines={1}
          style={[
            looks.lineName,
            (hasLost || team == null) && looks.quiet,
            (hasWon || isFollowed) && looks.strong,
          ]}
        >
          {pickTeamName(team, isNarrow, unknownTeams[side])}
        </Text>
        {team?.seed != null && (
          <Text style={looks.seed}>{writePoints(team.seed, locale)}</Text>
        )}
      </View>

      {hasWon && hasCup && (
        <Icon color={design.primaryInk} height={16} name="trophy" width={16} />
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
            looks.lineScore,
            hasLost && looks.quiet,
            hasWon && looks.strong,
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
  const looks = useLooks(describeLooks)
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
    <View style={[looks.part, { width }]}>
      <Text
        numberOfLines={1}
        style={[looks.partPoints, isAhead && looks.strong]}
      >
        {writePoints(part[side], locale)}
      </Text>
      {hasLostTieBreak && (
        <Text style={looks.tieBreak}>
          {writePoints(part.tieBreak?.[side] ?? 0, locale)}
        </Text>
      )}
    </View>
  )
}

export const LINE_HEIGHT = 28
const LINE_BADGE_SIDE = 20
const LETTER_SHARE = 0.36

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
