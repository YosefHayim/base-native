export type GlassVariant = 'regular' | 'clear' | 'solid'

interface GlassRequest {
  variant: GlassVariant
  hasBlur: boolean
  isTransparencyReduced: boolean
}

// With this much of the page color, words keep a contrast of 4.5 to 1 on any
// picture, even one that is all black or all white. The tests hold it there.
export const READABLE_TINT = 0.66
const CLEAR_TINT = 0.24
const TINT_WITHOUT_BLUR = 0.94
const SOLID = 1

export function pickTintOpacity({
  variant,
  hasBlur,
  isTransparencyReduced,
}: GlassRequest): number {
  if (isTransparencyReduced || variant == 'solid') {
    return SOLID
  }

  // Sharp shapes right behind the words are harder to read than blurred ones.
  if (hasBlur == false) {
    return TINT_WITHOUT_BLUR
  }

  if (variant == 'clear') {
    return CLEAR_TINT
  }

  return READABLE_TINT
}
