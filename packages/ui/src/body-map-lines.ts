export type Point = readonly [across: number, down: number]

export type Line = readonly Point[]

interface Reach {
  from: Point
  to: Point
  length: number
}

export function mirrorLine(line: Line): Line {
  return line.map(function mirrorPoint([across, down]): Point {
    return [-across, down]
  })
}

export function turnLine(line: Line): Line {
  return [...line].reverse()
}

// A line that starts on the middle of the body goes on into its own mirror.
export function spreadLine(rightHalf: Line): Line {
  const leftHalf = turnLine(mirrorLine(rightHalf.slice(1)))

  return [...leftHalf, ...rightHalf]
}

export function drawOpen(line: Line): string {
  return `M${drawCurve(line)}`
}

// Every line is a soft curve. Straight pieces join the end of one to the next.
export function drawClosed(lines: readonly Line[]): string {
  const curves = lines.map(drawCurve)

  return `M${curves.join('L')}Z`
}

// A curve leaves and reaches each point in the direction of its two neighbors.
function drawCurve(line: Line): string {
  const steps = line.map(function drawStep(end, index) {
    const start = line[index - 1]

    if (start == null) {
      return writePoint(end)
    }

    const beforeStart = line[index - 2] ?? start
    const afterEnd = line[index + 1] ?? end
    const length = Math.hypot(end[0] - start[0], end[1] - start[1]) / 3
    const leaving = reachAlong({ from: beforeStart, to: end, length })
    const arriving = reachAlong({ from: start, to: afterEnd, length })

    const firstHandle = writePoint([
      start[0] + leaving[0],
      start[1] + leaving[1],
    ])
    const secondHandle = writePoint([
      end[0] - arriving[0],
      end[1] - arriving[1],
    ])

    return `C${firstHandle} ${secondHandle} ${writePoint(end)}`
  })

  return steps.join('')
}

function reachAlong({ from, to, length }: Reach): Point {
  const across = to[0] - from[0]
  const down = to[1] - from[1]
  const distance = Math.hypot(across, down)

  return [(across / distance) * length, (down / distance) * length]
}

function writePoint([across, down]: Point): string {
  return `${across.toFixed(2)},${down.toFixed(2)}`
}
