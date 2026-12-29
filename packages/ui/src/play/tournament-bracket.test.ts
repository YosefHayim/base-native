import { describe, expect, it } from 'vitest'

import type { Match } from './match-score-rules'
import {
  type BracketRound,
  countShownRows,
  createBracket,
  findCurrentRound,
  leadsToNextRound,
  listSeedOrder,
  placeSemiFinalLosers,
  placeWinners,
  readColumns,
  readMatchMiddle,
} from './tournament-bracket-rules'
import {
  englishTournamentBracketWords,
  writeRoundName,
  writeUnknownTeams,
} from './tournament-bracket-words'

function createTeams(count: number) {
  return Array.from({ length: count }, function createTeam(_, place) {
    return { id: `team-${place + 1}`, name: `Team ${place + 1}` }
  })
}

function readTeamIds({ home, away }: Match) {
  return [home?.id ?? null, away?.id ?? null]
}

function finishMatches(round: BracketRound): BracketRound {
  return {
    matches: round.matches.map(function finish(match) {
      if (match.status == 'bye') {
        return match
      }

      return { ...match, status: 'finished', score: { home: 1, away: 0 } }
    }),
  }
}

describe('a new tournament', function describeNewTournament() {
  it('keeps the best two apart until the final', function seeds() {
    expect(listSeedOrder(8)).toEqual([1, 8, 4, 5, 2, 7, 3, 6])
  })

  it('halves the matches down to one final', function halves() {
    const counts = createBracket(createTeams(64)).map(function count(round) {
      return round.matches.length
    })

    expect(counts).toEqual([32, 16, 8, 4, 2, 1])
  })

  it('has every team once, for 3 to 64 teams', function everyTeamOnce() {
    for (let teamCount = 3; teamCount <= 64; teamCount += 1) {
      const rounds = createBracket(createTeams(teamCount))
      const [firstRound] = rounds
      const ids = (firstRound?.matches ?? []).flatMap(readTeamIds)
      const teamIds = ids.filter(Boolean)
      const byes = (firstRound?.matches ?? []).filter(function isBye(match) {
        return match.status == 'bye'
      })

      expect(new Set(teamIds).size).toBe(teamCount)
      expect(teamIds).toHaveLength(teamCount)
      expect(byes).toHaveLength(2 ** rounds.length - teamCount)
    }
  })

  it('gives the byes to the strongest teams', function byes() {
    const [firstRound, secondRound] = placeWinners(
      createBracket(createTeams(6)),
    )

    expect(firstRound?.matches.map(readTeamIds)).toEqual([
      ['team-1', null],
      ['team-4', 'team-5'],
      ['team-2', null],
      ['team-3', 'team-6'],
    ])
    expect(secondRound?.matches.map(readTeamIds)).toEqual([
      ['team-1', null],
      ['team-2', null],
    ])
  })

  it('needs two teams', function twoTeams() {
    expect(createBracket([])).toEqual([])
    expect(createBracket(createTeams(1))).toEqual([])
    expect(createBracket(createTeams(2))).toHaveLength(1)
  })
})

describe('the winners', function describeWinners() {
  const [firstRound = { matches: [] }, ...laterRounds] = createBracket(
    createTeams(4),
  )

  it('go on by themselves', function goOn() {
    const rounds = placeWinners([finishMatches(firstRound), ...laterRounds])

    expect(rounds[1]?.matches.map(readTeamIds)).toEqual([['team-1', 'team-2']])
  })

  it('change when a result is corrected', function corrected() {
    const [wrongMatch, ...otherMatches] = finishMatches(firstRound).matches

    if (wrongMatch == null) {
      throw new Error('The first round is empty')
    }

    const correctedRound = {
      matches: [
        { ...wrongMatch, score: { home: 1, away: 2 } },
        ...otherMatches,
      ],
    }
    const rounds = placeWinners([correctedRound, ...laterRounds])

    expect(rounds[1]?.matches.map(readTeamIds)).toEqual([['team-4', 'team-2']])
  })

  it('never replace a team that the app wrote', function keepsAppTeam() {
    const [final] = laterRounds[0]?.matches ?? []

    if (final == null) {
      throw new Error('There is no final')
    }

    const guest = { id: 'guest', name: 'Guest' }
    const rounds = placeWinners([
      finishMatches(firstRound),
      { matches: [{ ...final, home: guest }] },
    ])

    expect(rounds[1]?.matches.map(readTeamIds)).toEqual([['guest', 'team-2']])
  })

  it('stay unknown while a match is live or a draw', function unknown() {
    const liveRound = {
      matches: firstRound.matches.map(function play(match): Match {
        return { ...match, status: 'live', score: { home: 3, away: 0 } }
      }),
    }

    expect(
      placeWinners([liveRound, ...laterRounds])[1]?.matches.map(readTeamIds),
    ).toEqual([[null, null]])
  })

  it('leave the third place to the losers of the semi-finals', function third() {
    const rounds = placeWinners([finishMatches(firstRound), ...laterRounds])
    const thirdPlace = placeSemiFinalLosers(
      { id: 'third', home: null, away: null, status: 'scheduled' },
      rounds,
    )

    expect(readTeamIds(thirdPlace)).toEqual(['team-4', 'team-3'])
  })

  it('leave a third place empty where a semi-final had no loser', function bye() {
    const thirdPlace = placeSemiFinalLosers(
      { id: 'third', home: null, away: null, status: 'scheduled' },
      placeWinners(createBracket(createTeams(3)).map(finishMatches)),
    )

    expect(readTeamIds(thirdPlace)).toEqual([null, 'team-3'])
  })
})

describe('the round that opens first', function describeCurrentRound() {
  it('is the one that is being played', function current() {
    const [firstRound = { matches: [] }, ...laterRounds] = createBracket(
      createTeams(8),
    )

    expect(findCurrentRound([firstRound, ...laterRounds])).toBe(0)
    expect(findCurrentRound([finishMatches(firstRound), ...laterRounds])).toBe(
      1,
    )
  })

  it('does not wait for a team that goes on without a game', function byes() {
    const [firstRound = { matches: [] }, ...laterRounds] = createBracket(
      createTeams(6),
    )

    expect(findCurrentRound([finishMatches(firstRound), ...laterRounds])).toBe(
      1,
    )
  })

  it('is the final when everything is over', function allOver() {
    const rounds = createBracket(createTeams(8)).map(finishMatches)

    expect(findCurrentRound(rounds)).toBe(2)
    expect(findCurrentRound([])).toBe(0)
  })
})

describe('the places of the matches', function describePlaces() {
  const rounds = createBracket(createTeams(16))

  function readMiddle(round: number, match: number, openRound: number) {
    return readMatchMiddle({ rounds, round, match, openRound })
  }

  it('put a match between the two that lead to it', function between() {
    expect(readMiddle(1, 0, 0)).toBe(1)
    expect(readMiddle(1, 1, 0)).toBe(3)
    expect(readMiddle(3, 0, 0)).toBe(4)
  })

  it('pack the round that is open', function packed() {
    expect(readMiddle(1, 0, 1)).toBe(0.5)
    expect(readMiddle(1, 3, 1)).toBe(3.5)
    expect(readMiddle(3, 0, 3)).toBe(0.5)
  })

  it('close up the rounds that have passed, in their order', function passed() {
    const middles = [0, 1, 2, 3].map(function readPassed(match) {
      return readMiddle(0, match, 1)
    })

    expect(middles).toEqual([0.25, 0.75, 1.25, 1.75])
    expect(readMiddle(0, 0, 2)).toBeLessThan(readMiddle(0, 1, 2))
  })

  it('need less height in every round', function height() {
    const heights = [0, 1, 2, 3].map(function readRows(openRound) {
      return countShownRows({ rounds, openRound, shownRounds: 2 })
    })

    expect(heights).toEqual([8, 4, 2, 1])
  })

  it('stand on their own where a round does not halve', function notHalved() {
    const [firstRound = { matches: [] }] = createBracket(createTeams(4))
    const [mainRound = { matches: [] }] = createBracket(createTeams(8))
    const unevenRounds = [firstRound, mainRound]

    expect(leadsToNextRound(firstRound, mainRound)).toBe(false)
    expect(
      readMatchMiddle({
        rounds: unevenRounds,
        round: 1,
        match: 3,
        openRound: 0,
      }),
    ).toBe(3.5)
    expect(
      countShownRows({ rounds: unevenRounds, openRound: 0, shownRounds: 2 }),
    ).toBe(4)
  })

  it('leave a part of the next round in sight on a phone', function columns() {
    const onPhone = readColumns(288, 6)

    expect(onPhone.wholeRounds).toBe(1)
    expect(onPhone.columnWidth).toBeLessThan(288)
    expect(readColumns(1000, 4).wholeRounds).toBe(4)
    expect(readColumns(1000, 6).wholeRounds).toBe(4)
  })
})

describe('the words', function describeWords() {
  const words = englishTournamentBracketWords

  it('name a round after its size', function names() {
    const names = createBracket(createTeams(32)).map(function readName(round) {
      return writeRoundName(round, words)
    })

    expect(names).toEqual([
      'Round of 32',
      'Round of 16',
      'Quarter-finals',
      'Semi-finals',
      'Final',
    ])
    expect(writeRoundName({ name: 'Play-offs', matches: [] }, words)).toBe(
      'Play-offs',
    )
  })

  it('say who can still get an empty place', function whoCanGetIt() {
    const rounds = createBracket([
      { id: 'a', name: 'Harbor City', shortName: 'HAR' },
      { id: 'b', name: 'Kestrels' },
      { id: 'c', name: 'Old Mill' },
    ])

    expect(
      writeUnknownTeams({
        rounds,
        round: 1,
        match: 0,
        words,
        unknownTeam: 'To be decided',
      }),
    ).toEqual({ home: 'To be decided', away: 'Kestrels or Old Mill' })
  })
})
