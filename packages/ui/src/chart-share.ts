// A tenth of a percent, the smallest share that is written out.
const SMALLEST_WRITTEN_SHARE = 0.001

// 0.3333 becomes 33.3%. A tiny share never reads as nothing, and almost
// everything never reads as everything.
export function writeExactShare(share: number, locale?: string): string {
  if (share > 0 && share < SMALLEST_WRITTEN_SHARE) {
    return `<${writePercent(SMALLEST_WRITTEN_SHARE, locale)}`
  }

  const largestWrittenShare = 1 - SMALLEST_WRITTEN_SHARE

  if (share < 1 && share > largestWrittenShare) {
    return `>${writePercent(largestWrittenShare, locale)}`
  }

  return writePercent(share, locale)
}

function writePercent(share: number, locale?: string): string {
  return share.toLocaleString(locale, {
    style: 'percent',
    maximumFractionDigits: 1,
  })
}
