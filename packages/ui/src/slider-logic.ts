export function readSliderThumbs(
  value: readonly number[] | null,
  defaultValue: readonly number[] | null,
  min: number,
  max: number,
): readonly number[] {
  const isValuePassed = value != null

  if (isValuePassed) {
    return value
  }

  const isDefaultPassed = defaultValue != null

  if (isDefaultPassed) {
    return defaultValue
  }

  return [min, max]
}

export function clampThumb(
  candidate: number,
  min: number,
  max: number,
  step: number,
): number {
  const isBelowMin = candidate < min

  if (isBelowMin) {
    return min
  }

  const isAboveMax = candidate > max

  if (isAboveMax) {
    return max
  }

  const isStepFlat = step == 0

  if (isStepFlat) {
    return candidate
  }

  const stepsFromMin = Math.round((candidate - min) / step)
  const snapped = min + stepsFromMin * step

  const isSnappedAboveMax = snapped > max

  if (isSnappedAboveMax) {
    return max
  }

  return snapped
}
