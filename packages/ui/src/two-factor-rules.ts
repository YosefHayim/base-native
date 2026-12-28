export type TwoFactorWay = 'passkey' | 'app' | 'text'

export type TwoFactorStep =
  'ways' | 'app' | 'phone' | 'code' | 'recovery' | 'done'

interface WayChoices {
  passkey: boolean
  app: boolean
  text: boolean
}

const KEY_GROUP_LENGTH = 4
const WRONG_CODES_BEFORE_CLOCK = 2

// The safest one first.
export function listTwoFactorWays(offered: WayChoices): TwoFactorWay[] {
  const ways: TwoFactorWay[] = []

  if (offered.passkey) {
    ways.push('passkey')
  }

  if (offered.app) {
    ways.push('app')
  }

  if (offered.text) {
    ways.push('text')
  }

  return ways
}

// A key of 32 letters can only be typed in small pieces.
export function splitKey(key: string) {
  const letters = key.split('').filter(function isNoSpace(letter) {
    return letter != ' '
  })
  const pieces: string[] = []

  for (const letter of letters) {
    const lastPiece = pieces.at(-1)

    if (lastPiece == null || lastPiece.length == KEY_GROUP_LENGTH) {
      pieces.push(letter)
      continue
    }

    pieces[pieces.length - 1] = lastPiece + letter
  }

  return pieces
}

// Null when there is no step to go back to inside the screen. Once it is on,
// going back would look as if it could be undone.
export function findStepBefore(
  step: TwoFactorStep,
  way: TwoFactorWay | null,
): TwoFactorStep | null {
  switch (step) {
    case 'app':
    case 'phone':
      return 'ways'

    case 'code':
      if (way == 'text') {
        return 'phone'
      }

      return 'app'

    default:
      return null
  }
}

// The codes of an app follow the clock. A clock that is a minute off makes
// every code wrong, and nobody guesses that.
export function mayBeTheClock(way: TwoFactorWay | null, wrongCount: number) {
  return way == 'app' && wrongCount >= WRONG_CODES_BEFORE_CLOCK
}

export function pickStepAfterCheck(recoveryCodes: readonly string[]) {
  if (recoveryCodes.length == 0) {
    return 'done'
  }

  return 'recovery'
}
