const ALLOWED_CHARACTERS = 'abcdefghijklmnopqrstuvwxyz0123456789._'

export const SHORTEST_USER_NAME = 3
export const LONGEST_USER_NAME = 24

// Turns what a phone types into what a user name may hold, so "Noa Clay" becomes
// "noa.clay" and nobody has to read a list of rules.
export function cleanUserName(typed: string) {
  const withDots = typed.toLowerCase().split(' ').join('.')

  const allowedCharacters = [...withDots].filter(function isAllowed(character) {
    return ALLOWED_CHARACTERS.includes(character)
  })

  return allowedCharacters.join('').slice(0, LONGEST_USER_NAME)
}
