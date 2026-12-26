interface SkyColor {
  red: number
  green: number
  blue: number
}

interface SkyMoment {
  sunHeight: number
  top: SkyColor
  low: SkyColor
  sun: SkyColor
  glow: SkyColor
  glowOpacity: number
  duskOpacity: number
  starOpacity: number
  seaShade: number
  passedOpacity: number
}

export interface SkyLight {
  top: string
  low: string
  sun: string
  glow: string
  ink: string
  glowOpacity: number
  duskOpacity: number
  starOpacity: number
  seaShade: number
  passedOpacity: number
}

// The sky is a real thing with its own colors, the same in light and dark.
export const SKY_WHITE = '#ffffff'
export const NIGHT_INK = '#0b1026'
export const DUSK_GLOW = '#ffb27a'
export const MOON_LIGHT = '#eef1fb'

// Below this height white is easier to read on the sky, above it dark ink is.
const DARK_INK_FROM = -0.03

const NIGHT: SkyMoment = {
  sunHeight: -0.4,
  top: { red: 12, green: 17, blue: 38 },
  low: { red: 38, green: 49, blue: 88 },
  sun: { red: 255, green: 138, blue: 76 },
  glow: { red: 255, green: 150, blue: 90 },
  glowOpacity: 0,
  duskOpacity: 0,
  starOpacity: 1,
  seaShade: 0.42,
  passedOpacity: 0.07,
}

const DUSK: SkyMoment = {
  sunHeight: -0.14,
  top: { red: 44, green: 54, blue: 104 },
  low: { red: 166, green: 116, blue: 138 },
  sun: { red: 255, green: 138, blue: 76 },
  glow: { red: 255, green: 150, blue: 90 },
  glowOpacity: 0.5,
  duskOpacity: 0.9,
  starOpacity: 0.3,
  seaShade: 0.36,
  passedOpacity: 0.12,
}

const GOLDEN_HOUR: SkyMoment = {
  sunHeight: 0.08,
  top: { red: 142, green: 168, blue: 210 },
  low: { red: 255, green: 209, blue: 164 },
  sun: { red: 255, green: 160, blue: 78 },
  glow: { red: 255, green: 196, blue: 130 },
  glowOpacity: 1,
  duskOpacity: 0.8,
  starOpacity: 0,
  seaShade: 0.2,
  passedOpacity: 0.22,
}

const DAY: SkyMoment = {
  sunHeight: 0.6,
  top: { red: 150, green: 194, blue: 236 },
  low: { red: 236, green: 244, blue: 250 },
  sun: { red: 255, green: 212, blue: 104 },
  glow: { red: 255, green: 252, blue: 240 },
  glowOpacity: 1,
  duskOpacity: 0,
  starOpacity: 0,
  seaShade: 0.12,
  passedOpacity: 0.28,
}

export function pickSkyLight(sunHeight: number): SkyLight {
  if (sunHeight <= DUSK.sunHeight) {
    return mixMoments(NIGHT, DUSK, sunHeight)
  }

  if (sunHeight <= GOLDEN_HOUR.sunHeight) {
    return mixMoments(DUSK, GOLDEN_HOUR, sunHeight)
  }

  return mixMoments(GOLDEN_HOUR, DAY, sunHeight)
}

function mixMoments(
  lower: SkyMoment,
  higher: SkyMoment,
  sunHeight: number,
): SkyLight {
  const distance = higher.sunHeight - lower.sunHeight
  const shareReached = (sunHeight - lower.sunHeight) / distance
  const share = Math.min(1, Math.max(0, shareReached))

  function mix(from: number, to: number) {
    return from + (to - from) * share
  }

  function mixColors(from: SkyColor, to: SkyColor) {
    const red = Math.round(mix(from.red, to.red))
    const green = Math.round(mix(from.green, to.green))
    const blue = Math.round(mix(from.blue, to.blue))

    return `rgb(${red}, ${green}, ${blue})`
  }

  return {
    top: mixColors(lower.top, higher.top),
    low: mixColors(lower.low, higher.low),
    sun: mixColors(lower.sun, higher.sun),
    glow: mixColors(lower.glow, higher.glow),
    ink: pickInk(sunHeight),
    glowOpacity: mix(lower.glowOpacity, higher.glowOpacity),
    duskOpacity: mix(lower.duskOpacity, higher.duskOpacity),
    starOpacity: mix(lower.starOpacity, higher.starOpacity),
    seaShade: mix(lower.seaShade, higher.seaShade),
    passedOpacity: mix(lower.passedOpacity, higher.passedOpacity),
  }
}

function pickInk(sunHeight: number): string {
  if (sunHeight < DARK_INK_FROM) {
    return SKY_WHITE
  }

  return NIGHT_INK
}
