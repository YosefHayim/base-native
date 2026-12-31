import type { Match, MatchTeam } from './match-score-rules'
import type { UnknownTeams } from './match-score-words'
import { type BracketRound, leadsToNextRound } from './tournament-bracket-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    tournamentBracket: TournamentBracketWords
  }
}

// Words in braces become the real name or number.
export interface TournamentBracketWords {
  final: string
  semiFinals: string
  quarterFinals: string
  roundOf: string
  thirdPlace: string
  eitherTeam: string
  noMatches: string
}

export const englishTournamentBracketWords = {
  final: 'Final',
  semiFinals: 'Semi-finals',
  quarterFinals: 'Quarter-finals',
  roundOf: 'Round of {count}',
  thirdPlace: 'Third place',
  // Who can still get this place, such as "HAR or KES".
  eitherTeam: '{home} or {away}',
  noMatches: 'No matches yet',
}

export function writeRoundName(
  { name, matches }: BracketRound,
  words: TournamentBracketWords,
): string {
  if (name != null) {
    return name
  }

  switch (matches.length) {
    case 1:
      return words.final

    case 2:
      return words.semiFinals

    case 4:
      return words.quarterFinals

    default:
      return words.roundOf.replace('{count}', String(matches.length * 2))
  }
}

interface MatchQuestion {
  rounds: readonly BracketRound[]
  round: number
  match: number
  words: TournamentBracketWords
  unknownTeam: string
}

// An empty place says who can still get it, as soon as those two are known.
export function writeUnknownTeams({
  rounds,
  round,
  match,
  words,
  unknownTeam,
}: MatchQuestion): UnknownTeams {
  const roundBefore = rounds[round - 1]

  function writeEitherTeam(matchBefore: Match | undefined): string {
    if (matchBefore?.home == null || matchBefore.away == null) {
      return unknownTeam
    }

    return words.eitherTeam
      .replace('{home}', readShortName(matchBefore.home))
      .replace('{away}', readShortName(matchBefore.away))
  }

  if (
    roundBefore == null ||
    leadsToNextRound(roundBefore, rounds[round]) == false
  ) {
    return { home: unknownTeam, away: unknownTeam }
  }

  return {
    home: writeEitherTeam(roundBefore.matches[match * 2]),
    away: writeEitherTeam(roundBefore.matches[match * 2 + 1]),
  }
}

function readShortName({ shortName, name }: MatchTeam): string {
  return shortName ?? name
}
