import { type GlideChange, mixNumbers } from '../../hooks/use-glide'

export interface StackedMeterPart {
  id: string
  label: string
  amount: number
  // Without a color of its own a part gets a shade of the accent.
  color?: string
}

export interface MeterRoom {
  used: number
  free: number
  // How much more is used than there is.
  over: number
  // What the whole bar stands for.
  barTotal: number
}

export interface DrawnPart {
  id: string
  amount: number
  shade: number
  // 1 is a part in full height, 0 is one that steps back.
  presence: number
  color: string | undefined
}

export interface MeterDrawing {
  parts: readonly DrawnPart[]
  barTotal: number
}

interface DrawingQuestion {
  parts: readonly StackedMeterPart[]
  barTotal: number
  chosenId: string | null
}

const DARKEST_SHADE = 1
const LIGHTEST_SHADE = 0.28
const LARGEST_SHADE_STEP = 0.6

export function readMeterRoom(
  parts: readonly StackedMeterPart[],
  total: number,
): MeterRoom {
  let used = 0

  for (const part of parts) {
    used += keepPositive(part.amount)
  }

  return {
    used,
    free: Math.max(total - used, 0),
    over: Math.max(used - total, 0),
    barTotal: Math.max(total, used),
  }
}

// A broken amount takes no room.
export function keepPositive(amount: number): number {
  if (Number.isFinite(amount) == false) {
    return 0
  }

  return Math.max(amount, 0)
}

export function readShareOfTotal(amount: number, total: number): number {
  if (total <= 0) {
    return 0
  }

  return keepPositive(amount) / total
}

// From dark to light. Every step takes the same share away, because the eye
// hardly tells black from almost black.
export function readShade(place: number, partCount: number): number {
  if (partCount < 2) {
    return DARKEST_SHADE
  }

  const evenStep = LIGHTEST_SHADE ** (1 / (partCount - 1))

  return DARKEST_SHADE * Math.max(evenStep, LARGEST_SHADE_STEP) ** place
}

// A color of its own is shown as it is.
export function readPartShade(
  part: StackedMeterPart,
  { place, partCount }: { place: number; partCount: number },
): number {
  if (part.color != null) {
    return DARKEST_SHADE
  }

  return readShade(place, partCount)
}

export function describeMeter({
  parts,
  barTotal,
  chosenId,
}: DrawingQuestion): MeterDrawing {
  const drawnParts = parts.map(function describePart(part, place) {
    const isFullHeight = chosenId == null || chosenId == part.id

    return {
      id: part.id,
      amount: keepPositive(part.amount),
      shade: readPartShade(part, { place, partCount: parts.length }),
      presence: Number(isFullHeight),
      color: part.color,
    }
  })

  return { parts: drawnParts, barTotal }
}

// A part follows its id and not its place. One that left shrinks where it was,
// and a new one grows from nothing.
export function mixMeters({
  from,
  to,
  share,
}: GlideChange<MeterDrawing>): MeterDrawing {
  const mixedParts = to.parts.map(function mixPart(part) {
    const oldPart = findDrawnPart(from.parts, part.id) ?? { ...part, amount: 0 }

    return {
      ...part,
      amount: mixNumbers({ from: oldPart.amount, to: part.amount, share }),
      shade: mixNumbers({ from: oldPart.shade, to: part.shade, share }),
      presence: mixNumbers({
        from: oldPart.presence,
        to: part.presence,
        share,
      }),
    }
  })

  for (const [place, part] of from.parts.entries()) {
    const hasLeft = findDrawnPart(to.parts, part.id) == null

    if (hasLeft) {
      const amount = mixNumbers({ from: part.amount, to: 0, share })

      mixedParts.splice(place, 0, { ...part, amount })
    }
  }

  return {
    parts: mixedParts,
    barTotal: mixNumbers({ from: from.barTotal, to: to.barTotal, share }),
  }
}

function findDrawnPart(parts: readonly DrawnPart[], id: string) {
  return parts.find(function hasId(part) {
    return part.id == id
  })
}
