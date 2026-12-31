// A pasted code can bring spaces, a dash or the whole sentence around it.
import { DIGITS } from '../words-and-labels/characters'

export function keepCodeDigits(typed: string, codeLength: number): string {
  const digits = typed.split('').filter(function isDigit(character) {
    return DIGITS.includes(character)
  })

  return digits.slice(0, codeLength).join('')
}
