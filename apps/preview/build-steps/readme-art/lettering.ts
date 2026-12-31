import { fileURLToPath } from 'node:url'
import type { Font, FontCollection } from 'fontkit'
import * as fontkit from 'fontkit'

// TypeScript reads the types of fontkit for browsers, which can't open a file.
// Node loads the build of fontkit that can.
declare module 'fontkit' {
  export function openSync(filename: string): Font | FontCollection
}

export type Lettering = ReturnType<typeof createLettering>

type FontWeight = keyof typeof FONTS

interface LetteringPlace {
  x: number
  y: number
  size: number
  weight?: FontWeight | undefined
  fill: string
  align?: 'middle' | 'end' | undefined
}

function openFont(file: string) {
  const path = new URL(`../../assets/fonts/${file}`, import.meta.url)
  const font = fontkit.openSync(fileURLToPath(path))

  if ('fonts' in font) {
    throw new Error(`${file} holds several fonts, not one.`)
  }

  return font
}

const FONTS = {
  regular: openFont('site-latin.woff2'),
  bold: openFont('site-latin-bold.woff2'),
}

function round(number: number) {
  return Math.round(number * 1000) / 1000
}

// GitHub shows a picture without the fonts of the page, so every letter is
// drawn as a shape. Each shape is written once and placed wherever it is used.
export function createLettering() {
  const shapes = new Map<string, string>()

  function write(
    text: string,
    { x, y, size, weight = 'regular', fill, align }: LetteringPlace,
  ) {
    const font = FONTS[weight]
    const scale = size / font.unitsPerEm
    const run = font.layout(text)
    let penX = x

    if (align == 'middle') {
      penX = x - (run.advanceWidth * scale) / 2
    }

    if (align == 'end') {
      penX = x - run.advanceWidth * scale
    }

    const letters = []

    for (const [position, glyph] of run.glyphs.entries()) {
      const outline = glyph.path.toSVG()
      const id = `${weight[0]}${glyph.id}`

      if (outline != '') {
        shapes.set(id, outline)
        letters.push(
          `<use href="#${id}" transform="translate(${round(penX)} ${y}) scale(${round(scale)} ${round(-scale)})"/>`,
        )
      }

      const glyphPosition = run.positions[position]

      if (glyphPosition != null) {
        penX += glyphPosition.xAdvance * scale
      }
    }

    return `<g ${fill}>${letters.join('')}</g>`
  }

  function measure(
    text: string,
    { size, weight = 'regular' }: { size: number; weight?: FontWeight },
  ) {
    const font = FONTS[weight]
    const run = font.layout(text)

    return (run.advanceWidth * size) / font.unitsPerEm
  }

  function writeShapes() {
    const paths = [...shapes].map(function writePath([id, outline]) {
      return `<path id="${id}" d="${outline}"/>`
    })

    return paths.join('')
  }

  return { write, measure, writeShapes }
}
