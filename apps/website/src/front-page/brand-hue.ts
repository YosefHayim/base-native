const SATURATION = 0.75
const LIGHTNESS = 0.52

// The brand color as the kit reads it, from one turn of the color wheel.
export function writeHueColor(hue: number) {
  const strength = SATURATION * Math.min(LIGHTNESS, 1 - LIGHTNESS)

  // The standard way from hue, saturation and lightness to red, green and blue:
  // each color starts at its own place on a wheel of twelve steps.
  function writeChannel(start: number) {
    const step = (start + hue / 30) % 12
    const share = Math.max(-1, Math.min(step - 3, 9 - step, 1))
    const level = Math.round((LIGHTNESS - strength * share) * 255)

    return level.toString(16).padStart(2, '0')
  }

  const red = writeChannel(0)
  const green = writeChannel(8)
  const blue = writeChannel(4)

  return `#${red}${green}${blue}`
}
