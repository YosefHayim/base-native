const DRAWING_TIME = 720
const LIGHT_ROUND_TIME = 2600
// After one way along all lines, the light rests until the next round.
const MOVING_PART_OF_ROUND = 0.72
const LIGHT_LENGTH = 0.26

const OPENING = {
  duration: 600,
  easing: 'cubic-bezier(.32,.72,0,1)',
} as const
// The component starts a little wider than its sign.
const FIRST_WIDTH = 190

interface Turn {
  line: SVGGeometryElement
  // Between 0 and 1. Long lines take longer.
  start: number
  end: number
}

// The lines appear one after the other, as if one pen drew them.
export function drawLines(lines: readonly Element[]) {
  for (const { line, start, end } of planTurns(lines)) {
    line.animate(
      [
        { strokeDasharray: '1 1', strokeDashoffset: 1, opacity: 0 },
        { opacity: 1, offset: 0.04 },
        { strokeDasharray: '1 1', strokeDashoffset: 0, opacity: 1 },
      ],
      {
        delay: start * DRAWING_TIME,
        duration: (end - start) * DRAWING_TIME,
        fill: 'backwards',
      },
    )
  }
}

// While the wait goes on, a short light follows the same way again and again.
export function sendLight(lines: readonly Element[]) {
  for (const { line, start, end } of planTurns(lines)) {
    const lightStart = start * MOVING_PART_OF_ROUND
    const lightEnd = end * MOVING_PART_OF_ROUND
    const strokeDasharray = `${LIGHT_LENGTH} 2`
    const before = { strokeDasharray, strokeDashoffset: LIGHT_LENGTH }
    const halfway = {
      strokeDasharray,
      strokeDashoffset: (LIGHT_LENGTH - 1) / 2,
    }
    const after = { strokeDasharray, strokeDashoffset: -1 }

    line.animate(
      [
        { ...before, opacity: 0 },
        { ...before, opacity: 0, offset: lightStart },
        { ...halfway, opacity: 1, offset: (lightStart + lightEnd) / 2 },
        { ...after, opacity: 0, offset: lightEnd },
        { ...after, opacity: 0 },
      ],
      {
        delay: DRAWING_TIME,
        duration: LIGHT_ROUND_TIME,
        iterations: Number.POSITIVE_INFINITY,
      },
    )
  }
}

// The component starts as small as its sign. Both grow as one thing, and the
// lines become the edges of the real one.
export function openIntoComponent(look: HTMLElement, isMotionReduced: boolean) {
  const component = look.parentElement?.querySelector('.load-component')
  const piece = component?.querySelector<HTMLElement>('.load-piece')
  const sign = look.querySelector('svg')

  if (component == null || piece == null || sign == null) {
    return
  }

  if (isMotionReduced) {
    component.animate({ opacity: [0, 1] }, 160)
    sign.animate({ opacity: [1, 0] }, { duration: 160, fill: 'forwards' })

    return
  }

  const firstScale = FIRST_WIDTH / piece.offsetWidth

  piece.animate({ scale: [firstScale.toString(), '1'] }, OPENING)
  component.animate({ opacity: [0, 1] }, { duration: 150, easing: 'ease-out' })
  sign.animate(
    { scale: ['1', (1 / firstScale).toString()] },
    { ...OPENING, fill: 'forwards' },
  )
  sign.animate(
    { opacity: [1, 0], strokeWidth: ['1', '0.5'] },
    { duration: 150, fill: 'forwards' },
  )
}

function planTurns(lines: readonly Element[]): Turn[] {
  const drawnLines = lines.filter(isGeometry)
  let wholeLength = 0

  for (const line of drawnLines) {
    wholeLength += line.getTotalLength()
  }

  const turns: Turn[] = []
  let drawnLength = 0

  for (const line of drawnLines) {
    const start = drawnLength / wholeLength

    drawnLength += line.getTotalLength()
    turns.push({ line, start, end: drawnLength / wholeLength })
  }

  return turns
}

function isGeometry(line: Element): line is SVGGeometryElement {
  return line instanceof SVGGeometryElement
}
