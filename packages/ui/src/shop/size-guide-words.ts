import {
  readOtherUnit,
  readShownAmount,
  type SizeAdvice,
  type SizeUnit,
  toCentimeters,
  writeAmount,
} from './size-guide-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    sizeGuide: SizeGuideWords
  }
}

// Words in braces become the real size, measure or amount.
export interface SizeGuideWords {
  size: string
  unit: string
  centimeters: string
  inches: string
  centimetersInFull: string
  inchesInFull: string
  noMeasures: string
  noMeasuresLine: string
  fits: string
  fitsLine: string
  between: string
  betweenLine: string
  mixed: string
  mixedLine: string
  outside: string
  startsAt: string
  endsAt: string
  otherUnit: string
  otherUnitLine: string
  showCentimeters: string
  showInches: string
  choose: string
  chosen: string
  notAvailable: string
  noSizes: string
  spokenRange: string
  suggested: string
}

export const englishSizeGuideWords = {
  // Above the column with the names of the sizes.
  size: 'Size',
  centimeters: 'cm',
  inches: 'in',
  // In a sentence.
  centimetersInFull: 'cm',
  inchesInFull: 'inches',
  noMeasures: 'Find your size',
  noMeasuresLine: 'Type one measure or more to get a suggestion.',
  // Suggestions, never a promise. Nobody knows the cut from two numbers.
  fits: '{size} is the closest match',
  fitsLine: 'Your measures are in the range of {size}. The cut can differ.',
  between: 'Between {closer} and {looser}',
  betweenLine: '{closer} sits closer and {looser} sits looser.',
  mixed: '{largest} has room for all of them',
  mixedLine: 'Your measures are in sizes {smallest} to {largest}.',
  outside: 'No size for this measure',
  startsAt: '{measure} starts at {limit} {unit} here. Yours is {amount}.',
  endsAt: '{measure} ends at {limit} {unit} here. Yours is {amount}.',
  otherUnit: 'Did you mean {unit}?',
  otherUnitLine:
    '{amount} {unit} would fit this table and {amount} {typedUnit} would not.',
  showCentimeters: 'Change to cm',
  showInches: 'Change to inches',
  choose: 'Choose {size}',
  chosen: '{size} chosen',
  notAvailable: '{size} not available',
  noSizes: 'No sizes in this table yet',
  // Only heard, with a screen reader.
  unit: 'Unit',
  spokenRange: '{measure} {from} to {to} {unit}',
  suggested: 'suggested',
}

// "in" alone is no word in a sentence, and a screen reader would say just that.
export function writeUnitInFull(unit: SizeUnit, words: SizeGuideWords): string {
  if (unit == 'cm') {
    return words.centimetersInFull
  }

  return words.inchesInFull
}

export function writeUnit(unit: SizeUnit, words: SizeGuideWords): string {
  if (unit == 'cm') {
    return words.centimeters
  }

  return words.inches
}

interface AdviceToWrite {
  advice: SizeAdvice
  unit: SizeUnit
  measurements: Readonly<Record<string, number | null>>
  words: SizeGuideWords
  locale: string | undefined
}

interface WrittenAdvice {
  title: string
  line: string
}

export function writeAdvice({
  advice,
  unit,
  measurements,
  words,
  locale,
}: AdviceToWrite): WrittenAdvice {
  function writeCentimeters(centimeters: number): string {
    return writeAmount(readShownAmount(centimeters, unit), locale)
  }

  switch (advice.kind) {
    case 'no-measures':
      return { title: words.noMeasures, line: words.noMeasuresLine }

    case 'fits':
      return {
        title: words.fits.replaceAll('{size}', advice.size.label),
        line: words.fitsLine.replaceAll('{size}', advice.size.label),
      }

    case 'between': {
      const names = {
        closer: advice.closer.label,
        looser: advice.looser.label,
      }

      return {
        title: fillWords(words.between, names),
        line: fillWords(words.betweenLine, names),
      }
    }

    case 'mixed': {
      const names = {
        smallest: advice.smallest.label,
        largest: advice.largest.label,
      }

      return {
        title: fillWords(words.mixed, names),
        line: fillWords(words.mixedLine, names),
      }
    }

    case 'outside': {
      const { measure, side, limit } = advice
      let sentence = words.endsAt

      if (side == 'below') {
        sentence = words.startsAt
      }

      return {
        title: words.outside,
        line: fillWords(sentence, {
          measure: measure.label,
          limit: writeCentimeters(limit),
          amount: writeCentimeters(measurements[measure.id] ?? 0),
          unit: writeUnitInFull(unit, words),
        }),
      }
    }

    case 'other-unit': {
      const names = {
        amount: writeCentimeters(measurements[advice.measure.id] ?? 0),
        typedUnit: writeUnitInFull(unit, words),
        unit: writeUnitInFull(advice.unit, words),
      }

      return {
        title: fillWords(words.otherUnit, names),
        line: fillWords(words.otherUnitLine, names),
      }
    }
  }
}

export function fillWords(
  sentence: string,
  names: Readonly<Record<string, string>>,
): string {
  let filledSentence = sentence

  for (const [name, word] of Object.entries(names)) {
    filledSentence = filledSentence.replaceAll(`{${name}}`, word)
  }

  return filledSentence
}

// The number stays as it was typed, and is now read in the other unit.
export function readInOtherUnit(centimeters: number, unit: SizeUnit): number {
  return toCentimeters(readShownAmount(centimeters, unit), readOtherUnit(unit))
}
