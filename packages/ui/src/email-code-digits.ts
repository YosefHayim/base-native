const DIGITS = '0123456789'

// A pasted code can bring spaces, a dash or the whole sentence around it.
export function keepCodeDigits(typed: string, codeLength: number): string {
  const digits = typed.split('').filter(function isDigit(character) {
    return DIGITS.includes(character)
  })

  return digits.slice(0, codeLength).join('')
}
