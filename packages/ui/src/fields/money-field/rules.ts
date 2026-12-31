import { DIGITS } from '../../words-and-labels/characters'
import {
  groupDigits,
  keepDigits,
  type NumberSigns,
} from '../number-field/rules'

export interface CurrencyLook {
  symbol: string
  place: 'before' | 'after'
  decimals: number
}

const NOT_IN_SYMBOL = [
  '-',
  '−',
  // Invisible marks that right-to-left languages put around an amount.
  '\u200e',
  '\u200f',
  '\u061c',
]

export function readCurrencyLook(
  currency: string,
  locale: string | undefined,
): CurrencyLook {
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    numberingSystem: 'latn',
  })
  const decimals = formatter.resolvedOptions().maximumFractionDigits ?? 2

  const textBefore: string[] = []
  const textAfter: string[] = []
  let hasDigit = false

  for (const character of formatter.format(1)) {
    if (DIGITS.includes(character)) {
      hasDigit = true
      textAfter.length = 0
      continue
    }

    if (NOT_IN_SYMBOL.includes(character)) {
      continue
    }

    if (hasDigit) {
      textAfter.push(character)
      continue
    }

    textBefore.push(character)
  }

  const symbolBefore = textBefore.join('').trim()

  if (symbolBefore != '') {
    return { symbol: symbolBefore, place: 'before', decimals }
  }

  return { symbol: textAfter.join('').trim(), place: 'after', decimals }
}

// Works on the digits themselves. 19.99 * 100 would give 1998.9999999999998.
export function readCents(
  text: string,
  signs: NumberSigns,
  decimals: number,
): number | null {
  if (keepDigits(text) == '') {
    return null
  }

  const [whole = '', fraction = ''] = text.split(signs.decimal)
  const digits = keepDigits(whole) + fraction.padEnd(decimals, '0')
  const cents = Number(digits)

  if (text.startsWith('-') && cents > 0) {
    return -cents
  }

  return cents
}

export function formatCents(
  cents: number | null,
  signs: NumberSigns,
  decimals: number,
): string {
  if (cents == null || Number.isSafeInteger(cents) == false) {
    return ''
  }

  const digits = String(Math.abs(cents)).padStart(decimals + 1, '0')
  const wholeLength = digits.length - decimals
  let text = groupDigits(digits.slice(0, wholeLength), signs)

  if (decimals > 0) {
    text = text + signs.decimal + digits.slice(wholeLength)
  }

  if (cents < 0) {
    return `-${text}`
  }

  return text
}
