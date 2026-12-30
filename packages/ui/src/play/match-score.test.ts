import { describe, expect, it } from 'vitest'

import {
  countKicks,
  listPartsInRow,
  type Match,
  pickScoreSize,
  pickTeamInk,
  readPartWidth,
  readScoringSide,
  readShownScore,
  readTeamColor,
  readTeamLetters,
  readWinner,
} from './match-score-rules'
import {
  englishMatchScoreWords,
  pickTeamName,
  writeSpokenMatch,
  writeStatus,
} from './match-score-words'

const harbor = { id: 'harbor', name: 'Harbor City' }
const kestrels = { id: 'kestrels', name: 'Kestrels' }

function createMatch(details: Partial<Match> = {}): Match {
  return {
    id: 'final',
    home: harbor,
    away: kestrels,
    status: 'finished',
    score: { home: 2, away: 1 },
    ...details,
  }
}

function writeStatusOf(match: Match, isConnected = true): string {
  return writeStatus({
    match,
    words: englishMatchScoreWords,
    locale: 'en-US',
    isConnected,
  })
}

describe('the winner', function describeWinner() {
  it('is only known at the end', function atTheEnd() {
    expect(readWinner(createMatch())).toBe('home')
    expect(readWinner(createMatch({ status: 'live' }))).toBeNull()
    expect(readWinner(createMatch({ status: 'stopped' }))).toBeNull()
  })

  it('is nobody after a draw', function draw() {
    expect(readWinner(createMatch({ score: { home: 1, away: 1 } }))).toBeNull()
  })

  it('comes from the penalties when the score is level', function penalties() {
    const level = { score: { home: 1, away: 1 } }

    expect(
      readWinner(createMatch({ ...level, shootout: { home: 3, away: 4 } })),
    ).toBe('away')
    expect(
      readWinner(
        createMatch({
          ...level,
          shootout: { home: [true, true, true], away: [true, false, true] },
        }),
      ),
    ).toBe('home')
  })

  it('can be named by the app, as after a walkover', function walkover() {
    const match = createMatch({
      score: null,
      ending: 'walkover',
      winner: 'away',
    })

    expect(readWinner(match)).toBe('away')
  })

  it('of a bye is the only team, on either side', function bye() {
    expect(readWinner(createMatch({ status: 'bye', away: null }))).toBe('home')
    expect(readWinner(createMatch({ status: 'bye', home: null }))).toBe('away')
    expect(
      readWinner(createMatch({ status: 'bye', home: null, away: null })),
    ).toBeNull()
  })
})

describe('the score', function describeScore() {
  it('is not shown before a match has begun', function notBegun() {
    const nothingYet = { score: { home: 0, away: 0 } }

    for (const status of ['scheduled', 'postponed', 'cancelled'] as const) {
      expect(readShownScore(createMatch({ ...nothingYet, status }))).toBeNull()
    }

    expect(
      readShownScore(createMatch({ ...nothingYet, status: 'live' })),
    ).toEqual({ home: 0, away: 0 })
  })

  it('is not a number that is none', function notANumber() {
    const score = { home: Number.NaN, away: 0 }

    expect(readShownScore(createMatch({ status: 'live', score }))).toBeNull()
    expect(
      readShownScore(createMatch({ score: { home: 0, away: Number.NaN } })),
    ).toBeNull()
  })

  it('stays when a match was stopped', function stopped() {
    expect(readShownScore(createMatch({ status: 'stopped' }))).toEqual({
      home: 2,
      away: 1,
    })
  })

  it('celebrates one team that scored', function goal() {
    const before = { home: 1, away: 1 }

    expect(readScoringSide(before, { home: 2, away: 1 })).toBe('home')
    expect(readScoringSide(before, { home: 1, away: 4 })).toBe('away')
  })

  it('does not celebrate a correction, a gap or the start', function noGoal() {
    const before = { home: 1, away: 1 }

    expect(readScoringSide(before, { home: 0, away: 1 })).toBeNull()
    expect(readScoringSide(before, { home: 2, away: 2 })).toBeNull()
    expect(readScoringSide(before, { home: 2, away: 0 })).toBeNull()
    expect(readScoringSide(null, { home: 1, away: 0 })).toBeNull()
  })

  it('gets smaller when it needs the room', function size() {
    expect(pickScoreSize({ home: 2, away: 1 })).toBe('large')
    expect(pickScoreSize({ home: 10, away: 1 })).toBe('medium')
    expect(pickScoreSize({ home: 104, away: 98 })).toBe('small')
  })

  it('shows up to five sets in a row, and else the score', function sets() {
    const set = { home: 6, away: 4 }

    expect(listPartsInRow(createMatch({ parts: [set, set] }))).toHaveLength(2)
    expect(
      listPartsInRow(
        createMatch({ parts: Array.from({ length: 9 }, () => set) }),
      ),
    ).toHaveLength(0)
  })

  it('gives both teams of a set the same room', function partWidth() {
    expect(readPartWidth({ home: 6, away: 3 })).toBe(18)
    expect(readPartWidth({ home: 128, away: 98 })).toBe(27)
  })

  it('counts only the kicks that went in', function kicks() {
    expect(countKicks([true, false, true, true])).toBe(3)
    expect(countKicks(4)).toBe(4)
  })
})

describe('the badge of a team', function describeBadge() {
  it('has the first letters of the name', function letters() {
    expect(readTeamLetters(harbor)).toBe('HC')
    expect(readTeamLetters(kestrels)).toBe('KE')
    expect(readTeamLetters({ ...harbor, shortName: 'HARB' })).toBe('HAR')
    expect(readTeamLetters({ id: 'one', name: ' ' })).toBe('')
    expect(readTeamLetters({ id: 'he', name: 'הפועל נמל' })).toBe('הנ')
  })

  it('stays gray for a color that nobody can read', function wrongColor() {
    expect(readTeamColor('#0F766E')).toBe('#0F766E')
    expect(readTeamColor('teal')).toBeNull()
    expect(readTeamColor('#fff')).toBeNull()
    expect(readTeamColor('#12345z')).toBeNull()
    expect(readTeamColor(undefined)).toBeNull()
  })

  it('has letters that stand out on its color', function ink() {
    expect(pickTeamInk('#facc15')).toBe('#000000')
    expect(pickTeamInk('#1e3a8a')).toBe('#ffffff')
  })
})

describe('the state of a match', function describeState() {
  it('has words for every end', function ends() {
    expect(writeStatusOf(createMatch())).toBe('Finished')
    expect(writeStatusOf(createMatch({ ending: 'extra-time' }))).toBe(
      'After extra time',
    )
    expect(writeStatusOf(createMatch({ shootout: { home: 4, away: 2 } }))).toBe(
      '4–2 on penalties',
    )
  })

  it('says when a postponed match has no new time', function postponed() {
    const startsAt = new Date(2027, 2, 6, 20, 45)

    expect(writeStatusOf(createMatch({ status: 'postponed' }))).toBe(
      'Postponed',
    )
    expect(
      writeStatusOf(createMatch({ status: 'postponed', startsAt })),
    ).toContain('Postponed to Sat, Mar 6, 8:45')
  })

  it('never says live without a connection', function lostConnection() {
    const match = createMatch({ status: 'live', clock: "67'" })

    expect(writeStatusOf(match)).toBe("67'")
    expect(writeStatusOf(match, false)).toBe('Last known score')
    expect(writeStatusOf(createMatch(), false)).toBe('Finished')
  })

  it('is one sentence for a screen reader', function spoken() {
    const unknownTeams = { home: 'To be decided', away: 'To be decided' }
    const said = {
      words: englishMatchScoreWords,
      locale: 'en-US',
      unknownTeams,
      isConnected: true,
    }

    expect(writeSpokenMatch({ ...said, match: createMatch() })).toBe(
      'Harbor City 2, Kestrels 1, Finished, Harbor City won',
    )
    expect(
      writeSpokenMatch({
        ...said,
        match: createMatch({ status: 'live', clock: "67'" }),
      }),
    ).toBe("Harbor City 2, Kestrels 1, 67', Live")
    expect(
      writeSpokenMatch({
        ...said,
        match: createMatch({ status: 'scheduled', away: null, score: null }),
      }),
    ).toBe('Harbor City against To be decided, Time not set')
  })

  it('says only the parts that are drawn', function drawnParts() {
    const parts = [{ home: 0, away: 0 }]
    const said = {
      words: englishMatchScoreWords,
      locale: 'en-US',
      unknownTeams: { home: '', away: '' },
      isConnected: true,
    }

    expect(
      writeSpokenMatch({
        ...said,
        match: createMatch({ status: 'cancelled', parts }),
      }),
    ).toBe('Harbor City against Kestrels, Cancelled')
    expect(writeSpokenMatch({ ...said, match: createMatch({ parts }) })).toBe(
      'Harbor City 2, Kestrels 1, Finished, Harbor City won, 1, 0 to 0',
    )
  })

  it('counts the penalties while they are taken', function livePenalties() {
    const match = createMatch({
      status: 'live',
      score: { home: 1, away: 1 },
      shootout: { home: [true, true], away: [false] },
    })

    expect(writeStatusOf(match)).toBe('2–0 on penalties')
    expect(writeStatusOf(match, false)).toBe('Last known score')
    expect(writeStatusOf({ ...match, status: 'stopped' })).toBe('Stopped')
  })
})

describe('the name of a team', function describeNames() {
  const team = { id: 'mill', name: 'Old Mill', shortName: 'MIL' }

  it('is the short one only where there is no room', function short() {
    expect(pickTeamName(team, false, 'Unknown')).toBe('Old Mill')
    expect(pickTeamName(team, true, 'Unknown')).toBe('MIL')
    expect(pickTeamName({ id: 'pier', name: 'Pier' }, true, '')).toBe('Pier')
    expect(pickTeamName(null, true, 'Unknown')).toBe('Unknown')
  })
})
