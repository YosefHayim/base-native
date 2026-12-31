import type { ReactNode } from 'react'
import { readContrast } from '../../design/brand-colors'

export type MatchSide = 'home' | 'away'

export type MatchStatus =
  | 'scheduled'
  | 'live'
  // Between two halves, quarters or sets.
  | 'break'
  | 'finished'
  | 'postponed'
  | 'cancelled'
  // It began, and then rain or a power cut ended it for now.
  | 'stopped'
  // There is no opponent, so the only team goes on without a game.
  | 'bye'

export interface MatchTeam {
  id: string
  name: string
  // Three letters or so, for where the whole name has no room.
  shortName?: string
  // Such as #0f766e. Without one the badge is gray.
  color?: string
  // The app's own badge, in place of the letters. About 48 points wide.
  picture?: ReactNode
  // Its place in the seeding of a tournament.
  seed?: number
}

export interface MatchPoints {
  home: number
  away: number
}

// A set, a quarter or a period.
export interface MatchPart extends MatchPoints {
  // Such as "Q1". Without one it is counted: 1, 2, 3.
  label?: string
  // The points of a tie-break in this set.
  tieBreak?: MatchPoints
}

// How many went in, or every kick in its order: true went in.
type ShootoutKicks = number | readonly boolean[]

export interface MatchShootout {
  home: ShootoutKicks
  away: ShootoutKicks
}

export interface Match {
  id: string
  // Null is a team that nobody knows yet.
  home: MatchTeam | null
  away: MatchTeam | null
  status: MatchStatus
  // Goals, points or sets won.
  score?: MatchPoints | null
  // For a postponed match this is the new time, and null when there is none yet.
  startsAt?: Date | null
  // What the clock says, in the words of the sport: "67'" or "Q3 4:12".
  clock?: string
  parts?: readonly MatchPart[]
  shootout?: MatchShootout
  // Why it ended in another way than usual.
  ending?: 'extra-time' | 'walkover' | 'retired'
  // Only where the score doesn't say it, such as after a walkover.
  winner?: MatchSide
}

const STATUSES_WITH_SCORE: readonly MatchStatus[] = [
  'live',
  'break',
  'finished',
  'stopped',
]

// A match that hasn't begun has no score, even when a feed sends 0 and 0.
export function readShownScore({ status, score }: Match): MatchPoints | null {
  if (score == null || STATUSES_WITH_SCORE.includes(status) == false) {
    return null
  }

  // A feed that sends "-" for no score easily becomes a number that is none.
  if (
    Number.isFinite(score.home) == false ||
    Number.isFinite(score.away) == false
  ) {
    return null
  }

  return score
}

export function countKicks(kicks: ShootoutKicks): number {
  if (typeof kicks == 'number') {
    return kicks
  }

  const kicksThatWentIn = kicks.filter(function wentIn(isIn) {
    return isIn
  })

  return kicksThatWentIn.length
}

function pickHigher({ home, away }: MatchPoints): MatchSide | null {
  if (home > away) {
    return 'home'
  }

  if (away > home) {
    return 'away'
  }

  return null
}

// Nobody has won before the end, however far ahead they are. A draw has no
// winner either.
export function readWinner(match: Match): MatchSide | null {
  const { home, away, status, score, shootout, winner } = match

  if (status == 'bye') {
    if (home != null && away == null) {
      return 'home'
    }

    if (away != null && home == null) {
      return 'away'
    }

    return null
  }

  if (status != 'finished') {
    return null
  }

  if (winner != null) {
    return winner
  }

  if (score == null) {
    return null
  }

  const higherSide = pickHigher(score)

  if (higherSide != null || shootout == null) {
    return higherSide
  }

  return pickHigher({
    home: countKicks(shootout.home),
    away: countKicks(shootout.away),
  })
}

// Who just scored. A score that goes down was corrected, and when both change
// the app was away for a while. Neither is a goal to celebrate.
export function readScoringSide(
  before: MatchPoints | null,
  after: MatchPoints | null,
): MatchSide | null {
  if (before == null || after == null) {
    return null
  }

  if (after.home > before.home && after.away == before.away) {
    return 'home'
  }

  if (after.away > before.away && after.home == before.home) {
    return 'away'
  }

  return null
}

const DIGIT_WIDTH = 9

// Both teams get the same width, so their points stay below each other.
export function readPartWidth({ home, away }: MatchPart): number {
  const digits = Math.max(String(home).length, String(away).length, 2)

  return digits * DIGIT_WIDTH
}

// "Harbor City" is HC, and "Kestrels" is KE.
export function readTeamLetters({ name, shortName }: MatchTeam): string {
  if (shortName != null && shortName != '') {
    return Array.from(shortName).slice(0, 3).join('')
  }

  const nameWords = name.split(' ').filter(Boolean)
  const [firstWord = '', secondWord] = nameWords
  const [firstLetter = '', nextLetter = ''] = Array.from(firstWord)

  if (secondWord != null) {
    const [secondLetter = ''] = Array.from(secondWord)

    return `${firstLetter}${secondLetter}`.toUpperCase()
  }

  return `${firstLetter}${nextLetter}`.toUpperCase()
}

const HEX_DIGITS = '0123456789abcdef'

// The colors of teams often come from a feed. One that can't be read leaves the
// badge gray, and never stops the app.
export function readTeamColor(color: string | undefined): string | null {
  if (color == null || color.startsWith('#') == false || color.length != 7) {
    return null
  }

  const digits = Array.from(color.slice(1).toLowerCase())
  const isHex = digits.every(function isHexDigit(digit) {
    return HEX_DIGITS.includes(digit)
  })

  if (isHex) {
    return color
  }

  return null
}

export function pickTeamInk(color: string): string {
  if (readContrast(color, '#ffffff') >= readContrast(color, '#000000')) {
    return '#ffffff'
  }

  return '#000000'
}

export type ScoreSize = 'large' | 'medium' | 'small'

// 2 and 1 stand large. 104 and 98 need the room for the names of the teams.
export function pickScoreSize({ home, away }: MatchPoints): ScoreSize {
  const digitCount = `${home}${away}`.length

  if (digitCount <= 2) {
    return 'large'
  }

  if (digitCount <= 4) {
    return 'medium'
  }

  return 'small'
}

// In a small row the sets say more than "2 to 1", as long as they fit.
const MOST_PARTS_IN_A_ROW = 5

export function listPartsInRow(match: Match): readonly MatchPart[] {
  const { parts = [] } = match

  if (readShownScore(match) == null || parts.length > MOST_PARTS_IN_A_ROW) {
    return []
  }

  return parts
}
