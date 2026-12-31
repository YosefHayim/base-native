import { DIGITS } from '../../words-and-labels/characters'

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
  // How far away it is, in your own words. At the end of the row.
  distance?: string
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

export const ENGLISH_UNIT_WORDS: readonly string[] = [
  'apt',
  'apartment',
  'unit',
  'suite',
  'ste',
  'flat',
]

// "12 Carter St apt 4B, Portland" is a search for "12 Carter St, Portland", and
// "apt 4B" is kept for the field that no address service can fill in.
export function splitTypedUnit(
  typedWords: string,
  unitWords: readonly string[],
): TypedAddress {
  const words = typedWords.split(' ').filter(function isNotEmpty(word) {
    return word != ''
  })

  const unitStart = words.findIndex(function startsUnit(word, wordIndex) {
    const wordsBefore = words.slice(0, wordIndex)

    if (wordsBefore.some(isStreetName) == false) {
      return false
    }

    if (word.startsWith('#')) {
      return isHouseNumber(words[0]) && isUnitName(word.slice(1))
    }

    return (
      unitWords.includes(readPlainWord(word)) &&
      isUnitName(words[wordIndex + 1])
    )
  })

  if (unitStart == -1) {
    return { search: words.join(' '), unit: '' }
  }

  let unitEnd = unitStart + 2

  if (words[unitStart]?.startsWith('#')) {
    unitEnd = unitStart + 1
  }

  const street = words.slice(0, unitStart).join(' ')
  const unit = words.slice(unitStart, unitEnd).join(' ')
  const place = words.slice(unitEnd).join(' ')
  const plainStreet = dropLastComma(street)
  const plainUnit = dropLastComma(unit)

  if (place == '') {
    return { search: plainStreet, unit: plainUnit }
  }

  if (street.endsWith(',') || unit.endsWith(',')) {
    return { search: `${plainStreet}, ${place}`, unit: plainUnit }
  }

  return { search: `${street} ${place}`, unit }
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

function hasDigit(word: string): boolean {
  return Array.from(word).some(function isDigit(character) {
    return DIGITS.includes(character)
  })
}

// "Carter", but not "12" and not "B".
function isStreetName(word: string): boolean {
  return word.length > 1 && hasDigit(word) == false
}

// In "Calle 100 #8A-55" the # stands before the house, not before an apartment.
function isHouseNumber(word: string | undefined): boolean {
  return word != null && hasDigit(word)
}

// 4B, 12 or E. Everything else after "Flat" is a street, such as Flat Rock Rd.
function isUnitName(word: string | undefined): boolean {
  if (word == null) {
    return false
  }

  const plainWord = readPlainWord(dropLastComma(word))

  return plainWord.length == 1 || hasDigit(plainWord)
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
