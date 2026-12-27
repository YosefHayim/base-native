export interface Address {
  street: string
  // Apartment, floor or company.
  extra: string
  city: string
  region: string
  postalCode: string
  country: string
}

export type AddressPart = keyof Address

export interface AddressField {
  part: AddressPart
  label: string
  optional?: boolean
  width?: 'full' | 'half'
}

export interface AddressSuggestion {
  id: string
  // The street and the number.
  title: string
  description?: string
  // Without it onPick is asked for the address.
  address?: Partial<Address>
}

interface TypedAddress {
  // What to search for. An apartment in it makes most address services blind.
  search: string
  // The apartment as it was typed, or an empty text.
  unit: string
}

export const EMPTY_ADDRESS: Address = {
  street: '',
  extra: '',
  city: '',
  region: '',
  postalCode: '',
  country: '',
}

// "12 Carter St apt 4B, Portland" is a search for "12 Carter St, Portland", and
// "apt 4B" is kept for the field that no address service can fill in.
export function splitTypedUnit(
  typedWords: string,
  unitWords: readonly string[],
): TypedAddress {
  const words = typedWords.split(' ').filter(function isNotEmpty(word) {
    return word != ''
  })
  const wholeSearch = { search: words.join(' '), unit: '' }

  const unitStart = words.findIndex(function startsUnit(word, wordIndex) {
    if (wordIndex == 0) {
      return false
    }

    if (word.startsWith('#') && word.length > 1) {
      return true
    }

    const hasNumberAfter = words[wordIndex + 1] != null

    return hasNumberAfter && unitWords.includes(readPlainWord(word))
  })

  if (unitStart == -1) {
    return wholeSearch
  }

  const wordsBefore = words.slice(0, unitStart)
  const wordsFromUnit = words.slice(unitStart)
  const commaIndex = wordsFromUnit.findIndex(function endsWithComma(word) {
    return word.endsWith(',')
  })

  if (commaIndex == -1) {
    return { search: wordsBefore.join(' '), unit: wordsFromUnit.join(' ') }
  }

  const unit = wordsFromUnit.slice(0, commaIndex + 1).join(' ')
  const wordsAfter = wordsFromUnit.slice(commaIndex + 1)
  const placeBefore = dropLastComma(wordsBefore.join(' '))

  return {
    search: `${placeBefore}, ${wordsAfter.join(' ')}`.trim(),
    unit: dropLastComma(unit),
  }
}

// What the service knows, and the apartment that was typed.
export function fillAddress(
  foundAddress: Partial<Address>,
  typedUnit: string,
): Address {
  const address = { ...EMPTY_ADDRESS, ...foundAddress }

  if (address.extra == '') {
    return { ...address, extra: typedUnit }
  }

  return address
}

// The fields that still need words before something can be sent there.
export function listMissingParts(
  address: Address,
  fields: readonly AddressField[],
): readonly AddressPart[] {
  return fields
    .filter(function isMissing(field) {
      return !field.optional && address[field.part].trim() == ''
    })
    .map(function readPart(field) {
      return field.part
    })
}

// The arrow keys walk down from the search field through the results. Null is
// the field itself, above the first result.
export function readNextRow(
  row: number | null,
  step: 1 | -1,
  rowCount: number,
): number | null {
  const lastRow = rowCount - 1

  if (row == null && step == 1) {
    return 0
  }

  if (row == null || row + step < 0) {
    return null
  }

  return Math.min(row + step, lastRow)
}

function readPlainWord(word: string): string {
  const lowercaseWord = word.toLowerCase()

  if (lowercaseWord.endsWith('.')) {
    return lowercaseWord.slice(0, -1)
  }

  return lowercaseWord
}

function dropLastComma(words: string): string {
  if (words.endsWith(',')) {
    return words.slice(0, -1)
  }

  return words
}
