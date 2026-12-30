import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type PanResponderGestureState,
  Platform,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import { useWeekSwipe } from '../dates-and-times/week-strip-swipe'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { canUseNativeDriver } from '../device/native-driver'
import { pickImportance } from '../device/screen-reader-reach'
import { scrollsUpAndDown } from '../device/web-touches'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { glideEase } from '../hooks/use-glide'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { followSwipe, readSwipedCard } from '../layout/deep-carousel-places'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Tabs, TabsList, TabsTrigger } from '../navigation/tabs'
import { Text } from '../words-and-labels/text'
import type { Match } from './match-score-rules'
import {
  englishMatchScoreWords,
  type MatchScoreWords,
} from './match-score-words'
import {
  BracketLines,
  COLUMN_GAP,
  LevelLine,
  UprightLine,
} from './tournament-bracket-lines'
import { BracketMatch, type Down } from './tournament-bracket-match'
import {
  type BracketRound,
  countShownRows,
  findCurrentRound,
  hasTeam,
  leadsToNextRound,
  type MatchPlace,
  placeSemiFinalLosers,
  placeWinners,
  readColumns,
  readMatchMiddle,
} from './tournament-bracket-rules'
import {
  englishTournamentBracketWords,
  type TournamentBracketWords,
  writeRoundName,
  writeUnknownTeams,
} from './tournament-bracket-words'

export type {
  Match,
  MatchPart,
  MatchPoints,
  MatchShootout,
  MatchSide,
  MatchStatus,
  MatchTeam,
} from './match-score-rules'
export type { BracketRound } from './tournament-bracket-rules'
export { createBracket, placeWinners } from './tournament-bracket-rules'

interface TournamentBracketProps {
  // Such as "Summer cup".
  label: string
  // From the first round to the final.
  rounds: readonly BracketRound[]
  thirdPlaceMatch?: Match
  // This team and its way through the tournament stand out.
  followedTeamId?: string
  // The round that is shown first, counted from 0. Without one it is the round
  // that is being played.
  round?: number
  defaultRound?: number
  onRoundChange?: (round: number) => void
  onMatchPress?: (matchId: string) => void
  locale?: string
  words?: SomeWords<TournamentBracketWords>
  matchWords?: SomeWords<MatchScoreWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function TournamentBracket({
  label,
  rounds: passedRounds,
  thirdPlaceMatch: passedThirdPlaceMatch,
  followedTeamId,
  round: passedRound,
  defaultRound,
  onRoundChange,
  onMatchPress,
  locale: passedLocale,
  words: passedWords,
  matchWords: passedMatchWords,
  style,
  entrance,
}: TournamentBracketProps) {
  const styles = useStyles(createStyles)
  const words = useWords(
    'tournamentBracket',
    englishTournamentBracketWords,
    passedWords,
  )
  const matchWords = useWords(
    'matchScore',
    englishMatchScoreWords,
    passedMatchWords,
  )
  const locale = useLocale(passedLocale)
  const vibrate = useVibration()
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const { fontScale } = useWindowDimensions()
  const [frameWidth, setFrameWidth] = useState<number | null>(null)
  const [isPulled, setIsPulled] = useState(false)

  const rounds = useMemo(
    function fillRounds() {
      return placeWinners(passedRounds)
    },
    [passedRounds],
  )

  const [ownRound, changeRound] = useOwnValue<number | null, number>(
    passedRound,
    defaultRound ?? null,
    onRoundChange,
  )
  const [startRound, setStartRound] = useState<number | null>(null)
  const askedRound = ownRound ?? startRound ?? findCurrentRound(rounds)

  // Matches can come later than the page. From then on only a person turns the
  // rounds, or the last result of a round would take it away from them.
  if (startRound == null && rounds.length > 0) {
    setStartRound(askedRound)
  }

  const { columnWidth, wholeRounds } = readColumns(
    frameWidth ?? USUAL_FRAME_WIDTH,
    rounds.length,
  )
  const lastRound = Math.max(rounds.length - wholeRounds, 0)
  const openRound = Math.min(Math.max(askedRound, 0), lastRound)
  const matchHeight = MATCH_HEIGHT * fontScale
  const rowHeight = matchHeight + ROW_GAP
  const matchWidth = columnWidth - COLUMN_GAP

  // Which round stands at the start: 0.5 is halfway to the second one.
  const place = useAnimatedValue(openRound)
  const swipeStart = useRef(openRound)
  const isSwiping = useRef(false)

  let forward = -1

  if (isRightToLeft) {
    forward = 1
  }

  let thirdPlaceMatch: Match | null = null

  if (passedThirdPlaceMatch != null) {
    thirdPlaceMatch = placeSemiFinalLosers(passedThirdPlaceMatch, rounds)
  }

  function readHeight(round: number): number {
    let shownRounds = wholeRounds

    // The next round that looks in from the side also needs its room.
    if (rounds.length > wholeRounds) {
      shownRounds += 1
    }

    let rows = countShownRows({ rounds, openRound: round, shownRounds })
    const isFinalShown = round + shownRounds >= rounds.length

    if (isFinalShown && thirdPlaceMatch != null) {
      const finalMiddle = readMiddle(rounds.length - 1, 0, round)

      rows = Math.max(rows, finalMiddle + ROWS_TO_THIRD_PLACE + 0.5)
    }

    return rows * rowHeight - ROW_GAP
  }

  function readMiddle(round: number, match: number, open: number): number {
    return readMatchMiddle({ rounds, round, match, openRound: open })
  }

  let handlePress: ((matchId: string) => void) | undefined

  if (onMatchPress != null) {
    handlePress = pressMatch
  }

  let height = readHeight(openRound)

  // The round before is higher, and a finger already pulls it in.
  if (isPulled && openRound > 0) {
    height = Math.max(height, readHeight(openRound - 1))
  }

  const shownHeight = useAnimatedValue(height)

  useEffect(
    function glideToRound() {
      const gliding = Animated.timing(place, {
        toValue: openRound,
        duration: TURN_MILLISECONDS * timeScale,
        easing: glideEase,
        useNativeDriver: canUseNativeDriver(),
      })

      gliding.start()

      return function stopGliding() {
        gliding.stop()
      }
    },
    [openRound, place, timeScale],
  )

  useEffect(
    function followHeight() {
      const growing = Animated.timing(shownHeight, {
        toValue: height,
        duration: TURN_MILLISECONDS * timeScale,
        easing: glideEase,
        useNativeDriver: false,
      })

      growing.start()

      return function stopGrowing() {
        growing.stop()
      }
    },
    [height, shownHeight, timeScale],
  )

  function turnTo(round: number) {
    if (round != openRound) {
      vibrate('tick')
      changeRound(round)
    }

    // Back to where it was: also when the app keeps its own round.
    if (round == openRound || passedRound != null) {
      Animated.timing(place, {
        toValue: openRound,
        duration: TURN_MILLISECONDS * timeScale,
        easing: glideEase,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    }
  }

  function countRounds(distance: number): number {
    return (distance * forward) / columnWidth
  }

  function startSwipe() {
    swipeStart.current = openRound
    isSwiping.current = true
    setIsPulled(true)
  }

  function followFinger(distance: number) {
    place.setValue(
      followSwipe({
        startNumber: swipeStart.current,
        movedCards: countRounds(distance),
        cardCount: lastRound + 1,
      }),
    )
  }

  function forgetSwipe() {
    isSwiping.current = false
  }

  function letGo() {
    // A mouse also clicks as it lets go, before this timer runs.
    setTimeout(forgetSwipe, 0)
    setIsPulled(false)
  }

  function pressMatch(matchId: string) {
    // The end of a swipe is not a press.
    if (isSwiping.current == false) {
      onMatchPress?.(matchId)
    }
  }

  function finishSwipe({ dx, vx }: PanResponderGestureState) {
    letGo()
    turnTo(
      readSwipedCard({
        startNumber: swipeStart.current,
        movedCards: countRounds(dx),
        speed: countRounds(vx * 1000),
        cardCount: lastRound + 1,
      }),
    )
  }

  function cancelSwipe() {
    letGo()
    turnTo(openRound)
  }

  const swipeHandlers = useWeekSwipe({
    onStart: startSwipe,
    onPull: followFinger,
    onLetGo: finishSwipe,
    onCancel: cancelSwipe,
  })

  function rememberWidth(event: LayoutChangeEvent) {
    setFrameWidth(event.nativeEvent.layout.width)
  }

  function chooseRound(tab: string) {
    turnTo(Math.min(Number(tab), lastRound))
  }

  // One amount for every round that can be open, and the bracket moves between
  // them.
  function moveAlong(readAmount: (open: number) => number): Down {
    if (lastRound == 0) {
      return readAmount(0)
    }

    const openRounds = Array.from(rounds.keys()).slice(0, lastRound + 1)

    return place.interpolate({
      inputRange: openRounds,
      outputRange: openRounds.map(readAmount),
      extrapolate: 'clamp',
    })
  }

  function moveDown({ round, match }: MatchPlace, rowsFurther = 0): Down {
    return moveAlong(function readDown(open) {
      const rows = readMiddle(round, match, open) + rowsFurther

      return rows * rowHeight - ROW_GAP / 2
    })
  }

  if (rounds.length == 0) {
    return (
      <Entrance preset={entrance} style={[styles.bracket, style]}>
        <Text style={styles.emptyLine}>{words.noMatches}</Text>
      </Entrance>
    )
  }

  function drawMatch(match: Match, matchPlace: MatchPlace) {
    const isFinal =
      matchPlace.round == rounds.length - 1 &&
      rounds[matchPlace.round]?.matches.length == 1

    return (
      <BracketMatch
        down={moveDown(matchPlace)}
        followedTeamId={followedTeamId}
        hasCup={isFinal}
        height={matchHeight}
        key={match.id}
        locale={locale}
        match={match}
        unknownTeams={writeUnknownTeams({
          ...matchPlace,
          rounds,
          words,
          unknownTeam: matchWords.unknownTeam,
        })}
        width={matchWidth}
        words={matchWords}
        onPress={handlePress}
      />
    )
  }

  // The lines from the two matches before to this one.
  function drawLines(matchPlace: MatchPlace) {
    const { round, match } = matchPlace
    const roundBefore = rounds[round - 1]
    const isFollowed = hasTeam(rounds[round]?.matches[match], followedTeamId)
    const placesBefore = [match * 2, match * 2 + 1]

    return (
      <View key={match}>
        <LevelLine
          down={moveDown(matchPlace)}
          end="to-match"
          isFollowed={isFollowed}
          matchWidth={matchWidth}
        />
        {placesBefore.map(function drawLineFrom(placeBefore) {
          const isFollowedHere =
            isFollowed &&
            hasTeam(roundBefore?.matches[placeBefore], followedTeamId)

          return (
            <UprightLine
              down={moveAlong(function readLineMiddle(open) {
                const from = readMiddle(round - 1, placeBefore, open)
                const to = readMiddle(round, match, open)

                return ((from + to) / 2) * rowHeight - ROW_GAP / 2
              })}
              isFollowed={isFollowedHere}
              key={placeBefore}
              rowHeight={rowHeight}
              stretch={moveAlong(function readStretch(open) {
                const from = readMiddle(round - 1, placeBefore, open)
                const to = readMiddle(round, match, open)

                return Math.abs(from - to)
              })}
            />
          )
        })}
      </View>
    )
  }

  function drawRound(bracketRound: BracketRound, round: number) {
    const roundName = writeRoundName(bracketRound, words)
    const isShown = round >= openRound && round < openRound + wholeRounds
    const isLinkedBefore = leadsToNextRound(rounds[round - 1], bracketRound)
    const isLinkedAfter = leadsToNextRound(bracketRound, rounds[round + 1])
    const isLastRound = round == rounds.length - 1

    return (
      <View
        accessibilityElementsHidden={isShown == false}
        accessibilityLabel={roundName}
        aria-hidden={isShown == false}
        importantForAccessibility={pickImportance(isShown == false)}
        inert={isShown == false}
        key={round}
        role="list"
        style={[
          styles.round,
          { start: round * columnWidth, width: columnWidth },
        ]}
      >
        <BracketLines>
          {isLinkedAfter &&
            bracketRound.matches.map(function drawWayOut(match, matchNumber) {
              const nextMatch =
                rounds[round + 1]?.matches[Math.floor(matchNumber / 2)]

              return (
                <LevelLine
                  down={moveDown({ round, match: matchNumber })}
                  end="from-match"
                  isFollowed={
                    hasTeam(match, followedTeamId) &&
                    hasTeam(nextMatch, followedTeamId)
                  }
                  key={match.id}
                  matchWidth={matchWidth}
                />
              )
            })}
          {isLinkedBefore &&
            bracketRound.matches.map(function drawWayIn(_, match) {
              return drawLines({ round, match })
            })}
        </BracketLines>

        {bracketRound.matches.map(function placeMatch(match, matchNumber) {
          return drawMatch(match, { round, match: matchNumber })
        })}

        {isLastRound && thirdPlaceMatch != null && (
          <BracketMatch
            down={moveDown({ round, match: 0 }, ROWS_TO_THIRD_PLACE)}
            followedTeamId={followedTeamId}
            hasCup={false}
            height={matchHeight}
            locale={locale}
            match={thirdPlaceMatch}
            title={words.thirdPlace}
            unknownTeams={{
              home: matchWords.unknownTeam,
              away: matchWords.unknownTeam,
            }}
            width={matchWidth}
            words={matchWords}
            onPress={handlePress}
          />
        )}
      </View>
    )
  }

  const across = Animated.multiply(place, columnWidth * forward)

  return (
    <Entrance preset={entrance} style={[styles.bracket, style]}>
      <View
        accessibilityLabel={label}
        role="group"
        style={[styles.bracket, frameWidth == null && styles.unseen]}
        onLayout={rememberWidth}
      >
        {lastRound > 0 && (
          <Tabs
            entrance="none"
            value={String(openRound)}
            onValueChange={chooseRound}
          >
            <TabsList>
              {rounds.slice(0, lastRound + 1).map(function nameTab(round, tab) {
                return (
                  // biome-ignore lint/suspicious/noArrayIndexKey: a round is its place
                  <TabsTrigger key={tab} value={String(tab)}>
                    {writeRoundName(round, words)}
                  </TabsTrigger>
                )
              })}
            </TabsList>
          </Tabs>
        )}

        <View
          {...(lastRound > 0 && swipeHandlers)}
          style={[styles.window, scrollsUpAndDown]}
        >
          <Animated.View
            style={[styles.track, { transform: [{ translateX: across }] }]}
          >
            {wholeRounds > 1 && (
              // In a browser the list itself has the name of its round.
              <View aria-hidden={Platform.OS == 'web'} style={styles.names}>
                {rounds.map(function nameRound(round, number) {
                  return (
                    <Text
                      // biome-ignore lint/suspicious/noArrayIndexKey: a round is its place
                      key={number}
                      numberOfLines={1}
                      style={[styles.roundName, { width: columnWidth }]}
                    >
                      {writeRoundName(round, words)}
                    </Text>
                  )
                })}
              </View>
            )}

            <Animated.View style={{ height: shownHeight }}>
              {rounds.map(drawRound)}
            </Animated.View>
          </Animated.View>
        </View>
      </View>
    </Entrance>
  )
}

const USUAL_FRAME_WIDTH = 340
const TURN_MILLISECONDS = 420
// Two teams of 28, one line for the state and the space around them.
const MATCH_HEIGHT = 90
const ROW_GAP = 14
// Its title stands in the space above it.
const ROWS_TO_THIRD_PLACE = 1.3

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bracket: {
      width: '100%',
      gap: 14,
    },
    unseen: {
      opacity: 0,
    },
    window: {
      overflow: 'hidden',
    },
    track: {
      gap: 10,
    },
    names: {
      flexDirection: 'row',
    },
    roundName: {
      flexShrink: 0,
      paddingEnd: COLUMN_GAP,
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
    },
    round: {
      position: 'absolute',
      top: 0,
      bottom: 0,
    },
    emptyLine: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

prepareStyles(createStyles)
