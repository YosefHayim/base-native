const HEX_DIGITS = '0123456789abcdef'
const BRAND_DIGIT_COUNT = 6

export function readBrand(typedText: string): string | null {
  const digits = readDigits(typedText)

  if (digits.length == BRAND_DIGIT_COUNT && hasOnlyHexDigits(digits)) {
    return `#${digits}`
  }

  return null
}

export function canStillBecomeBrand(typedText: string) {
  const digits = readDigits(typedText)

  return digits.length <= BRAND_DIGIT_COUNT && hasOnlyHexDigits(digits)
}

function readDigits(typedText: string) {
  const text = typedText.trim().toLowerCase()

  if (text.startsWith('#')) {
    return text.slice(1)
  }

  return text
}

function hasOnlyHexDigits(digits: string) {
  return Array.from(digits).every(function isHexDigit(digit) {
    return HEX_DIGITS.includes(digit)
  })
}
