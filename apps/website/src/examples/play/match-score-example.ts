import type { Match, MatchTeam } from 'touchmade/match-score'

// Made-up teams, so no real club stands here.
export const harbor: MatchTeam = {
  id: 'harbor',
  name: 'Harbor City',
  shortName: 'HAR',
  color: '#0f766e',
}

export const kestrels: MatchTeam = {
  id: 'kestrels',
  name: 'Kestrels',
  shortName: 'KES',
  color: '#b45309',
}

const oldMill: MatchTeam = {
  id: 'mill',
  name: 'Old Mill',
  shortName: 'MIL',
  color: '#1e3a8a',
}

const nightOwls: MatchTeam = {
  id: 'owls',
  name: 'Night Owls',
  shortName: 'OWL',
  color: '#6b21a8',
}

const lena: MatchTeam = { id: 'lena', name: 'L. Marchetti', color: '#9f1239' }
const ayla: MatchTeam = { id: 'ayla', name: 'A. Lindqvist', color: '#365314' }

export const liveMatch: Match = {
  id: 'semi-final',
  home: harbor,
  away: kestrels,
  status: 'live',
  score: { home: 1, away: 1 },
  clock: "67'",
}

export const penaltiesMatch: Match = {
  ...liveMatch,
  id: 'penalties',
  status: 'finished',
  shootout: {
    home: [true, true, false, true, true],
    away: [true, false, true, true, false],
  },
}

export const setsMatch: Match = {
  id: 'sets',
  home: lena,
  away: ayla,
  status: 'finished',
  score: { home: 2, away: 1 },
  parts: [
    { home: 4, away: 6 },
    { home: 7, away: 6, tieBreak: { home: 7, away: 4 } },
    { home: 6, away: 3 },
  ],
}

export const quartersMatch: Match = {
  id: 'quarters',
  home: oldMill,
  away: nightOwls,
  status: 'live',
  score: { home: 104, away: 98 },
  clock: 'Q4 2:14',
  parts: [
    { label: 'Q1', home: 28, away: 31 },
    { label: 'Q2', home: 25, away: 22 },
    { label: 'Q3', home: 30, away: 24 },
    { label: 'Q4', home: 21, away: 21 },
  ],
}

export const scheduledMatch: Match = {
  id: 'scheduled',
  home: oldMill,
  away: harbor,
  status: 'scheduled',
  // A feed that sends zeros too early.
  score: { home: 0, away: 0 },
  startsAt: new Date(2027, 2, 6, 20, 45),
}

export const postponedMatch: Match = {
  ...scheduledMatch,
  id: 'postponed',
  status: 'postponed',
  startsAt: new Date(2027, 2, 13, 18, 0),
}

export const openMatch: Match = {
  ...scheduledMatch,
  id: 'open',
  home: kestrels,
  away: null,
}
