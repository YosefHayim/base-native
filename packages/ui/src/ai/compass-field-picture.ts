import { NEEDLE_SPACING, type NeedleField } from './compass-field-needles'

interface NeedlePicture {
  // The half of every needle that points, the half behind it, and the lit part.
  pointing: string
  trailing: string
  lit: string
  // Makes small needles firm enough to read.
  outline: number
  softness: number
}

interface SheetPoint {
  x: number
  y: number
}

interface Triangle {
  tip: SheetPoint
  left: SheetPoint
  right: SheetPoint
}

export const SHEET_SIDE = 2600

const MIDDLE = SHEET_SIDE / 2
const FIELD_RADIUS = 1235
const LONGEST_NEEDLE = FIELD_RADIUS * NEEDLE_SPACING * 0.64
const THINNEST_NEEDLE = 13
const WIDEST_NEEDLE = 58
const LEAST_GLOW = 0.1
const FULL_GLOW = 0.86

// Each needle is a long diamond, wide at the pivot and sharp at both ends.
export function drawNeedles(field: NeedleField, side: number): NeedlePicture {
  const pointing = createShapes()
  const trailing = createShapes()
  const lit = createShapes()

  for (const needle of field.needles) {
    const strength = Math.min(1, needle.strength)
    const reach = LONGEST_NEEDLE * (0.74 + strength * 0.26)
    const width = THINNEST_NEEDLE + (WIDEST_NEEDLE - THINNEST_NEEDLE) * strength
    const forwardX = Math.cos(needle.turn) * reach
    const forwardY = Math.sin(needle.turn) * reach
    const sideX = (-forwardY / reach) * (width / 2)
    const sideY = (forwardX / reach) * (width / 2)
    const x = MIDDLE + needle.right * FIELD_RADIUS
    const y = MIDDLE + needle.down * FIELD_RADIUS

    const tip = { x: x + forwardX, y: y + forwardY }
    const tail = { x: x - forwardX, y: y - forwardY }
    const left = { x: x + sideX, y: y + sideY }
    const right = { x: x - sideX, y: y - sideY }

    addTriangle(trailing, { tip: tail, left, right })

    // A needle that is lit to the pivot has no other pointing half.
    if (needle.glow > FULL_GLOW) {
      addTriangle(lit, { tip, left, right })
    } else {
      addTriangle(pointing, { tip, left, right })
    }

    if (needle.glow > LEAST_GLOW && needle.glow <= FULL_GLOW) {
      addTriangle(lit, {
        tip,
        left: moveTowards(tip, left, needle.glow),
        right: moveTowards(tip, right, needle.glow),
      })
    }
  }

  return {
    pointing: pointing.text,
    trailing: trailing.text,
    lit: lit.text,
    outline: 6 * Math.max(0, 160 / side - 1),
    softness: field.softness,
  }
}

function moveTowards(
  start: SheetPoint,
  end: SheetPoint,
  share: number,
): SheetPoint {
  return {
    x: start.x + (end.x - start.x) * share,
    y: start.y + (end.y - start.y) * share,
  }
}

interface Shapes {
  text: string
  // Where the pen stands after the last triangle.
  penX: number
  penY: number
}

function createShapes(): Shapes {
  return { text: '', penX: 0, penY: 0 }
}

// Everything is a step from the place before, in whole units, which halves the
// text. Closing a triangle brings the pen back to its tip.
function addTriangle(shapes: Shapes, { tip, left, right }: Triangle) {
  const tipX = Math.round(tip.x)
  const tipY = Math.round(tip.y)
  const leftX = Math.round(left.x)
  const leftY = Math.round(left.y)
  const toTip = writeStep(tipX - shapes.penX, tipY - shapes.penY)
  const toLeft = writeStep(leftX - tipX, leftY - tipY)
  const toRight = writeStep(
    Math.round(right.x) - leftX,
    Math.round(right.y) - leftY,
  )

  shapes.text += `m${toTip}l${toLeft} ${toRight}z`
  shapes.penX = tipX
  shapes.penY = tipY
}

// A minus also parts two numbers, so no space is needed before it.
function writeStep(x: number, y: number): string {
  if (y < 0) {
    return `${x}${y}`
  }

  return `${x} ${y}`
}
