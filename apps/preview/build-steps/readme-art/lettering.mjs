import { fileURLToPath } from 'node:url'
import * as fontkit from 'fontkit'

function openFont(file) {
  const path = new URL(`../../assets/fonts/${file}`, import.meta.url)

  return fontkit.openSync(fileURLToPath(path))
}

const FONTS = {
  regular: openFont('site-latin.woff2'),
  bold: openFont('site-latin-bold.woff2'),
}

function round(number) {
  return Math.round(number * 1000) / 1000
}

// GitHub shows a picture without the fonts of the page, so every letter is
// drawn as a shape. Each shape is written once and placed wherever it is used.
export function createLettering() {
  const shapes = new Map()

  function write(text, { x, y, size, weight = 'regular', fill, align }) {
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

      penX += run.positions[position].xAdvance * scale
    }

    return `<g ${fill}>${letters.join('')}</g>`
  }

  function measure(text, { size, weight = 'regular' }) {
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
