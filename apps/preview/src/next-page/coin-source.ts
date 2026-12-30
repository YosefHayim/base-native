// The place in turning-medal.tsx where the shown lines begin. A test reads the
// real file and fails when the lines below no longer stand there.
export const FIRST_SOURCE_LINE = 101

export interface CoinChoices {
  icon: string | null
  record: string | null
  metal: string | null
  size: number
  side: 'front' | 'back'
  isLocked: boolean
  spins: boolean
}

export const firstCoinChoices: CoinChoices = {
  icon: null,
  record: null,
  // Gold from the start, the most precious of the metals on offer.
  metal: '#d9ab3c',
  size: 180,
  side: 'front',
  isLocked: false,
  spins: true,
}

export interface SourceLine {
  place: number
  text: string
  isChanged: boolean
}

// The signature of the real component, with the defaults a visitor chose written
// into it. A default in the file does the same as the prop on the coin.
export function writeCoinSource(choices: CoinChoices): SourceLine[] {
  const texts = [
    'export function TurningMedal({',
    writeDefault('icon', choices.icon),
    '  label,',
    writeDefault('record', choices.record),
    '  date,',
    writeDefault('metal', choices.metal),
    `  size = ${choices.size},`,
    '  side,',
    `  defaultSide = '${choices.side}',`,
    '  onSideChange,',
    '  turnLabel,',
    `  disabled = ${choices.isLocked},`,
    `  spins = ${choices.spins},`,
    '  style,',
    '}: TurningMedalProps) {',
  ]
  const untouchedTexts = listUntouchedCoinLines()

  return texts.map(function describeLine(text, place) {
    return {
      place: FIRST_SOURCE_LINE + place,
      text,
      isChanged: text != untouchedTexts[place],
    }
  })
}

export function listUntouchedCoinLines(): string[] {
  return [
    'export function TurningMedal({',
    '  icon,',
    '  label,',
    '  record,',
    '  date,',
    '  metal,',
    '  size = 180,',
    '  side,',
    "  defaultSide = 'front',",
    '  onSideChange,',
    '  turnLabel,',
    '  disabled = false,',
    '  spins = false,',
    '  style,',
    '}: TurningMedalProps) {',
  ]
}

function writeDefault(propName: string, chosen: string | null) {
  if (chosen == null) {
    return `  ${propName},`
  }

  const escaped = chosen.replaceAll('\\', '\\\\').replaceAll("'", "\\'")

  return `  ${propName} = '${escaped}',`
}
