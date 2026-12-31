// Stands for an amount that nobody knows, and for one that is no number.
export const MISSING_AMOUNT = '–'
// The most that toFixed can write.
const MOST_DECIMALS = 100
// How far a computer is off after a few steps, as a share of the amount.
const ROUNDING_NOISE = Number.EPSILON * 4

// Without NaN and the like, which would spoil every sum and every scale.
export function keepKnownAmounts(amounts: readonly number[]): number[] {
  return amounts.filter(function isKnown(amount) {
    return Number.isFinite(amount)
  })
}

// 0.1 + 0.2 is 0.30000000000000004 for a computer, but a sum never has more
// decimals than the amounts it is made of. Something that is no number is left
// out, so it can't spoil the others.
export function sumAmounts(amounts: readonly number[]): number {
  const knownAmounts = keepKnownAmounts(amounts)
  let sum = 0
  let mostDecimals = 0
  let largestSize = 0

  for (const amount of knownAmounts) {
    sum += amount
    mostDecimals = Math.max(mostDecimals, countDecimals(amount))
    largestSize = Math.max(largestSize, Math.abs(amount))
  }

  const decimals = Math.min(MOST_DECIMALS, mostDecimals)
  const roundedSum = Number(sum.toFixed(decimals))

  // An app that counted 110.00000000000001 itself means 110. This also turns
  // -0 into 0.
  if (Math.abs(roundedSum) <= largestSize * ROUNDING_NOISE) {
    return 0
  }

  return roundedSum
}

// A computer writes 0.00000015 as "1.5e-7".
function countDecimals(amount: number): number {
  const [digits = '', exponent = '0'] = String(amount).split('e')
  const [, decimals = ''] = digits.split('.')

  return Math.max(0, decimals.length - Number(exponent))
}

export function writeKnownAmount(
  amount: number,
  formatValue: (amount: number) => string,
): string {
  if (Number.isFinite(amount) == false) {
    return MISSING_AMOUNT
  }

  return formatValue(amount)
}
