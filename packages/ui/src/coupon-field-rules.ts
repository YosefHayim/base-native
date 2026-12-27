export interface Coupon {
  code: string
  // The cents it takes off.
  savings: number
  // What it does, such as 15% off everything.
  description?: string
}

export type CouponAnswer =
  | { status: 'applied'; savings: number; description?: string }
  // The message says more than the usual words, such as when it ended.
  | { status: 'wrong' | 'expired'; message?: string }
  // Something else stands in the way, such as an order that is too small.
  | { status: 'refused'; message: string }

export interface CouponProblemWords {
  wrongLabel: string
  expiredLabel: string
}

// Marks without a width that come along when a code is copied from a mail.
const UNSEEN_MARKS = ['\u200b', '\u200e', '\u200f', '\u2060', '\ufeff']

// Codes have no spaces, but copied ones do: " spring 15 " is SPRING15.
export function tidyCode(typedCode: string): string {
  const keptCharacters = Array.from(typedCode).filter(
    function belongsToCode(character) {
      return character.trim() != '' && !UNSEEN_MARKS.includes(character)
    },
  )

  return keptCharacters.join('').toUpperCase()
}

// Null when the code works.
export function readProblem(
  answer: CouponAnswer,
  { wrongLabel, expiredLabel }: CouponProblemWords,
): string | null {
  switch (answer.status) {
    case 'applied':
      return null

    case 'wrong':
      return answer.message ?? wrongLabel

    case 'expired':
      return answer.message ?? expiredLabel

    case 'refused':
      return answer.message
  }
}
