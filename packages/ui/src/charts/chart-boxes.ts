export interface DrawnBox {
  x: number
  y: number
  width: number
  height: number
}

const BAR_OUTLINE = 2

export function writeBox({ x, y, width, height }: DrawnBox): string {
  if (width <= 0 || height <= 0) {
    return ''
  }

  return `M ${x} ${y} h ${width} v ${height} h ${-width} Z`
}

// The hole of an outlined box. A box too small for a hole stays solid.
export function writeHole(box: DrawnBox, outline: number): string {
  return writeBox({
    x: box.x + outline,
    y: box.y + outline,
    width: box.width - outline * 2,
    height: box.height - outline * 2,
  })
}

// A thin bar has a thinner outline, so its hole can still be seen.
export function pickOutline({ width, height }: DrawnBox): number {
  return Math.min(BAR_OUTLINE, width / 4, height / 4)
}
