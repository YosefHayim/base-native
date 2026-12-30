import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import { TeamBadge, TeamLines } from './match-score-lines'
import { MatchParts, ShootoutKicks } from './match-score-parts'
import { ScoredRing } from './match-score-ring'
import {
  listPartsInRow,
  type Match,
  type MatchPoints,
  type MatchSide,
  pickScoreSize,
  readPartWidth,
  readScoringSide,
  readShownScore,
  readWinner,
  type ScoreSize,
} from './match-score-rules'
import {
  englishMatchScoreWords,
  type MatchScoreWords,
  pickTeamName,
  type UnknownTeams,
  writePoints,
  writeSpokenMatch,
  writeSpokenScore,
  writeStart,
  writeStatus,
} from './match-score-words'

export type {
  Match,
  MatchPart,
  MatchPoints,
  MatchShootout,
  MatchSide,
  MatchStatus,
  MatchTeam,
} from './match-score-rules'
export { readWinner } from './match-score-rules'

export type MatchScoreLayout = 'card' | 'row'

interface MatchScoreProps {
  match: Match
  // Above the teams, such as "Semi-final".
  title?: string
  layout?: MatchScoreLayout
  // False while your app has lost the connection. The score then says that it
  // may be old.
  connected?: boolean
  // A screen reader hears every new score. Turn it off in a long list, and for
  // sports that score every few seconds.
  announcesScore?: boolean
  onPress?: () => void
  locale?: string
  words?: SomeWords<MatchScoreWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface LastScore {
  matchId: string
  score: MatchPoints | null
  // Who scored last, and how often somebody did while this was on the screen.
  scoringSide: MatchSide | null
  goalCount: number
  hasChanged: boolean
}

export function MatchScore({
  match,
  title,
  layout = 'card',
  connected = true,
  announcesScore = true,
  onPress,
  locale: passedLocale,
  words: passedWords,
  style,
  entrance,
}: MatchScoreProps) {
  const styles = useStyles(createStyles)
  const words = useWords('matchScore', englishMatchScoreWords, passedWords)
  const locale = useLocale(passedLocale)
  const score = readShownScore(match)
  const lastScore = useLastScore(match.id, score)
  const unknownTeams = { home: words.unknownTeam, away: words.unknownTeam }
  const spokenMatch = writeSpokenMatch({
    match,
    words,
    locale,
    unknownTeams,
    isConnected: connected,
  })

  const face = (
    <>
      {title != null && (
        <Text
          numberOfLines={1}
          style={[styles.title, layout == 'card' && styles.centered]}
        >
          {title}
        </Text>
      )}

      {layout == 'card' && (
        <ScoreCard
          isConnected={connected}
          lastScore={lastScore}
          locale={locale}
          match={match}
          words={words}
        />
      )}

      {layout == 'row' && (
        <ScoreRow
          isConnected={connected}
          locale={locale}
          match={match}
          unknownTeams={unknownTeams}
          words={words}
        />
      )}
    </>
  )

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      {onPress == null && (
        <View
          accessibilityLabel={spokenMatch}
          accessible={true}
          role="img"
          style={styles.plate}
        >
          {face}
        </View>
      )}

      {onPress != null && (
        <Pressable
          accessibilityLabel={spokenMatch}
          accessibilityRole="button"
          onPress={onPress}
          style={function pickPlate({ pressed }) {
            return [
              styles.plate,
              styles.pressablePlate,
              pressed && styles.pressedPlate,
            ]
          }}
        >
          {face}
        </Pressable>
      )}

      {announcesScore && lastScore.hasChanged && (
        <Announcement
          words={writeSpokenScore({ match, words, unknownTeams })}
        />
      )}
    </Entrance>
  )
}

// Another match in the same place is no goal, so it starts anew.
function useLastScore(matchId: string, score: MatchPoints | null): LastScore {
  const [lastScore, setLastScore] = useState<LastScore>({
    matchId,
    score,
    scoringSide: null,
    goalCount: 0,
    hasChanged: false,
  })

  if (lastScore.matchId != matchId) {
    setLastScore({
      matchId,
      score,
      scoringSide: null,
      goalCount: 0,
      hasChanged: false,
    })

    return lastScore
  }

  const isSameScore =
    lastScore.score?.home == score?.home && lastScore.score?.away == score?.away

  if (isSameScore) {
    return lastScore
  }

  const scoringSide = readScoringSide(lastScore.score, score)
  let { goalCount } = lastScore

  if (scoringSide != null) {
    goalCount += 1
  }

  setLastScore({
    matchId,
    score,
    scoringSide,
    goalCount,
    hasChanged: score != null,
  })

  return lastScore
}

interface MatchFaceProps {
  match: Match
  words: MatchScoreWords
  locale: string | undefined
  isConnected: boolean
}

interface ScoreCardProps extends MatchFaceProps {
  lastScore: LastScore
}

// Below this width the short names of the teams stand in for the long ones.
const NARROW_CARD = 300

// What a badge, the gaps and a name of ten letters need in a row.
const NARROW_LINE = 124
const ROW_STATUS_WIDTH = 90
const PART_GAP = 8

function ScoreCard({ lastScore, ...face }: ScoreCardProps) {
  const styles = useStyles(createStyles)
  const { match, words, locale } = face
  const [width, setWidth] = useState(0)
  const isNarrow = width > 0 && width < NARROW_CARD

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <View style={styles.card} onLayout={rememberWidth}>
      <View style={styles.versus}>
        <TeamColumn
          isNarrow={isNarrow}
          lastScore={lastScore}
          match={match}
          side="home"
          words={words}
        />

        <View style={styles.middle}>
          <ScoreFigures locale={locale} match={match} />
          <StatusLine {...face} showsTime={false} />
        </View>

        <TeamColumn
          isNarrow={isNarrow}
          lastScore={lastScore}
          match={match}
          side="away"
          words={words}
        />
      </View>

      <ShootoutKicks match={match} words={words} />
      <MatchParts locale={locale} match={match} words={words} />
    </View>
  )
}

interface ScoreRowProps extends MatchFaceProps {
  unknownTeams: UnknownTeams
}

function ScoreRow({ unknownTeams, ...face }: ScoreRowProps) {
  const styles = useStyles(createStyles)
  const { match, locale } = face
  const [width, setWidth] = useState(0)
  const { fontScale } = useWindowDimensions()
  let lineRoom = width - ROW_STATUS_WIDTH

  for (const part of listPartsInRow(match)) {
    lineRoom -= PART_GAP + readPartWidth(part) * Math.max(1, fontScale)
  }

  const isNarrow = width > 0 && lineRoom < NARROW_LINE

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <View style={styles.row} onLayout={rememberWidth}>
      <TeamLines
        isNarrow={isNarrow}
        locale={locale}
        match={match}
        unknownTeams={unknownTeams}
      />
      <View style={styles.rowStatus}>
        <StatusLine {...face} showsTime={true} />
      </View>
    </View>
  )
}

interface TeamColumnProps {
  match: Match
  side: MatchSide
  lastScore: LastScore
  isNarrow: boolean
  words: MatchScoreWords
}

function TeamColumn({
  match,
  side,
  lastScore,
  isNarrow,
  words,
}: TeamColumnProps) {
  const styles = useStyles(createStyles)
  const team = match[side]
  const winner = readWinner(match)

  // The other place of a bye stays empty.
  if (team == null && match.status == 'bye') {
    return <View style={styles.team} />
  }

  return (
    <View style={styles.team}>
      <View>
        {lastScore.scoringSide == side && (
          <ScoredRing key={lastScore.goalCount} side={BADGE_SIDE} />
        )}
        <TeamBadge side={BADGE_SIDE} team={team} />
      </View>

      <Text
        numberOfLines={2}
        style={[
          styles.teamName,
          team == null && styles.quietName,
          winner == side && styles.winnerName,
        ]}
      >
        {pickTeamName(team, isNarrow, words.unknownTeam)}
      </Text>
    </View>
  )
}

interface ScoreFiguresProps {
  match: Match
  locale: string | undefined
}

// The score, or the time while there is none yet.
function ScoreFigures({ match, locale }: ScoreFiguresProps) {
  const styles = useStyles(createStyles)
  const score = readShownScore(match)
  const winner = readWinner(match)

  if (score == null) {
    let figure = '–'

    if (match.status == 'scheduled' && match.startsAt != null) {
      figure = writeStart(match.startsAt, locale).time
    }

    return (
      <View style={styles.figures}>
        <Text numberOfLines={1} style={styles.time}>
          {figure}
        </Text>
      </View>
    )
  }

  const sizeLook = pickSizeLook(pickScoreSize(score), styles)

  return (
    <View style={styles.figures}>
      <MovingNumber
        style={[
          styles.figure,
          sizeLook,
          winner == 'away' && styles.quietFigure,
        ]}
        usualEffect="roll"
      >
        {writePoints(score.home, locale)}
      </MovingNumber>
      <Text style={styles.dash}>–</Text>
      <MovingNumber
        style={[
          styles.figure,
          sizeLook,
          winner == 'home' && styles.quietFigure,
        ]}
        usualEffect="roll"
      >
        {writePoints(score.away, locale)}
      </MovingNumber>
    </View>
  )
}

function pickSizeLook(size: ScoreSize, styles: Styles) {
  switch (size) {
    case 'large':
      return styles.largeFigure

    case 'medium':
      return styles.mediumFigure

    case 'small':
      return styles.smallFigure
  }
}

interface StatusLineProps extends MatchFaceProps {
  // False in a card, where the time already stands in the place of the score.
  showsTime: boolean
}

// A full dot is live, and an empty ring has lost the connection, so the state
// needs no color.
function StatusLine({
  match,
  words,
  locale,
  isConnected,
  showsTime,
}: StatusLineProps) {
  const styles = useStyles(createStyles)
  const isLive = match.status == 'live'
  let line = writeStatus({ match, words, locale, isConnected })

  if (
    showsTime == false &&
    match.status == 'scheduled' &&
    match.startsAt != null
  ) {
    line = writeStart(match.startsAt, locale).day
  }

  return (
    <View style={styles.status}>
      {isLive && (
        <View
          style={[styles.liveMark, isConnected == false && styles.lostMark]}
        />
      )}
      <Text style={[styles.statusWords, isLive && styles.liveWords]}>
        {line}
      </Text>
    </View>
  )
}

const BADGE_SIDE = 52
const LIVE_MARK_SIDE = 7

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
    },
    plate: {
      gap: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    pressablePlate: {
      ...drawInsideRing(design.radiusExtraLarge),
    },
    pressedPlate: {
      backgroundColor: design.accent,
    },
    title: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
    },
    centered: {
      textAlign: 'center',
    },
    card: {
      gap: 14,
    },
    versus: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
    },
    team: {
      flex: 1,
      flexBasis: 0,
      alignItems: 'center',
      gap: 8,
      minWidth: 0,
    },
    teamName: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: design.labelSize * 1.3,
      textAlign: 'center',
    },
    quietName: {
      color: design.mutedForeground,
    },
    winnerName: {
      fontWeight: '700',
    },
    middle: {
      flexShrink: 0,
      maxWidth: '50%',
      alignItems: 'center',
      gap: 8,
    },
    // As high as the badges, so all three stand on one line.
    figures: {
      minHeight: BADGE_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    figure: {
      color: design.foreground,
      fontVariant: ['tabular-nums'],
      fontWeight: '700',
      textAlign: 'center',
    },
    largeFigure: {
      minWidth: 32,
      fontSize: 44,
      letterSpacing: -1,
      lineHeight: 52,
    },
    mediumFigure: {
      fontSize: 34,
      letterSpacing: -0.8,
      lineHeight: 42,
    },
    smallFigure: {
      fontSize: 24,
      letterSpacing: -0.5,
      lineHeight: 32,
    },
    quietFigure: {
      color: design.mutedForeground,
    },
    dash: {
      color: design.mutedForeground,
      fontSize: design.titleSize,
    },
    time: {
      color: design.foreground,
      fontSize: 24,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.5,
    },
    status: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    statusWords: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    liveWords: {
      color: design.foreground,
      fontWeight: '600',
    },
    liveMark: {
      width: LIVE_MARK_SIDE,
      height: LIVE_MARK_SIDE,
      borderWidth: 1.5,
      borderColor: design.destructiveInk,
      borderRadius: LIVE_MARK_SIDE / 2,
      backgroundColor: design.destructiveInk,
    },
    lostMark: {
      borderColor: design.mutedForeground,
      backgroundColor: design.transparent,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    rowStatus: {
      width: ROW_STATUS_WIDTH,
      paddingStart: 12,
      borderStartWidth: 1,
      borderStartColor: design.border,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

prepareStyles(createStyles)
