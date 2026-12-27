interface MoneyAmount {
  // Whole cents: 1250 is $12.50. In yen it is whole yen.
  cents: number
  currency: string
  locale?: string | undefined
  // For a change: +$8.00.
  hasPlus?: boolean
}

// An amount as the reader's country writes it. The digits are the same ones a
// money field shows.
export function writeMoney({
  cents,
  currency,
  locale,
  hasPlus = false,
}: MoneyAmount): string {
  let signDisplay: 'auto' | 'exceptZero' = 'auto'

  if (hasPlus) {
    signDisplay = 'exceptZero'
  }

  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    numberingSystem: 'latn',
    signDisplay,
  })
  const decimals = formatter.resolvedOptions().maximumFractionDigits ?? 2
  const wholeCents = Math.round(cents)

  // Below zero there is a second zero, and it would be written with a minus.
  if (wholeCents == 0) {
    return formatter.format(0)
  }

  return formatter.format(wholeCents / 10 ** decimals)
}
