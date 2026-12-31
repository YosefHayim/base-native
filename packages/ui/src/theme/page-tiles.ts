import {
  type PageBrush,
  type PageCanvas,
  type PagePart,
  paintPage,
} from './page-painting/page-painting'
import type {
  CardLook,
  LoosePart,
  PagePainter,
  PageTile,
  PageToRead,
  ScenePicture,
} from './theme-scene/theme-scene'
import { listTileCorners } from './tile-moves'

interface ReadablePage extends PageToRead {
  parts: readonly PagePart[]
}

// What a tile is cut out of.
interface TilePage {
  painting: PageCanvas
  background: string
  sharpness: number
  looseParts: LoosePart[]
}

interface TilesOfBothPages {
  old: TilePage | null
  new: TilePage | null
}

// For a scene that turns, folds or throws whole pieces of a page.
export const tilePainter: PagePainter = {
  isSharp: true,
  drawPicture: drawPageTiles,

  readPage(page: ReadablePage): TilePage | null {
    const { sharpness, background } = page
    const painting = paintPage({ ...page, scale: sharpness })

    if (painting == null) {
      return null
    }

    return { painting, background, sharpness, looseParts: [] }
  },
}

// For a scene that takes a page apart, letter by letter. A letter is painted
// without the card it lies on, because the two go different ways.
export const loosePartPainter: PagePainter = {
  isSharp: true,
  drawPicture: drawPageTiles,

  readPage(page: ReadablePage): TilePage | null {
    const { sharpness, background } = page
    const looseParts: LoosePart[] = []
    const painting = paintPage({ ...page, scale: sharpness, looseParts })

    if (painting == null) {
      return null
    }

    return { painting, background, sharpness, looseParts }
  },

  listLooseParts({ looseParts }: TilePage) {
    return looseParts
  },
}

function drawPageTiles(
  canvas: PageCanvas,
  { tiles = [] }: ScenePicture,
  pages: TilesOfBothPages,
) {
  const brush = canvas.getContext('2d')

  if (brush == null) {
    return
  }

  brush.setTransform(1, 0, 0, 1, 0, 0)
  brush.clearRect(0, 0, canvas.width, canvas.height)

  for (const tile of tiles) {
    const page = pages[tile.page]

    if (page != null) {
      brush.globalAlpha = 1
      drawTile(tile, page, brush)
    }
  }
}

function drawTile(tile: PageTile, page: TilePage, brush: PageBrush) {
  const { move, look, shade } = tile
  const { sharpness } = page

  brush.setTransform(
    move.acrossX * sharpness,
    move.acrossY * sharpness,
    move.downX * sharpness,
    move.downY * sharpness,
    move.startX * sharpness,
    move.startY * sharpness,
  )

  if (look == 'print') {
    drawPrint(tile, page, brush)
  } else if (look == 'paper') {
    brush.fillStyle = page.background
    fillTile(tile, brush)
  } else {
    drawCard(tile, look, brush)
  }

  if (shade > 0) {
    brush.fillStyle = `rgba(0, 0, 0, ${shade})`
    fillTile(tile, brush)
  }

  if (shade < 0) {
    brush.fillStyle = `rgba(255, 255, 255, ${-shade})`
    fillTile(tile, brush)
  }
}

function drawPrint(tile: PageTile, page: TilePage, brush: PageBrush) {
  const { left, top, width, height } = tile.box
  const { painting, sharpness } = page

  const paintedBox = [left, top, width, height].map(function sharpen(length) {
    return length * sharpness
  })

  if (tile.outline == null) {
    brush.drawImage(painting, ...paintedBox, left, top, width, height)

    return
  }

  brush.save()
  drawOutline(tile, brush)
  brush.clip()
  brush.drawImage(painting, ...paintedBox, left, top, width, height)
  brush.restore()
}

function fillTile(tile: PageTile, brush: PageBrush) {
  const { left, top, width, height } = tile.box

  if (tile.outline == null) {
    brush.fillRect(left, top, width, height)

    return
  }

  drawOutline(tile, brush)
  brush.fill()
}

function drawOutline(tile: PageTile, brush: PageBrush) {
  brush.beginPath()

  for (const { x, y } of listTileCorners(tile)) {
    brush.lineTo(x, y)
  }

  brush.closePath()
}

function drawCard({ box }: PageTile, card: CardLook, brush: PageBrush) {
  const { left, top, width, height } = box

  brush.globalAlpha *= card.opacity
  brush.beginPath()
  brush.roundRect(left, top, width, height, card.corner)
  brush.fillStyle = card.fill
  brush.fill()

  if (card.borderWidth > 0) {
    brush.strokeStyle = card.border
    brush.lineWidth = card.borderWidth
    brush.stroke()
  }
}
