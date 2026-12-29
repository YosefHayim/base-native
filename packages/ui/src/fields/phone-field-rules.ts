import {
  keepDigits,
  readChange,
  readLatinDigits,
  type TypedText,
} from './number-field-rules'
import { PHONE_COUNTRIES, type PhoneCountry } from './phone-field-countries'
import {
  COUNTRIES_WITH_FIRST_ZERO,
  OTHER_FIRST_DIGITS,
  PHONE_SHAPES,
  type PhoneShape,
} from './phone-field-shapes'

export interface PhoneNumber {
  country: PhoneCountry
  digits: string
}

export interface TypedPhone extends PhoneNumber {
  text: string
  caret: number
}

// The world's plan for phone numbers allows no more than this.
const MOST_PHONE_DIGITS = 15
const LONGEST_DIAL_CODE = 3
const RUSSIAN_LENGTH_WITH_EIGHT = 11
const PLAIN_GROUP_SIZE = 3
const NORTH_AMERICAN_DIAL = '1'

export function findPhoneCountry(code: string): PhoneCountry {
  const country = PHONE_COUNTRIES.find(function hasCode(candidate) {
    return candidate.code == code
  })

  if (country == null) {
    throw new Error(`PhoneField knows no country with the code ${code}.`)
  }

  return country
}

// '+4915112345678' is Germany with 15112345678.
export function readPhoneValue(
  value: string,
  currentCountry: PhoneCountry,
): PhoneNumber {
  const digits = keepDigits(value)

  for (const dial of listPossibleDials(digits)) {
    const nationalDigits = digits.slice(dial.length)
    const country = pickCountry(dial, nationalDigits, currentCountry)

    if (country != null) {
      return { country, digits: nationalDigits }
    }
  }

  return { country: currentCountry, digits: '' }
}

export function writePhoneValue({ country, digits }: PhoneNumber): string {
  if (digits == '') {
    return ''
  }

  return `+${country.dial}${digits}`
}

export function formatPhoneDigits({ country, digits }: PhoneNumber): string {
  const shape = pickShape(country.code, digits)

  if (shape == null) {
    return groupPlainly(digits)
  }

  let text = ''
  let digitPlace = 0

  for (const slot of shape) {
    if (digitPlace == digits.length) {
      return text
    }

    if (slot == '#') {
      text = text + digits.charAt(digitPlace)
      digitPlace += 1
      continue
    }

    text = text + slot
  }

  return text + digits.slice(digitPlace)
}

export function pickPlaceholder(country: PhoneCountry): string {
  const shapes = PHONE_SHAPES[country.code] ?? []
  const [mainShape] = shapes

  if (mainShape == null) {
    return ''
  }

  return mainShape.shape.replaceAll('#', '0')
}

export function typePhone(typed: TypedText, country: PhoneCountry): TypedPhone {
  const plainTyped = { ...typed, text: readLatinDigits(typed.text) }
  const { inserted, removed } = readChange(plainTyped)
  let { text, caret } = plainTyped

  if (startsInternationally(text, inserted)) {
    return typeInternationalPhone(text, country)
  }

  // Deleting a space or a dash deletes the digit before it.
  const hasDeletedOnlySigns =
    inserted == '' && removed != '' && keepDigits(removed) == ''

  if (hasDeletedOnlySigns) {
    const textBefore = dropLastDigit(text.slice(0, caret))

    text = textBefore + text.slice(caret)
    caret = textBefore.length
  }

  const typedDigits = keepDigits(text)
  const digits = dropTrunkPrefix(typedDigits, country)
  const droppedDigits = typedDigits.length - digits.length
  const digitsBeforeCaret = keepDigits(text.slice(0, caret)).length

  if (country.dial.length + digits.length > MOST_PHONE_DIGITS) {
    return createTypedPhone(
      { country, digits: keepDigits(typed.previousText) },
      digitsBeforeCaret - 1,
    )
  }

  const nextCountry = pickCountry(country.dial, digits, country) ?? country

  return createTypedPhone(
    { country: nextCountry, digits },
    digitsBeforeCaret - droppedDigits,
  )
}

export function searchPhoneCountries(
  countries: readonly PhoneCountry[],
  typedSearch: string,
): readonly PhoneCountry[] {
  const search = foldWords(typedSearch)
  const searchedDial = keepDigits(readLatinDigits(typedSearch))

  if (search == '') {
    return countries
  }

  if (searchedDial != '') {
    return countries.filter(function hasDial(country) {
      return country.dial.startsWith(searchedDial)
    })
  }

  const startingCountries = countries.filter(
    function startsWithSearch(country) {
      return (
        foldWords(country.name).startsWith(search) ||
        country.code.toLowerCase() == search
      )
    },
  )
  const otherCountries = countries.filter(function containsSearch(country) {
    return (
      startingCountries.includes(country) == false &&
      foldWords(country.name).includes(search)
    )
  })

  return [...startingCountries, ...otherCountries]
}

// 0049 means the same as +49. Nobody types it from memory, but it is pasted.
function startsInternationally(text: string, inserted: string): boolean {
  if (text.trimStart().startsWith('+')) {
    return true
  }

  return keepDigits(text).startsWith('00') && inserted.length > 1
}

function typeInternationalPhone(
  text: string,
  currentCountry: PhoneCountry,
): TypedPhone {
  let internationalDigits = keepDigits(text)

  if (internationalDigits.startsWith('00')) {
    internationalDigits = internationalDigits.slice(2)
  }

  const shortDigits = internationalDigits.slice(0, MOST_PHONE_DIGITS)
  const phone = readPhoneValue(shortDigits, currentCountry)

  // The code is not complete yet, so it stays in the field.
  if (phone.digits == '' && isCompleteDial(shortDigits) == false) {
    const typedCode = `+${shortDigits}`

    return {
      country: currentCountry,
      digits: '',
      text: typedCode,
      caret: typedCode.length,
    }
  }

  // Many people write +49 (0)151, which has one 0 too many.
  const digits = dropTrunkPrefix(phone.digits, phone.country)

  return createTypedPhone({ country: phone.country, digits }, digits.length)
}

function createTypedPhone(
  phone: PhoneNumber,
  digitsBeforeCaret: number,
): TypedPhone {
  const text = formatPhoneDigits(phone)

  return { ...phone, text, caret: findCaret(text, digitsBeforeCaret) }
}

function findCaret(text: string, digitsBeforeCaret: number): number {
  if (digitsBeforeCaret >= keepDigits(text).length) {
    return text.length
  }

  let passedDigits = 0
  let caret = 0

  for (const character of text) {
    if (passedDigits >= digitsBeforeCaret) {
      return caret
    }

    caret += 1

    if (keepDigits(character) != '') {
      passedDigits += 1
    }
  }

  return caret
}

function listPossibleDials(digits: string): string[] {
  const dials: string[] = []
  let length = Math.min(LONGEST_DIAL_CODE, digits.length)

  while (length > 0) {
    dials.push(digits.slice(0, length))
    length -= 1
  }

  return dials
}

function isCompleteDial(digits: string): boolean {
  return PHONE_COUNTRIES.some(function hasDial(country) {
    return country.dial == digits
  })
}

function pickCountry(
  dial: string,
  digits: string,
  currentCountry: PhoneCountry,
): PhoneCountry | undefined {
  const candidates = PHONE_COUNTRIES.filter(function hasDial(country) {
    return country.dial == dial
  })
  const exactCountry = candidates.find(function matchesStart({ starts = [] }) {
    return starts.some(function isStart(start) {
      return digits.startsWith(start)
    })
  })

  if (exactCountry != null) {
    return exactCountry
  }

  if (
    candidates.includes(currentCountry) &&
    canBelongTo(currentCountry, digits)
  ) {
    return currentCountry
  }

  return candidates.find(function isMainCountry(country) {
    return country.starts == null
  })
}

// Somebody who chose Canada keeps it while the area code is half typed.
function canBelongTo({ starts }: PhoneCountry, digits: string): boolean {
  if (starts == null) {
    return true
  }

  return starts.some(function canStillMatch(start) {
    return start.startsWith(digits)
  })
}

function dropTrunkPrefix(digits: string, country: PhoneCountry): string {
  // In Russia 8 is dialled first, but 812 is also the start of many numbers.
  if (country.dial == '7') {
    if (digits.length == RUSSIAN_LENGTH_WITH_EIGHT && digits.startsWith('8')) {
      return digits.slice(1)
    }

    return digits
  }

  const trunkPrefix = pickTrunkPrefix(country)

  if (trunkPrefix != null && digits.startsWith(trunkPrefix)) {
    return digits.slice(trunkPrefix.length)
  }

  return digits
}

function pickTrunkPrefix({ code, dial }: PhoneCountry): string | undefined {
  if (dial == NORTH_AMERICAN_DIAL) {
    return NORTH_AMERICAN_DIAL
  }

  if (hasStart(COUNTRIES_WITH_FIRST_ZERO, code)) {
    return '0'
  }

  return OTHER_FIRST_DIGITS[code]
}

// The rows hold many starts each, with a space between them.
function hasStart(rows: readonly string[], text: string): boolean {
  return rows.some(function holdsStart(row) {
    return row.split(' ').some(function isStart(start) {
      return text.startsWith(start)
    })
  })
}

function pickShape(countryCode: string, digits: string): string | undefined {
  const shapes = PHONE_SHAPES[countryCode] ?? []

  const areaShapes = shapes.filter(function isForArea({ areas = [] }) {
    return hasStart(areas, digits)
  })

  if (areaShapes.length > 0) {
    return pickShapeForLength(areaShapes, digits.length)
  }

  const otherShapes = shapes.filter(function isForAllOthers({ areas }) {
    return areas == null
  })

  return pickShapeForLength(otherShapes, digits.length)
}

function pickShapeForLength(
  shapes: readonly PhoneShape[],
  digitCount: number,
): string | undefined {
  const matchingShape = shapes.find(function hasRoom({ upTo }) {
    return upTo == null || digitCount <= upTo
  })

  return matchingShape?.shape
}

function groupPlainly(digits: string): string {
  const groups: string[] = []
  let rest = digits

  // One digit never stands alone at the end.
  while (rest.length > PLAIN_GROUP_SIZE + 1) {
    groups.push(rest.slice(0, PLAIN_GROUP_SIZE))
    rest = rest.slice(PLAIN_GROUP_SIZE)
  }

  groups.push(rest)

  return groups.join(' ')
}

function dropLastDigit(text: string): string {
  let shorterText = text

  while (shorterText != '') {
    const lastCharacter = shorterText.slice(-1)

    shorterText = shorterText.slice(0, -1)

    if (keepDigits(lastCharacter) != '') {
      return shorterText
    }
  }

  return shorterText
}

const FIRST_ACCENT = '\u0300'
const LAST_ACCENT = '\u036f'

// 'Türkiye' and 'turkiye' are the same word for a search.
function foldWords(words: string): string {
  let foldedWords = ''

  for (const character of words.normalize('NFD')) {
    const isAccent = character >= FIRST_ACCENT && character <= LAST_ACCENT

    if (isAccent == false) {
      foldedWords = foldedWords + character
    }
  }

  return foldedWords.trim().toLowerCase()
}
