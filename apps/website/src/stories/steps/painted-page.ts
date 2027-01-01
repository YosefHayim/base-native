import {
  type PageCanvas,
  type PagePart,
  paintPage,
} from '../../../../../packages/ui/src/theme/page-painting/page-painting'

export const PAGE_WIDTH = 200
export const PAGE_HEIGHT = 100

const PAGE_LOOK = `position: fixed; left: 0; top: 0; width: ${PAGE_WIDTH}px; height: ${PAGE_HEIGHT}px; font: 16px monospace; color: black;`

export interface PaintedPage {
  readColor: (left: number, top: number) => string
  // Every pixel after the other, to compare two pages.
  allColors: string
}

// Lays a small page over the story, paints it and takes it away again.
export async function paintSmallPage(
  html: string,
  prepare: (page: HTMLElement) => void = doNothing,
): Promise<PaintedPage> {
  const page = document.createElement('div')

  page.style.cssText = PAGE_LOOK
  page.innerHTML = html
  document.body.append(page)
  await waitForPictures(page)
  prepare(page)

  const painting = paintPage({
    // The painter knows only what it needs of an element.
    parts: [page as unknown as PagePart],
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    scale: 1,
    background: 'white',
  })

  page.remove()

  return readPainting(painting)
}

function readPainting(painting: PageCanvas | null): PaintedPage {
  const canvas = painting as unknown as HTMLCanvasElement
  const brush = canvas.getContext('2d')

  if (brush == null) {
    throw new Error('This browser has no canvas')
  }

  const { data: colors } = brush.getImageData(0, 0, PAGE_WIDTH, PAGE_HEIGHT)

  return {
    allColors: colors.join(),

    readColor(left, top) {
      const start = (top * PAGE_WIDTH + left) * 4

      return colors.slice(start, start + 3).join()
    },
  }
}

async function waitForPictures(page: HTMLElement) {
  for (const picture of page.querySelectorAll('img')) {
    await picture.decode()
  }
}

function doNothing() {}
