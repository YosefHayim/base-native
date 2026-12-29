import { readContrast } from '../../../../../packages/ui/src/design/brand-colors'

interface PictureOfPage {
  // The page without its words, so only what lies behind them is measured.
  picture: CanvasRenderingContext2D
  corner: DOMRect
}

// The lowest contrast between words and any spot behind them, as drawn now.
export function measureWordsContrast(
  { picture, corner }: PictureOfPage,
  words: HTMLElement,
): number {
  const place = words.getBoundingClientRect()
  const wordsColor = readPaintColor(picture, getComputedStyle(words).color)

  const spots = picture.getImageData(
    Math.round(place.left - corner.left),
    Math.round(place.top - corner.top),
    Math.round(place.width),
    Math.round(place.height),
  )

  const contrasts = listColors(spots).map(function compare(spotColor) {
    return readContrast(wordsColor, spotColor)
  })

  return Math.min(...contrasts)
}

// Draws a copy of the page into a picture. The browser has no call for it, but
// it can draw an SVG with the page inside.
export async function drawPageWithoutWords(
  page: HTMLElement,
): Promise<PictureOfPage> {
  const corner = page.getBoundingClientRect()
  const width = Math.ceil(corner.width)
  const height = Math.ceil(corner.height)
  const drawing = document.createElementNS(SVG_NAMESPACE, 'svg')
  const frame = document.createElementNS(SVG_NAMESPACE, 'foreignObject')
  const style = document.createElement('style')

  style.textContent = `${readPageStyles()} * { color: transparent !important }`
  drawing.setAttribute('width', String(width))
  drawing.setAttribute('height', String(height))
  frame.setAttribute('width', '100%')
  frame.setAttribute('height', '100%')
  frame.append(style, page.cloneNode(true))
  drawing.append(frame)

  const drawingText = new XMLSerializer().serializeToString(drawing)
  const image = new Image()

  image.src = `data:image/svg+xml,${encodeURIComponent(drawingText)}`
  await image.decode()

  const canvas = document.createElement('canvas')
  const picture = canvas.getContext('2d', { willReadFrequently: true })

  if (picture == null) {
    throw new Error('The browser can’t draw a picture')
  }

  canvas.width = width
  canvas.height = height
  picture.drawImage(image, 0, 0)

  return { picture, corner }
}

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg'

function readPageStyles(): string {
  const sheets = Array.from(document.styleSheets)

  const sheetTexts = sheets.map(function writeSheet(sheet) {
    const rules = Array.from(sheet.cssRules)

    const ruleTexts = rules.map(function writeRule(rule) {
      return rule.cssText
    })

    return ruleTexts.join('\n')
  })

  return sheetTexts.join('\n')
}

// The canvas writes every solid color as six hex digits.
function readPaintColor(
  picture: CanvasRenderingContext2D,
  color: string,
): string {
  picture.fillStyle = color

  return String(picture.fillStyle)
}

const NUMBERS_OF_ONE_SPOT = 4

function listColors(spots: ImageData): string[] {
  const colors = new Set<string>()
  const spotCount = spots.data.length / NUMBERS_OF_ONE_SPOT

  for (const spotNumber of Array(spotCount).keys()) {
    const start = spotNumber * NUMBERS_OF_ONE_SPOT
    const spot = spots.data.slice(start, start + NUMBERS_OF_ONE_SPOT)
    const [red = 0, green = 0, blue = 0, opacity = 0] = spot

    if (opacity == 0) {
      throw new Error('Nothing is drawn behind these words')
    }

    colors.add(`#${writeHex(red)}${writeHex(green)}${writeHex(blue)}`)
  }

  return [...colors]
}

function writeHex(strength: number): string {
  return strength.toString(16).padStart(2, '0')
}
