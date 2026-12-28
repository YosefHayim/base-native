interface Rgb {
  red: number
  green: number
  blue: number
}

interface BrandSurface {
  brand: string
  background: string
  quietSurface: string
}

export interface BrandColors {
  primary: string
  primaryForeground: string
  primaryPressed: string
  primaryInk: string
  primarySoftForeground: string
  primaryPanel: string
  chosenControl: string
  ring: string
  focusRing: string
}

// The lowest contrast at which the web accessibility rules (WCAG AA) call
// a shape visible and small text readable.
const VISIBLE_SHAPE_CONTRAST = 3
const READABLE_TEXT_CONTRAST = 4.5

const BLACK: Rgb = { red: 0, green: 0, blue: 0 }
const WHITE: Rgb = { red: 255, green: 255, blue: 255 }

export function pickBrandColors(surface: BrandSurface): BrandColors {
  const brand = readHexColor(surface.brand)
  const background = readHexColor(surface.background)
  const quietSurface = readHexColor(surface.quietSurface)
  const plateContrast = pickPlateContrast(background)
  const plate = moveAwayFrom(background, brand, plateContrast)
  const pageInk = moveAwayFrom(background, brand, READABLE_TEXT_CONTRAST)
  const ink = moveAwayFrom(quietSurface, pageInk, READABLE_TEXT_CONTRAST)
  const plateInk = pickInkOn(plate)
  const chosenControl = moveAwayFrom(
    quietSurface,
    plate,
    VISIBLE_SHAPE_CONTRAST,
  )
  const panel = pickPanel(plate, plateInk)
  const softPlateInk = pickSoftInk(panel, plate, plateInk)

  return {
    primary: writeHexColor(plate),
    primaryForeground: writeHexColor(plateInk),
    primaryPressed: writeSeeThroughColor(plate, 0.85),
    primaryInk: writeHexColor(ink),
    primarySoftForeground: writeHexColor(softPlateInk),
    primaryPanel: writeHexColor(panel),
    chosenControl: writeHexColor(chosenControl),
    ring: writeHexColor(ink),
    focusRing: writeHexColor(ink),
  }
}

// A card on the brand color. It leans toward the words on it when they stay
// readable, and away from them when they don't.
function pickPanel(plate: Rgb, plateInk: Rgb): Rgb {
  const panelNearInk = mix(plate, plateInk, 0.1)

  if (measureContrast(panelNearInk, plateInk) >= READABLE_TEXT_CONTRAST) {
    return panelNearInk
  }

  const farFromInk = pickInkOn(plateInk)

  return mix(plate, farFromInk, 0.1)
}

// Quieter words on the brand color, but only as quiet as they can be read.
function pickSoftInk(panel: Rgb, plate: Rgb, plateInk: Rgb): Rgb {
  const softInk = mix(plateInk, plate, 0.1)

  const isReadable =
    measureContrast(softInk, plate) >= READABLE_TEXT_CONTRAST &&
    measureContrast(softInk, panel) >= READABLE_TEXT_CONTRAST

  if (isReadable) {
    return softInk
  }

  return plateInk
}

// A yellow button on a white page is a normal choice, so only a color that is
// almost white is changed there. On a dark page a dark button disappears.
function pickPlateContrast(background: Rgb): number {
  const isLightBackground = readBrightness(background) > 0.5

  if (isLightBackground) {
    return 1.2
  }

  return VISIBLE_SHAPE_CONTRAST
}

export function readContrast(firstColor: string, secondColor: string): number {
  return measureContrast(readHexColor(firstColor), readHexColor(secondColor))
}

function readHexColor(color: string): Rgb {
  const isSixDigitHex = color.startsWith('#') && color.length == 7
  const red = Number(`0x${color.slice(1, 3)}`)
  const green = Number(`0x${color.slice(3, 5)}`)
  const blue = Number(`0x${color.slice(5, 7)}`)
  const isNumber = Number.isNaN(red + green + blue) == false

  if (isSixDigitHex && isNumber) {
    return { red, green, blue }
  }

  throw new Error(
    `Write the color like #2563eb. This one can't be read: ${color}`,
  )
}

function writeHexColor({ red, green, blue }: Rgb): string {
  const channels = [red, green, blue].map(function writeChannel(channel) {
    return channel.toString(16).padStart(2, '0')
  })

  return `#${channels.join('')}`
}

function writeSeeThroughColor(
  { red, green, blue }: Rgb,
  opacity: number,
): string {
  return `rgba(${red}, ${green}, ${blue}, ${opacity})`
}

function pickInkOn(plate: Rgb): Rgb {
  const isWhiteEasierToRead =
    measureContrast(WHITE, plate) >= measureContrast(BLACK, plate)

  if (isWhiteEasierToRead) {
    return WHITE
  }

  return BLACK
}

// Mixes in white on a dark background, or black on a light one, only until the
// color can be seen, so it stays as close to the brand as possible.
function moveAwayFrom(
  background: Rgb,
  brand: Rgb,
  wantedContrast: number,
): Rgb {
  const farColor = pickInkOn(background)
  let visibleColor = brand

  for (const share of MIX_SHARES) {
    visibleColor = mix(brand, farColor, share)

    if (measureContrast(visibleColor, background) >= wantedContrast) {
      return visibleColor
    }
  }

  return visibleColor
}

function mix(color: Rgb, otherColor: Rgb, otherShare: number): Rgb {
  function mixChannel(channel: number, otherChannel: number) {
    return Math.round(channel + (otherChannel - channel) * otherShare)
  }

  return {
    red: mixChannel(color.red, otherColor.red),
    green: mixChannel(color.green, otherColor.green),
    blue: mixChannel(color.blue, otherColor.blue),
  }
}

function measureContrast(firstColor: Rgb, secondColor: Rgb): number {
  const firstBrightness = readBrightness(firstColor)
  const secondBrightness = readBrightness(secondColor)
  const brighter = Math.max(firstBrightness, secondBrightness)
  const darker = Math.min(firstBrightness, secondBrightness)

  return (brighter + 0.05) / (darker + 0.05)
}

// The formula for relative luminance: https://www.w3.org/TR/WCAG22/#dfn-relative-luminance
function readBrightness({ red, green, blue }: Rgb): number {
  const redLight = readChannelLight(red)
  const greenLight = readChannelLight(green)
  const blueLight = readChannelLight(blue)

  return 0.2126 * redLight + 0.7152 * greenLight + 0.0722 * blueLight
}

function readChannelLight(channel: number): number {
  const share = channel / 255

  if (share <= 0.04045) {
    return share / 12.92
  }

  return ((share + 0.055) / 1.055) ** 2.4
}

const MIX_SHARES = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]
