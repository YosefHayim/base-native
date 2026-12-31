import { type Match, type MatchTeam, readWinner } from '../match-score/rules'

export interface BracketRound {
  // Such as "Group finals". Without one it is named after its size.
  name?: string
  // From the top to the bottom. The winners of the first two meet in the first
  // match of the next round.
  matches: readonly Match[]
}

// 1 meets 8, 4 meets 5, 2 meets 7 and 3 meets 6, so the best two can only meet
// in the final.
export function listSeedOrder(placeCount: number): number[] {
  let seeds = [1]

  while (seeds.length < placeCount) {
    const seedSum = seeds.length * 2 + 1

    seeds = seeds.flatMap(function addOpponent(seed) {
      return [seed, seedSum - seed]
    })
  }

  return seeds
}

function countPlaces(teamCount: number): number {
  let placeCount = 2

  while (placeCount < teamCount) {
    placeCount *= 2
  }

  return placeCount
}

// A whole tournament from a list of teams, the strongest one first. With a
// number of teams that doesn't fill the first round, the strongest go on
// without a game.
export function createBracket(teams: readonly MatchTeam[]): BracketRound[] {
  if (teams.length < 2) {
    return []
  }

  const placeCount = countPlaces(teams.length)
  const teamsInOrder = listSeedOrder(placeCount).map(function readTeam(seed) {
    const team = teams[seed - 1]

    if (team == null) {
      return null
    }

    return { ...team, seed: team.seed ?? seed }
  })

  const rounds: BracketRound[] = []
  let matchCount = placeCount / 2

  while (matchCount >= 1) {
    const roundNumber = rounds.length + 1

    const matches = Array.from(
      { length: matchCount },
      function createMatch(_, place): Match {
        const emptyMatch: Match = {
          id: `round-${roundNumber}-match-${place + 1}`,
          home: null,
          away: null,
          status: 'scheduled',
        }

        if (roundNumber > 1) {
          return emptyMatch
        }

        const home = teamsInOrder[place * 2] ?? null
        const away = teamsInOrder[place * 2 + 1] ?? null

        if (home == null || away == null) {
          return { ...emptyMatch, home, away, status: 'bye' }
        }

        return { ...emptyMatch, home, away }
      },
    )

    rounds.push({ matches })
    matchCount /= 2
  }

  return rounds
}

// Two matches lead to one in the next round. In other rounds, such as a first
// one for only a few teams, nobody can tell who meets whom.
export function leadsToNextRound(
  round: BracketRound | undefined,
  nextRound: BracketRound | undefined,
): boolean {
  if (round == null || nextRound == null) {
    return false
  }

  return round.matches.length == nextRound.matches.length * 2
}

// Winners go on by themselves, so a corrected result also corrects the rounds
// after it. A team that the app wrote into a match always stays there.
export function placeWinners(rounds: readonly BracketRound[]): BracketRound[] {
  const filledRounds: BracketRound[] = []

  for (const round of rounds) {
    const roundBefore = filledRounds.at(-1)

    if (roundBefore == null || leadsToNextRound(roundBefore, round) == false) {
      filledRounds.push(round)
      continue
    }

    const matches = round.matches.map(function fillMatch(match, place) {
      const winnerAbove = findWinner(roundBefore.matches[place * 2])
      const winnerBelow = findWinner(roundBefore.matches[place * 2 + 1])

      return {
        ...match,
        home: match.home ?? winnerAbove,
        away: match.away ?? winnerBelow,
      }
    })

    filledRounds.push({ ...round, matches })
  }

  return filledRounds
}

function findWinner(match: Match | undefined): MatchTeam | null {
  if (match == null) {
    return null
  }

  const winningSide = readWinner(match)

  if (winningSide == null) {
    return null
  }

  return match[winningSide]
}

function findLoser(match: Match | undefined): MatchTeam | null {
  if (match == null) {
    return null
  }

  switch (readWinner(match)) {
    case 'home':
      return match.away

    case 'away':
      return match.home

    case null:
      return null
  }
}

// The two who lost their semi-finals play for the third place.
export function placeSemiFinalLosers(
  thirdPlaceMatch: Match,
  filledRounds: readonly BracketRound[],
): Match {
  const semiFinals = filledRounds.at(-2)

  if (semiFinals == null || semiFinals.matches.length != 2) {
    return thirdPlaceMatch
  }

  const [firstSemiFinal, secondSemiFinal] = semiFinals.matches

  return {
    ...thirdPlaceMatch,
    home: thirdPlaceMatch.home ?? findLoser(firstSemiFinal),
    away: thirdPlaceMatch.away ?? findLoser(secondSemiFinal),
  }
}

const STATUSES_AT_THE_END = ['finished', 'cancelled', 'bye']

// Where the tournament is now: the first round that still has a game to play.
export function findCurrentRound(rounds: readonly BracketRound[]): number {
  const currentRound = rounds.findIndex(function hasGamesLeft({ matches }) {
    return matches.some(function isNotOver({ status }) {
      return STATUSES_AT_THE_END.includes(status) == false
    })
  })

  if (currentRound == -1) {
    return Math.max(rounds.length - 1, 0)
  }

  return currentRound
}

export interface MatchPlace {
  round: number
  match: number
}

interface PlaceQuestion extends MatchPlace {
  rounds: readonly BracketRound[]
  // The round that is shown first. Its matches stand close together.
  openRound: number
}

// The middle of a match, counted in matches from the top. The round that is open
// is packed, and the ones after it stand between the matches that lead to them.
// So nobody scrolls through empty space to find two semi-finals.
export function readMatchMiddle({
  rounds,
  round,
  match,
  openRound,
}: PlaceQuestion): number {
  const packedMiddle = match + 0.5

  if (round == openRound) {
    return packedMiddle
  }

  if (round > openRound) {
    if (leadsToNextRound(rounds[round - 1], rounds[round]) == false) {
      return packedMiddle
    }

    const before = { rounds, openRound, round: round - 1 }
    const middleAbove = readMatchMiddle({ ...before, match: match * 2 })
    const middleBelow = readMatchMiddle({ ...before, match: match * 2 + 1 })

    return (middleAbove + middleBelow) / 2
  }

  if (leadsToNextRound(rounds[round], rounds[round + 1]) == false) {
    return packedMiddle
  }

  // Rounds that have passed close up toward the match they led to.
  const nextMiddle = readMatchMiddle({
    rounds,
    openRound,
    round: round + 1,
    match: Math.floor(match / 2),
  })
  const distance = 0.5 ** (openRound - round + 1)

  if (match % 2 == 0) {
    return nextMiddle - distance
  }

  return nextMiddle + distance
}

interface HeightQuestion {
  rounds: readonly BracketRound[]
  openRound: number
  // How many rounds stand beside each other, also one that is cut off.
  shownRounds: number
}

// How many matches high the bracket is while this round is open.
export function countShownRows({
  rounds,
  openRound,
  shownRounds,
}: HeightQuestion): number {
  let rows = 1

  for (const [round, { matches }] of rounds.entries()) {
    const isShown = round >= openRound && round < openRound + shownRounds

    if (isShown && matches.length > 0) {
      const lastMiddle = readMatchMiddle({
        rounds,
        openRound,
        round,
        match: matches.length - 1,
      })

      rows = Math.max(rows, lastMiddle + 0.5)
    }
  }

  return rows
}

interface BracketColumns {
  columnWidth: number
  // How many whole rounds fit beside each other.
  wholeRounds: number
}

const NARROWEST_COLUMN = 224
const WIDEST_COLUMN = 320
// On a phone the next round looks in from the side, so one sees that it is there.
const SHARE_ON_A_PHONE = 0.86

export function readColumns(width: number, roundCount: number): BracketColumns {
  if (roundCount < 2) {
    return { columnWidth: Math.min(width, WIDEST_COLUMN), wholeRounds: 1 }
  }

  const fittingRounds = Math.floor(width / NARROWEST_COLUMN)

  if (fittingRounds < 2) {
    return { columnWidth: width * SHARE_ON_A_PHONE, wholeRounds: 1 }
  }

  const wholeRounds = Math.min(fittingRounds, roundCount)

  return {
    columnWidth: Math.min(width / wholeRounds, WIDEST_COLUMN),
    wholeRounds,
  }
}

// The way of one team through the tournament, to draw its lines stronger.
export function hasTeam(
  match: Match | undefined,
  teamId: string | undefined,
): boolean {
  if (match == null || teamId == null) {
    return false
  }

  return match.home?.id == teamId || match.away?.id == teamId
}
