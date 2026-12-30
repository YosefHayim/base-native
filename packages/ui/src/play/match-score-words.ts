import {
  countKicks,
  type Match,
  type MatchPart,
  type MatchTeam,
  readShownScore,
  readWinner,
} from './match-score-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    matchScore: MatchScoreWords
  }
}

// Words in braces become the real name, number or time.
export interface MatchScoreWords {
  unknownTeam: string
  live: string
  lastKnown: string
  break: string
  finished: string
  extraTime: string
  walkover: string
  retired: string
  shootout: string
  postponed: string
  newTime: string
  cancelled: string
  stopped: string
  bye: string
  noTime: string
  teams: string
  teamWithScore: string
  part: string
  winner: string
}

export const englishMatchScoreWords = {
  unknownTeam: 'To be decided',
  live: 'Live',
  // The connection is lost, so the score may be old.
  lastKnown: 'Last known score',
  break: 'Break',
  finished: 'Finished',
  extraTime: 'After extra time',
  walkover: 'Walkover',
  retired: 'Retired',
  shootout: '{home}–{away} on penalties',
  postponed: 'Postponed',
  newTime: 'Postponed to {time}',
  cancelled: 'Cancelled',
  stopped: 'Stopped',
  bye: 'Goes on without a game',
  noTime: 'Time not set',
  // Only heard, with a screen reader.
  teams: '{home} against {away}',
  teamWithScore: '{team} {points}',
  part: '{part}, {home} to {away}',
  winner: '{team} won',
}

interface MatchToWrite {
  match: Match
  words: MatchScoreWords
  locale: string | undefined
  isConnected: boolean
}

interface StartTime {
  day: string
  time: string
}

export function writeStart(
  startsAt: Date,
  locale: string | undefined,
): StartTime {
  return {
    day: startsAt.toLocaleDateString(locale, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      numberingSystem: 'latn',
    }),
    time: startsAt.toLocaleTimeString(locale, {
      hour: 'numeric',
      minute: '2-digit',
      numberingSystem: 'latn',
    }),
  }
}

// One short line for every state of a match, so nobody has to guess why there
// is no score.
export function writeStatus({
  match,
  words,
  locale,
  isConnected,
}: MatchToWrite): string {
  const { status, startsAt, clock, ending, shootout } = match
  let start: string | null = null

  if (startsAt != null) {
    const { day, time } = writeStart(startsAt, locale)

    start = `${day}, ${time}`
  }

  if (isConnected == false && (status == 'live' || status == 'break')) {
    return words.lastKnown
  }

  // While they still take their kicks too: the clock has stopped by then.
  if (
    shootout != null &&
    status != 'stopped' &&
    readShownScore(match) != null
  ) {
    return words.shootout
      .replace('{home}', writePoints(countKicks(shootout.home), locale))
      .replace('{away}', writePoints(countKicks(shootout.away), locale))
  }

  switch (status) {
    case 'scheduled':
      return start ?? words.noTime

    case 'live':
      return clock ?? words.live

    case 'break':
      return clock ?? words.break

    case 'finished':
      return writeEnding(ending, words)

    case 'postponed':
      if (start == null) {
        return words.postponed
      }

      return words.newTime.replace('{time}', start)

    case 'cancelled':
      return words.cancelled

    case 'stopped':
      return words.stopped

    case 'bye':
      return words.bye
  }
}

function writeEnding(ending: Match['ending'], words: MatchScoreWords): string {
  switch (ending) {
    case 'extra-time':
      return words.extraTime

    case 'walkover':
      return words.walkover

    case 'retired':
      return words.retired

    case undefined:
      return words.finished
  }
}

// 1,204 runs in one country are 1.204 in another.
export function writePoints(points: number, locale: string | undefined) {
  if (Number.isFinite(points) == false) {
    return '–'
  }

  return points.toLocaleString(locale, { numberingSystem: 'latn' })
}

export interface UnknownTeams {
  home: string
  away: string
}

export function pickTeamName(
  team: MatchTeam | null,
  isNarrow: boolean,
  unknownTeam: string,
): string {
  if (isNarrow && team?.shortName != null && team.shortName != '') {
    return team.shortName
  }

  return readTeamName(team, unknownTeam)
}

export function readTeamName(team: MatchTeam | null, unknown: string): string {
  if (team == null) {
    return unknown
  }

  return team.name
}

interface MatchToSay extends MatchToWrite {
  unknownTeams: UnknownTeams
}

// "Harbor City 2, Kestrels 1", which is also what is said after a goal.
export function writeSpokenScore({
  match,
  words,
  unknownTeams,
}: Omit<MatchToSay, 'locale' | 'isConnected'>): string {
  const home = readTeamName(match.home, unknownTeams.home)
  const away = readTeamName(match.away, unknownTeams.away)
  const score = readShownScore(match)

  if (match.status == 'bye') {
    return readTeamName(match.home ?? match.away, unknownTeams.home)
  }

  if (score == null) {
    return words.teams.replace('{home}', home).replace('{away}', away)
  }

  const homeScore = words.teamWithScore
    .replace('{team}', home)
    .replace('{points}', String(score.home))
  const awayScore = words.teamWithScore
    .replace('{team}', away)
    .replace('{points}', String(score.away))

  return `${homeScore}, ${awayScore}`
}

// The whole match in one sentence for a screen reader.
export function writeSpokenMatch(matchToSay: MatchToSay): string {
  const { match, words, unknownTeams, isConnected } = matchToSay
  const spokenParts = [writeSpokenScore(matchToSay), writeStatus(matchToSay)]
  const winningSide = readWinner(match)

  const saysMoreThanLive = match.clock != null || match.shootout != null

  if (match.status == 'live' && saysMoreThanLive && isConnected) {
    spokenParts.push(words.live)
  }

  if (winningSide != null && match.status == 'finished') {
    const winner = readTeamName(match[winningSide], unknownTeams[winningSide])

    spokenParts.push(words.winner.replace('{team}', winner))
  }

  // Without a score the parts aren't drawn either.
  if (readShownScore(match) == null) {
    return spokenParts.join(', ')
  }

  for (const [place, part] of (match.parts ?? []).entries()) {
    spokenParts.push(
      words.part
        .replace('{part}', readPartLabel(part, place))
        .replace('{home}', String(part.home))
        .replace('{away}', String(part.away)),
    )
  }

  return spokenParts.join(', ')
}

export function readPartLabel({ label }: MatchPart, place: number): string {
  return label ?? String(place + 1)
}
