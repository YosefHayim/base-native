interface TraitQuestion {
  personName: string
  trait: string
  choiceCount: number
}

// Answers questions such as "which of 8 hair styles?" from the name alone, so
// a person looks the same on every device and nothing has to be stored.
export function pickTrait({
  personName,
  trait,
  choiceCount,
}: TraitQuestion): number {
  const share = readTraitShare(personName, trait)

  return Math.floor(share * choiceCount)
}

// From 0 up to, but not including, 1.
export function readTraitShare(personName: string, trait: string): number {
  const plainName = personName.trim().toLowerCase().normalize('NFC')
  const nameNumber = turnIntoNumber(`${plainName}${NAME_ENDING}`)
  const traitNumber = (turnIntoNumber(trait) % LARGEST_TRAIT_NUMBER) + 1

  return ((nameNumber * traitNumber) % LARGE_PRIME) / LARGE_PRIME
}

function turnIntoNumber(words: string): number {
  let number = 7

  for (const letter of words) {
    const letterNumber = letter.codePointAt(0) ?? 0

    number = (number * 31 + letterNumber) % LARGE_PRIME
  }

  return number
}

const LARGE_PRIME = 2_147_483_647

// Small enough that a name's number times this one is still an exact number.
const LARGEST_TRAIT_NUMBER = 4_000_000

// Without it, names that differ only in their last letter would look alike.
const NAME_ENDING = ' drawing'
