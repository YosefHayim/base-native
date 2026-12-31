import {
  type PageCanvas,
  type PagePart,
  paintPage,
} from './page-painting/page-painting'
import type { PageToRead, ScenePicture } from './theme-scene/theme-scene'

export interface ReadablePage extends PageToRead {
  parts: readonly PagePart[]
}

// One small canvas for each size of pixels. Every pixel in it has the middle
// color of the place it stands for.
type PagePixels = ReadonlyMap<number, PageCanvas>

declare const document: { createElement: (name: 'canvas') => PageCanvas }

// The page is painted finer than its smallest pixels and then halved again and
// again, because a browser finds the exact middle color only for a half. So the
// sizes go from the smallest to the largest, each twice as large as the last.
export function readPagePixels(
  { width, height, ...page }: ReadablePage,
  pixelSizes: readonly number[],
): PagePixels | null {
  const smallestSize = Math.min(...pixelSizes)
  const largestSize = Math.max(...pixelSizes)

  const painting = paintPage({
    ...page,
    width: Math.ceil(width / largestSize) * largestSize,
    height: Math.ceil(height / largestSize) * largestSize,
    scale: PAINTED_PER_PIXEL / smallestSize,
  })

  if (painting == null) {
    return null
  }

  const halfPainting = halve(painting)
  let picture = halve(halfPainting)

  const pagePixels = new Map<number, PageCanvas>()

  for (const pixelSize of pixelSizes) {
    pagePixels.set(pixelSize, picture)
    picture = halve(picture)
  }

  return pagePixels
}

function halve(picture: PageCanvas): PageCanvas {
  const half = document.createElement('canvas')

  half.width = Math.max(Math.round(picture.width / 2), 1)
  half.height = Math.max(Math.round(picture.height / 2), 1)
  half.getContext('2d')?.drawImage(picture, 0, 0, half.width, half.height)

  return half
}

interface PixelsOfBothPages {
  old: PagePixels | null
  new: PagePixels | null
}

export function drawPageSquares(
  canvas: PageCanvas,
  { squares = [] }: Pick<ScenePicture, 'squares'>,
  pages: PixelsOfBothPages,
) {
  const brush = canvas.getContext('2d')

  if (brush == null) {
    return
  }

  brush.clearRect(0, 0, canvas.width, canvas.height)
  brush.imageSmoothingEnabled = false

  for (const { page, pixelSize, left, top, size, ...look } of squares) {
    const pixels = pages[page]?.get(pixelSize)
    const gap = Math.round((size * (1 - look.grown)) / 2)
    const shownSize = size - gap * 2

    if (look.lift > 0 && shownSize > 0) {
      brush.fillStyle = SHADOW_COLOR
      brush.fillRect(left + gap, top + gap + look.lift, shownSize, shownSize)
    }

    if (pixels != null && shownSize > 0) {
      brush.drawImage(
        pixels,
        left / pixelSize,
        top / pixelSize,
        size / pixelSize,
        size / pixelSize,
        left + gap,
        top + gap - look.lift,
        shownSize,
        shownSize,
      )
    }
  }
}

// Two halvings make one of them.
const PAINTED_PER_PIXEL = 4
const SHADOW_COLOR = 'rgba(0, 0, 0, 0.28)'
