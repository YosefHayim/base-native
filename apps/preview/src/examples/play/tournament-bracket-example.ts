import type { Match, MatchTeam } from 'touchmade/match-score'
import {
  type BracketRound,
  createBracket,
  placeWinners,
} from 'touchmade/tournament-bracket'

// Made-up teams, so no real club stands here. The strongest one comes first.
const sixteenTeams: readonly MatchTeam[] = [
  { id: 'harbor', name: 'Harbor City', shortName: 'HAR', color: '#0f766e' },
  { id: 'kestrels', name: 'Kestrels', shortName: 'KES', color: '#b45309' },
  { id: 'mill', name: 'Old Mill', shortName: 'MIL', color: '#1e3a8a' },
  { id: 'owls', name: 'Night Owls', shortName: 'OWL', color: '#6b21a8' },
  { id: 'pier', name: 'North Pier', shortName: 'PIE', color: '#0369a1' },
  { id: 'saltmarsh', name: 'Saltmarsh', shortName: 'SAL', color: '#4d7c0f' },
  { id: 'foxglove', name: 'Foxglove', shortName: 'FOX', color: '#9d174d' },
  { id: 'tram', name: 'Tram Depot', shortName: 'TRA', color: '#a16207' },
  { id: 'quarry', name: 'Quarry Town', shortName: 'QUA', color: '#57534e' },
  { id: 'juniper', name: 'Juniper', shortName: 'JUN', color: '#166534' },
  { id: 'lantern', name: 'Lantern Hill', shortName: 'LAN', color: '#c2410c' },
  { id: 'ferry', name: 'Ferrymen', shortName: 'FER', color: '#155e75' },
  { id: 'orchard', name: 'The Orchard', shortName: 'ORC', color: '#be123c' },
  { id: 'glass', name: 'Glassworks', shortName: 'GLA', color: '#4338ca' },
  { id: 'heron', name: 'Heron Bay', shortName: 'HER', color: '#475569' },
  { id: 'copper', name: 'Copper Row', shortName: 'COP', color: '#9a3412' },
]

export const summerCup = createBracket(sixteenTeams.slice(0, 8))
export const sixTeamCup = createBracket(sixteenTeams.slice(0, 6))
export const sixteenTeamCup = createBracket(sixteenTeams)

// Results that somebody could believe, the same ones every time.
const MADE_UP_SCORES = [
  { home: 2, away: 0 },
  { home: 1, away: 3 },
  { home: 3, away: 1 },
  { home: 0, away: 1 },
  { home: 2, away: 1 },
]

function finishMatch(match: Match, matchNumber: number): Match {
  const score = MADE_UP_SCORES[matchNumber % MADE_UP_SCORES.length]

  if (match.status == 'bye' || score == null) {
    return match
  }

  return { ...match, status: 'finished', score }
}

export function playMatch(
  rounds: readonly BracketRound[],
  matchId: string,
): BracketRound[] {
  return rounds.map(function playInRound(round, roundNumber) {
    const matches = round.matches.map(function playIfPressed(match, place) {
      if (match.id != matchId) {
        return match
      }

      return finishMatch(match, roundNumber + place)
    })

    return { ...round, matches }
  })
}

// Only a match with two teams can be played.
export function canBePlayed(
  rounds: readonly BracketRound[],
  matchId: string,
): boolean {
  return placeWinners(rounds).some(function holdsMatch({ matches }) {
    return matches.some(function isReady(match) {
      return match.id == matchId && match.home != null && match.away != null
    })
  })
}

export const finishedCup = summerCup.map(
  function finishRound(round, roundNumber) {
    const matches = round.matches.map(function finish(match, place) {
      return finishMatch(match, roundNumber + place)
    })

    return { ...round, matches }
  },
)

export const thirdPlace: Match = {
  id: 'third-place',
  home: null,
  away: null,
  status: 'finished',
  score: { home: 1, away: 1 },
  shootout: { home: 5, away: 4 },
}
