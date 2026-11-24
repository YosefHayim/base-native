export type PopoverSide = 'top' | 'right' | 'bottom' | 'left'

export type PopoverAlign = 'center' | 'start' | 'end'

export interface PopoverAnchorRect {
  x: number
  y: number
  width: number
  height: number
}

export interface PopoverOrigin {
  top: number
  left: number
}

interface PopoverCrossAxis {
  align: PopoverAlign
  anchorSize: number
  anchorStart: number
  cardSize: number
}

function pickCrossStart(crossAxis: PopoverCrossAxis): number {
  switch (crossAxis.align) {
    case 'start':
      return crossAxis.anchorStart

    case 'center': {
      const centerDivisor = 2
      const span = crossAxis.anchorSize - crossAxis.cardSize
      const halfSpan = span / centerDivisor

      const centeredStart = crossAxis.anchorStart + halfSpan

      return centeredStart
    }

    case 'end': {
      const endStart =
        crossAxis.anchorStart + crossAxis.anchorSize - crossAxis.cardSize

      return endStart
    }
  }
}

export function pickPopoverOrigin(
  anchor: PopoverAnchorRect,
  side: PopoverSide,
  align: PopoverAlign,
  sideOffset: number,
  cardWidth: number,
  cardHeight: number,
): PopoverOrigin {
  switch (side) {
    case 'bottom': {
      const left = pickCrossStart({
        align,
        anchorSize: anchor.width,
        anchorStart: anchor.x,
        cardSize: cardWidth,
      })

      const top = anchor.y + anchor.height + sideOffset

      return { left, top }
    }

    case 'top': {
      const left = pickCrossStart({
        align,
        anchorSize: anchor.width,
        anchorStart: anchor.x,
        cardSize: cardWidth,
      })

      const top = anchor.y - cardHeight - sideOffset

      return { left, top }
    }

    case 'left': {
      const left = anchor.x - cardWidth - sideOffset

      const top = pickCrossStart({
        align,
        anchorSize: anchor.height,
        anchorStart: anchor.y,
        cardSize: cardHeight,
      })

      return { left, top }
    }

    case 'right': {
      const left = anchor.x + anchor.width + sideOffset

      const top = pickCrossStart({
        align,
        anchorSize: anchor.height,
        anchorStart: anchor.y,
        cardSize: cardHeight,
      })

      return { left, top }
    }
  }
}
