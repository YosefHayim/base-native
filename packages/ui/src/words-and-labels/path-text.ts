interface SheetPoint {
  x: number
  y: number
}

// Writes a line for the `d` of a Path with as few letters as possible. A phone
// reads the whole text again on every frame, so each letter costs time.
// Every point is written as the step from the one before, in whole units, so
// draw on a large sheet: 10 units for each point of the screen.
export function writeLine(points: readonly SheetPoint[]): string {
  let text = ''
  let lastX = 0
  let lastY = 0

  for (const [index, point] of points.entries()) {
    const x = Math.round(point.x)
    const y = Math.round(point.y)

    if (index == 0) {
      text = `M${x} ${y}l`
    } else if (x != lastX || y != lastY) {
      text += `${x - lastX} ${y - lastY} `
    }

    lastX = x
    lastY = y
  }

  // A line without a step is no line.
  if (text.endsWith('l')) {
    return ''
  }

  return text
}
