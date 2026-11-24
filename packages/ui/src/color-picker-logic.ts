const CHANNEL_TOP = 255

export interface ColorChannels {
  red: number
  green: number
  blue: number
  hue: number
  saturation: number
  lightness: number
  alpha: number
}

export type ColorFormat = 'hex' | 'rgb' | 'hsl'

interface RgbChannels {
  red: number
  green: number
  blue: number
}

function isOpaque(channels: ColorChannels): boolean {
  return channels.alpha == 1
}

function readHexPair(channel: number): string {
  const byte = Math.round(channel)
  const pair = byte.toString(16).toUpperCase()
  const hexPairLength = 2

  const isShort = pair.length < hexPairLength

  if (isShort) {
    return `0${pair}`
  }

  return pair
}

function readHexColor(channels: ColorChannels): string {
  const redPair = readHexPair(channels.red)
  const greenPair = readHexPair(channels.green)
  const bluePair = readHexPair(channels.blue)

  const opaque = isOpaque(channels)

  if (opaque) {
    return `#${redPair}${greenPair}${bluePair}`
  }

  const alphaScale = channels.alpha * CHANNEL_TOP
  const alphaByte = Math.round(alphaScale)
  const alphaPair = readHexPair(alphaByte)

  return `#${redPair}${greenPair}${bluePair}${alphaPair}`
}

function readRgbColor(channels: ColorChannels): string {
  const red = Math.round(channels.red)
  const green = Math.round(channels.green)
  const blue = Math.round(channels.blue)

  const opaque = isOpaque(channels)

  if (opaque) {
    return `rgb(${red}, ${green}, ${blue})`
  }

  return `rgba(${red}, ${green}, ${blue}, ${channels.alpha})`
}

function readHslColor(channels: ColorChannels): string {
  const hue = Math.round(channels.hue)
  const saturation = Math.round(channels.saturation)
  const lightness = Math.round(channels.lightness)

  const opaque = isOpaque(channels)

  if (opaque) {
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`
  }

  return `hsla(${hue}, ${saturation}%, ${lightness}%, ${channels.alpha})`
}

export function formatColor(
  channels: ColorChannels,
  format: string,
): string | null {
  const isHex = format == 'hex'

  if (isHex) {
    return readHexColor(channels)
  }

  const isRgb = format == 'rgb'

  if (isRgb) {
    return readRgbColor(channels)
  }

  const isHsl = format == 'hsl'

  if (isHsl) {
    return readHslColor(channels)
  }

  return null
}

function readWrappedHue(hue: number): number {
  const fullCircle = 360
  const turns = Math.floor(hue / fullCircle)
  const spun = turns * fullCircle

  return hue - spun
}

function readSectorRgb(
  sector: number,
  chroma: number,
  second: number,
): RgbChannels {
  const isSectorZero = sector == 0

  if (isSectorZero) {
    return { red: chroma, green: second, blue: 0 }
  }

  const isSectorOne = sector == 1

  if (isSectorOne) {
    return { red: second, green: chroma, blue: 0 }
  }

  const isSectorTwo = sector == 2

  if (isSectorTwo) {
    return { red: 0, green: chroma, blue: second }
  }

  const isSectorThree = sector == 3

  if (isSectorThree) {
    return { red: 0, green: second, blue: chroma }
  }

  const isSectorFour = sector == 4

  if (isSectorFour) {
    return { red: second, green: 0, blue: chroma }
  }

  return { red: chroma, green: 0, blue: second }
}

function readGrayLevel(lightness: number): number {
  const percentScale = 100
  const lightnessShare = lightness / percentScale

  return Math.round(lightnessShare * CHANNEL_TOP)
}

export function readRgbFromHsl(
  hue: number,
  saturation: number,
  lightness: number,
): RgbChannels {
  const isGray = saturation == 0

  if (isGray) {
    const grayLevel = readGrayLevel(lightness)

    return { red: grayLevel, green: grayLevel, blue: grayLevel }
  }

  const percentScale = 100
  const saturationShare = saturation / percentScale
  const lightnessShare = lightness / percentScale
  const doubledLightness = lightnessShare * 2
  const lightnessDistance = Math.abs(doubledLightness - 1)

  const chroma = (1 - lightnessDistance) * saturationShare
  const wrappedHue = readWrappedHue(hue)
  const degreesPerSector = 60
  const hueInSectors = wrappedHue / degreesPerSector
  const pairedSector = hueInSectors % 2

  const sectorDistance = Math.abs(pairedSector - 1)
  const second = chroma * (1 - sectorDistance)
  const halfChroma = chroma / 2
  const matchLight = lightnessShare - halfChroma
  const sectorCount = 6

  const wholeSectors = Math.floor(hueInSectors)
  const sector = wholeSectors % sectorCount
  const fraction = readSectorRgb(sector, chroma, second)
  const redShare = fraction.red + matchLight
  const greenShare = fraction.green + matchLight

  const blueShare = fraction.blue + matchLight

  return {
    red: Math.round(redShare * CHANNEL_TOP),
    green: Math.round(greenShare * CHANNEL_TOP),
    blue: Math.round(blueShare * CHANNEL_TOP),
  }
}
