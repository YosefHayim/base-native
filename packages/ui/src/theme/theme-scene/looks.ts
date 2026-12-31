import type { Design } from '../../design/design/design'
import { drawBox, drawPolygon, type Point } from '../spread-outlines'
import type { PageLook } from '../theme-spread-looks'
import {
  drawArtOutline,
  drawPageOutline,
  type PageBoard,
  type PagePiece,
  type PlacedScenePicture,
  type SceneArt,
  type SceneColor,
  type SceneGradient,
  type ScenePicture,
  type SceneShape,
} from './theme-scene'

export type SceneColors = Record<'ink' | 'page' | 'rim' | 'fill', string>

export interface ThemeColors {
  light: SceneColors
  dark: SceneColors
}

interface SceneDrawing {
  // Two drawings on one website must not share the names of their clips.
  name: string
  picture: PlacedScenePicture
  width: number
  height: number
  colors: ThemeColors
  // While only looking out, the page of the new theme isn't there yet. Its plain
  // color stands in for it.
  hasBothPages: boolean
  isGettingDark: boolean
}

export function pickSceneColors(design: Design): SceneColors {
  return {
    ink: design.foreground,
    page: design.background,
    rim: design.switchTrack,
    fill: design.secondary,
  }
}

export function pickBackdrop(
  { backdrop }: ScenePicture,
  designs: Record<'light' | 'dark', Design>,
): string | undefined {
  if (backdrop == null) {
    return
  }

  return pickColor(backdrop.color, pickSceneColors(designs[backdrop.theme]))
}

// How a browser shows one piece of a page: cut first, then moved.
export function describePiece(
  piece: PagePiece,
  {
    width,
    addressBar,
    place,
  }: { width: number; addressBar: number; place: number },
): PageLook {
  const look: PageLook = { ...SOLID, ...PLAIN, zIndex: place }

  if (piece.shade != null) {
    look['filter'] = `brightness(${1 - piece.shade})`
  }

  if (piece.cut != null) {
    const outline = piece.cut.outline.map(function lower({ x, y }) {
      return { x, y: pickTopOrLower(y, addressBar) }
    })

    look['clipPath'] = `path("${drawPolygon(outline)}")`
  }

  if (piece.board != null) {
    Object.assign(look, describeBoard(piece.board, width, addressBar))
  }

  return look
}

export const HIDDEN_PAGE: PageLook = { opacity: 0, zIndex: 0 }

// The picture of a page starts behind the address bar of a phone.
function pickTopOrLower(y: number, addressBar: number): number {
  if (y <= 0) {
    return 0
  }

  return y + addressBar
}

function describeBoard(
  board: PageBoard,
  width: number,
  addressBar: number,
): PageLook {
  const { pin, x, y, angle, lean, turn = 0, depth = 0, faceDepth = 0 } = board
  const { viewingDistance = width * 3, corner = 0, edge } = board
  let boxShadow = 'none'

  if (edge != null) {
    const edgePlace = turnPoint(edge, -angle)

    boxShadow = `${edgePlace.x}px ${edgePlace.y}px 0px ${edge.color}`
  }

  const steps = [
    `perspective(${viewingDistance}px)`,
    `translate3d(${x}px, ${y}px, ${-depth}px)`,
    `rotateX(${lean}deg)`,
    `rotateY(${turn}deg)`,
    `rotate(${angle}deg)`,
    `translateZ(${faceDepth}px)`,
  ]

  return {
    transformOrigin: `${pin.x}px ${pin.y + addressBar}px`,
    transform: steps.join(' '),
    overflow: 'clip',
    borderRadius: `${corner}px`,
    boxShadow,
  }
}

export function turnPoint({ x, y }: Point, degrees: number): Point {
  const angle = (degrees * Math.PI) / 180

  return {
    x: x * Math.cos(angle) - y * Math.sin(angle),
    y: x * Math.sin(angle) + y * Math.cos(angle),
  }
}

// All drawings of one moment as the inside of an svg.
export function writeSceneMarkup(drawing: SceneDrawing): string {
  const { picture, hasBothPages } = drawing
  const art = picture.art.map(function writeOne(oneArt, place) {
    return writeArt(oneArt, drawing, `${drawing.name}-${place}`)
  })

  if (hasBothPages) {
    return art.join('')
  }

  return [writeUnseenPage(drawing), ...art].join('')
}

function writeUnseenPage(drawing: SceneDrawing): string {
  const { picture, isGettingDark, colors, width, height } = drawing
  let color = colors.light.page

  if (isGettingDark) {
    color = colors.dark.page
  }

  const upperPiece = picture.pieces.at(-1)

  if (picture.pieces.length == 2 && upperPiece?.cut != null) {
    const outline = drawPageOutline('on-new-page', picture, { width, height })

    return `<path d="${outline}" fill="${color}" fill-rule="evenodd"/>`
  }

  // When the old page moves too, nothing can stand in for what is behind it.
  const isOldPageStill = picture.pieces.every(function isStill({
    page,
    board,
  }) {
    return page == 'new' || board == null
  })

  if (isOldPageStill && upperPiece?.page == 'new' && upperPiece.board != null) {
    const { pin, x, y, angle, edge } = upperPiece.board
    const page = drawBox({ left: 0, top: 0, width, height })
    const turn = `rotate(${angle} ${pin.x} ${pin.y})`
    const board = `<path d="${page}" fill="${color}" transform="translate(${x} ${y}) ${turn}"/>`

    if (edge == null) {
      return board
    }

    return `<path d="${page}" fill="${edge.color}" transform="translate(${x + edge.x} ${y + edge.y}) ${turn}"/>${board}`
  }

  return ''
}

function writeArt(art: SceneArt, drawing: SceneDrawing, name: string): string {
  const { picture, colors, width, height } = drawing
  const outline = drawArtOutline(art, picture, { width, height })
  const themeColors = colors[art.theme]

  const shapes = art.shapes.map(function writeOne(shape, place) {
    return writeShape(shape, themeColors, `${name}-${place}`)
  })

  const turned = `<g${writeAttribute('transform', picture.artTransform)}>${shapes.join('')}</g>`

  if (outline == null) {
    return turned
  }

  return `<clipPath id="${name}"><path d="${outline}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${name})">${turned}</g>`
}

function writeShape(
  shape: SceneShape,
  colors: SceneColors,
  name: string,
): string {
  const { path, fill = 'none', stroke = 'none', clip } = shape
  let definitions = ''
  let shownFill = 'none'

  if (typeof fill == 'string') {
    shownFill = pickColor(fill, colors)
  } else {
    definitions = writeGradient(fill, colors, `${name}-fill`)
    shownFill = `url(#${name}-fill)`
  }

  const attributes = [
    writeAttribute('d', path),
    writeAttribute('fill', shownFill),
    writeAttribute('stroke', pickColor(stroke, colors)),
    writeAttribute('stroke-width', shape.strokeWidth),
    writeAttribute('opacity', shape.opacity),
    writeAttribute('transform', shape.transform),
  ]

  const drawn = `${definitions}<path${attributes.join('')} stroke-linecap="round" stroke-linejoin="round"/>`

  if (clip == null) {
    return drawn
  }

  return `<clipPath id="${name}"><path d="${drawBox(clip)}"/></clipPath><g clip-path="url(#${name})">${drawn}</g>`
}

function writeGradient(
  { from, to, stops }: SceneGradient,
  colors: SceneColors,
  name: string,
) {
  const colorStops = stops.map(function writeStop({ offset, color }) {
    return `<stop offset="${offset}" stop-color="${pickColor(color, colors)}"/>`
  })

  return `<linearGradient id="${name}" gradientUnits="userSpaceOnUse" x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}">${colorStops.join('')}</linearGradient>`
}

function writeAttribute(
  name: string,
  setting: string | number | null | undefined,
): string {
  if (setting == null) {
    return ''
  }

  return ` ${name}="${setting}"`
}

export function pickColor(color: SceneColor, colors: SceneColors): string {
  switch (color) {
    case 'ink':
    case 'page':
    case 'rim':
    case 'fill':
      return colors[color]

    default:
      return color
  }
}

const SOLID: PageLook = { opacity: 1, mixBlendMode: 'normal' }

// Takes away what the last moment drew.
const PLAIN: PageLook = {
  backfaceVisibility: 'hidden',
  overflow: 'visible',
  filter: 'none',
  clipPath: 'none',
  transform: 'none',
  transformOrigin: '50% 50%',
  borderRadius: '0px',
  boxShadow: 'none',
}
