import { DIGITS } from '../../words-and-labels/characters'

export interface NumberSigns {
  decimal: string
  group: string
  lastGroupSize: number
  otherGroupSize: number
  leastGroupedDigits: number
}

export interface NumberRules {
  signs: NumberSigns
  decimals: number
  allowsNegative: boolean
  // The decimal key of a phone follows the phone, not the field.
  deviceDecimal: string
}

// The caret is the number of characters that stand before it.
export interface TypedText {
  text: string
  caret: number
  previousText: string
}

export interface ShownText {
  text: string
  caret: number
}

export interface NumberLimits {
  min: number | undefined
  max: number | undefined
}

interface NumberStep extends NumberLimits {
  value: number | null
  direction: 'up' | 'down'
  step: number
}

interface TypedDigits {
  whole: string
  fraction: string
  hasDecimal: boolean
  isNegative: boolean
  keptBeforeCaret: number
}

interface TypedChange {
  start: number
  inserted: string
  removed: string
}

// More digits than this can't be held exactly by a JavaScript number.
const MOST_DIGITS = 15
const MOST_DECIMALS = 12

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const DECIMAL_SIGNS = ['.', ',', '٫']
const MINUS_SIGNS = ['-', '−', '–']

export function readNumberSigns(locale: string | undefined): NumberSigns {
  const formatter = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 1,
    numberingSystem: 'latn',
  })
  const longSample = splitDigits(formatter.format(12345678.5))
  const shortSample = splitDigits(formatter.format(1234))

  const decimal = longSample.signs.at(-1) ?? '.'
  let leastGroupedDigits = 4

  if (shortSample.signs.length == 0) {
    leastGroupedDigits = 5
  }

  if (longSample.signs.length < 2) {
    return {
      decimal,
      group: '',
      lastGroupSize: 3,
      otherGroupSize: 3,
      leastGroupedDigits,
    }
  }

  return {
    decimal,
    group: longSample.signs[0] ?? '',
    lastGroupSize: longSample.runs.at(-2)?.length ?? 3,
    otherGroupSize: longSample.runs.at(-3)?.length ?? 3,
    leastGroupedDigits,
  }
}

// '1.234,5' gives the runs 1, 234, 5 and the signs . and ,
function splitDigits(sample: string) {
  const runs: string[] = []
  const signs: string[] = []
  let currentRun = ''
  let currentSign = ''

  for (const character of sample) {
    if (DIGITS.includes(character) == false) {
      if (currentRun != '') {
        runs.push(currentRun)
        currentRun = ''
        currentSign = ''
      }

      currentSign = currentSign + character
      continue
    }

    if (currentRun == '' && runs.length > 0) {
      signs.push(currentSign)
    }

    currentRun = currentRun + character
  }

  if (currentRun != '') {
    runs.push(currentRun)
  }

  return { runs, signs }
}

// Turns what the person typed or pasted into the text the field shows, and
// says where the caret belongs in it.
export function typeNumber(typed: TypedText, rules: NumberRules): ShownText {
  const plainTyped = { ...typed, text: readLatinDigits(typed.text) }
  const change = readChange(plainTyped)

  if (isRefusedDecimal(plainTyped, change, rules)) {
    return { text: typed.previousText, caret: change.start }
  }

  const completed = finishDeletedSign(plainTyped, change, rules.signs)
  const decimalPlace = findDecimalPlace(completed, change, rules)
  const digits = readTypedDigits(completed, decimalPlace, rules)

  if (digits.whole.length + rules.decimals > MOST_DIGITS) {
    return { text: typed.previousText, caret: change.start }
  }

  const text = writeDigits(digits, rules.signs)
  const caret = placeCaret(text, digits.keptBeforeCaret, rules.signs)

  return { text, caret }
}

export function readNumber(text: string, signs: NumberSigns): number | null {
  let plainNumber = ''
  let hasDigit = false

  for (const character of text) {
    if (DIGITS.includes(character)) {
      plainNumber = plainNumber + character
      hasDigit = true
    }

    if (character == signs.decimal) {
      plainNumber = `${plainNumber}.`
    }

    if (character == '-') {
      plainNumber = `-${plainNumber}`
    }
  }

  if (hasDigit == false) {
    return null
  }

  const amount = Number(plainNumber)

  if (amount == 0) {
    return 0
  }

  return amount
}

export function formatNumber(
  amount: number | null,
  signs: NumberSigns,
  decimals: number,
): string {
  if (amount == null || Number.isFinite(amount) == false) {
    return ''
  }

  const fixedAmount = Math.abs(amount).toFixed(decimals)
  const [whole = '0', fraction = ''] = fixedAmount.split('.')
  const shownFraction = dropZerosAtEnd(fraction)
  const isZero = Number(fixedAmount) == 0

  const digits = {
    whole,
    fraction: shownFraction,
    hasDecimal: shownFraction != '',
    isNegative: amount < 0 && isZero == false,
  }

  return writeDigits(digits, signs)
}

export function keepInLimits(
  amount: number,
  { min, max }: NumberLimits,
): number {
  if (min != null && amount < min) {
    return min
  }

  if (max != null && amount > max) {
    return max
  }

  return amount
}

// The steps start at the lowest number, or at 0. A number between two steps
// goes to the nearest one in that direction.
export function stepNumber({
  value,
  direction,
  step,
  min,
  max,
}: NumberStep): number {
  const start = min ?? 0
  const current = value ?? 0
  const decimals = Math.max(
    countDecimals(step),
    countDecimals(start),
    countDecimals(current),
  )

  // Whole numbers have no rounding mistakes: 0.1 + 0.2 becomes 1 + 2.
  const scale = 10 ** decimals
  const wholeStart = Math.round(start * scale)
  const wholeStep = Math.round(step * scale)
  const wholeCurrent = Math.round(current * scale)
  const stepsFromStart = (wholeCurrent - wholeStart) / wholeStep

  let nextSteps = Math.floor(stepsFromStart) + 1

  if (direction == 'down') {
    nextSteps = Math.ceil(stepsFromStart) - 1
  }

  const nextNumber = (wholeStart + nextSteps * wholeStep) / scale

  return keepInLimits(nextNumber, { min, max })
}

export function countDecimals(amount: number): number {
  let decimals = 0

  while (
    decimals < MOST_DECIMALS &&
    Number(amount.toFixed(decimals)) != amount
  ) {
    decimals += 1
  }

  return decimals
}

export function groupDigits(whole: string, signs: NumberSigns): string {
  if (signs.group == '' || whole.length < signs.leastGroupedDigits) {
    return whole
  }

  const groups = [whole.slice(-signs.lastGroupSize)]
  let rest = whole.slice(0, -signs.lastGroupSize)

  while (rest != '') {
    groups.unshift(rest.slice(-signs.otherGroupSize))
    rest = rest.slice(0, -signs.otherGroupSize)
  }

  return groups.join(signs.group)
}

// Arabic and Persian keyboards type their own digits.
export function readLatinDigits(text: string): string {
  let latinText = ''

  for (const character of text) {
    const arabicPlace = ARABIC_DIGITS.indexOf(character)
    const persianPlace = PERSIAN_DIGITS.indexOf(character)
    const digitPlace = Math.max(arabicPlace, persianPlace)

    if (digitPlace == -1) {
      latinText = latinText + character
      continue
    }

    latinText = latinText + DIGITS.charAt(digitPlace)
  }

  return latinText
}

// Android in Expo 55 sends only the text. What is the same at the end of both
// texts stands behind the caret, but nothing counts twice: "1" that became "11"
// is one digit that stayed and a new one behind it.
export function guessCaret(previousText: string, text: string): number {
  const { start } = readChange({ text, caret: text.length, previousText })
  const longestEnd = Math.min(previousText.length, text.length) - start
  let endLength = 0

  while (
    endLength < longestEnd &&
    text.at(-endLength - 1) == previousText.at(-endLength - 1)
  ) {
    endLength += 1
  }

  return text.length - endLength
}

// What stands after the caret was there before, so the change is just before it.
export function readChange({
  text,
  caret,
  previousText,
}: TypedText): TypedChange {
  const lengthAfterCaret = text.length - caret
  const previousEnd = Math.max(previousText.length - lengthAfterCaret, 0)
  let start = 0

  while (
    start < caret &&
    start < previousEnd &&
    text[start] == previousText[start]
  ) {
    start += 1
  }

  return {
    start,
    inserted: text.slice(start, caret),
    removed: previousText.slice(start, previousEnd),
  }
}

function isRefusedDecimal(
  { text, caret }: TypedText,
  { inserted }: TypedChange,
  rules: NumberRules,
): boolean {
  if (isTypedDecimal(inserted, rules) == false) {
    return false
  }

  const textAround = text.slice(0, caret - 1) + text.slice(caret)

  return rules.decimals == 0 || textAround.includes(rules.signs.decimal)
}

function isTypedDecimal(inserted: string, rules: NumberRules): boolean {
  if (DECIMAL_SIGNS.includes(inserted) == false) {
    return false
  }

  if (inserted == rules.signs.decimal || inserted == rules.deviceDecimal) {
    return true
  }

  return inserted != rules.signs.group
}

// Deleting a group sign deletes the digit before it, or nothing would happen.
// Deleting the decimal sign takes the decimals too, or 12.50 would become 1250.
function finishDeletedSign(
  typed: TypedText,
  { inserted, removed }: TypedChange,
  signs: NumberSigns,
): TypedText {
  if (inserted != '' || removed == '') {
    return typed
  }

  const { text, caret } = typed

  if (removed == signs.group) {
    return {
      ...typed,
      text: text.slice(0, caret - 1) + text.slice(caret),
      caret: caret - 1,
    }
  }

  if (removed == signs.decimal) {
    return { ...typed, text: text.slice(0, caret) }
  }

  return typed
}

function findDecimalPlace(
  { text, caret }: TypedText,
  { start, inserted }: TypedChange,
  rules: NumberRules,
): number {
  if (inserted.length < 2) {
    if (isTypedDecimal(inserted, rules)) {
      return caret - 1
    }

    return text.indexOf(rules.signs.decimal)
  }

  const pastedPlace = findPastedDecimal(inserted, text, rules)

  if (pastedPlace != -1) {
    return start + pastedPlace
  }

  const placeBefore = text.slice(0, start).indexOf(rules.signs.decimal)

  if (placeBefore != -1) {
    return placeBefore
  }

  return text.indexOf(rules.signs.decimal, caret)
}

// A pasted number can come from any country: 1,234.50 or 1.234,50.
function findPastedDecimal(
  pasted: string,
  text: string,
  rules: NumberRules,
): number {
  const usedSigns = DECIMAL_SIGNS.filter(function isUsed(sign) {
    return pasted.includes(sign)
  })
  const lastPlaces = usedSigns.map(function findLastPlace(sign) {
    return pasted.lastIndexOf(sign)
  })
  const lastPlace = Math.max(-1, ...lastPlaces)

  if (usedSigns.length != 1) {
    return lastPlace
  }

  const [sign = ''] = usedSigns

  if (pasted.indexOf(sign) != lastPlace) {
    return -1
  }

  const placeInText = text.lastIndexOf(sign)
  const digitsBefore = keepDigits(text.slice(0, placeInText))
  const digitsAfter = keepDigits(text.slice(placeInText))
  const canBeGroup =
    digitsAfter.length == 3 &&
    digitsBefore.length > 0 &&
    digitsBefore.length < 4 &&
    Number(digitsBefore) > 0

  if (canBeGroup == false) {
    return lastPlace
  }

  if (sign == rules.signs.decimal && rules.decimals >= 3) {
    return lastPlace
  }

  return -1
}

function readTypedDigits(
  { text, caret }: TypedText,
  decimalPlace: number,
  { decimals, allowsNegative }: NumberRules,
): TypedDigits {
  let whole = ''
  let fraction = ''
  let minusCount = 0
  let keptBeforeCaret = 0
  let place = -1

  for (const character of text) {
    place += 1

    const isAfterDecimal = decimalPlace != -1 && place > decimalPlace
    const isDigit = DIGITS.includes(character)

    if (MINUS_SIGNS.includes(character)) {
      minusCount += 1
    }

    if (isDigit && isAfterDecimal) {
      fraction = fraction + character
    }

    if (isDigit && isAfterDecimal == false) {
      whole = whole + character
    }

    if (place < caret && (isDigit || place == decimalPlace)) {
      keptBeforeCaret += 1
    }
  }

  const hasDecimal = decimals > 0 && decimalPlace != -1

  // A second minus takes the first one away.
  const isNegative = allowsNegative && minusCount % 2 == 1

  if (isNegative) {
    keptBeforeCaret += 1
  }

  const shortWhole = dropZerosAtStart(whole, hasDecimal)
  const addedZeros = shortWhole.length - whole.length

  return {
    whole: shortWhole,
    fraction: fraction.slice(0, decimals),
    hasDecimal,
    isNegative,
    keptBeforeCaret: Math.max(keptBeforeCaret + addedZeros, 0),
  }
}

function dropZerosAtStart(whole: string, hasDecimal: boolean): string {
  let shortWhole = whole

  while (shortWhole.length > 1 && shortWhole.startsWith('0')) {
    shortWhole = shortWhole.slice(1)
  }

  if (shortWhole == '' && hasDecimal) {
    return '0'
  }

  return shortWhole
}

function dropZerosAtEnd(fraction: string): string {
  let shortFraction = fraction

  while (shortFraction.endsWith('0')) {
    shortFraction = shortFraction.slice(0, -1)
  }

  return shortFraction
}

function writeDigits(
  {
    whole,
    fraction,
    hasDecimal,
    isNegative,
  }: Omit<TypedDigits, 'keptBeforeCaret'>,
  signs: NumberSigns,
): string {
  let text = groupDigits(whole, signs)

  if (hasDecimal) {
    text = text + signs.decimal + fraction
  }

  if (isNegative) {
    text = `-${text}`
  }

  return text
}

// The caret stays behind the same digit, however many group signs come or go.
function placeCaret(
  text: string,
  keptBeforeCaret: number,
  signs: NumberSigns,
): number {
  let passedKept = 0
  let caret = 0

  for (const character of text) {
    if (passedKept == keptBeforeCaret) {
      return caret
    }

    caret += 1

    if (character != signs.group) {
      passedKept += 1
    }
  }

  return caret
}

export function keepDigits(text: string): string {
  let digits = ''

  for (const character of text) {
    if (DIGITS.includes(character)) {
      digits = digits + character
    }
  }

  return digits
}
