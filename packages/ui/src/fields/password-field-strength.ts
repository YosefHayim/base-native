export interface PasswordRule {
  id: string
  label: string
  check: (typedPassword: string) => boolean
}

export const STRENGTH_PARTS = 4

const SHORT_LENGTH = 8
const LONG_LENGTH = 12

interface StrengthQuestion {
  typedPassword: string
  rules: readonly PasswordRule[]
}

// From 0 (nothing typed) to 4. Without rules, length and variety decide.
export function readStrength({ typedPassword, rules }: StrengthQuestion) {
  if (typedPassword.length == 0) {
    return 0
  }

  if (rules.length == 0) {
    return readPlainStrength(typedPassword)
  }

  const metRules = rules.filter(function isMet(rule) {
    return rule.check(typedPassword)
  })
  const isEveryRuleMet = metRules.length == rules.length

  if (isEveryRuleMet && typedPassword.length >= LONG_LENGTH) {
    return STRENGTH_PARTS
  }

  const metShare = metRules.length / rules.length
  const filledParts = Math.floor(metShare * (STRENGTH_PARTS - 1))

  return Math.max(1, filledParts)
}

function readPlainStrength(typedPassword: string) {
  const characters = Array.from(typedPassword)
  const hasBothCases =
    typedPassword != typedPassword.toLowerCase() &&
    typedPassword != typedPassword.toUpperCase()
  const hasDigitOrSign = characters.some(function isNotALetter(character) {
    return character.toLowerCase() == character.toUpperCase()
  })

  const strengths = [
    typedPassword.length >= SHORT_LENGTH,
    typedPassword.length >= LONG_LENGTH,
    hasBothCases,
    hasDigitOrSign,
  ]
  const metStrengths = strengths.filter(Boolean)

  return Math.max(1, metStrengths.length)
}
