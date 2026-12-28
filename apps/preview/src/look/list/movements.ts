// The few movements that all signs share. Each sign names one and says how far
// it goes. The keyframes are in list-rules.ts.
export type MovementKind =
  'go-and-return' | 'arrive' | 'grow' | 'draw' | 'wave' | 'shimmer'

export interface Movement {
  kind: MovementKind
  // Where each part of the drawing turns or grows, such as '12px 12px'.
  center: string
  // Custom properties that the keyframes read.
  distance: Record<string, string>
}

interface Place {
  x?: number
  y?: number
}

const MIDDLE = { x: 12, y: 12 }

// Goes there and comes back, like the knob of a switch.
export function slide({ x = 0, y = 0 }: Place): Movement {
  return {
    kind: 'go-and-return',
    center: writeCenter(MIDDLE),
    distance: { '--sign-x': `${x}px`, '--sign-y': `${y}px` },
  }
}

export function turn(degrees: number, center: Place = MIDDLE): Movement {
  return {
    kind: 'go-and-return',
    center: writeCenter(center),
    distance: { '--sign-turn': `${degrees}deg` },
  }
}

// Moves away and leans, like the stub of a ticket.
export function tearOff(degrees: number, { x = 0, y = 0 }: Place): Movement {
  return {
    kind: 'go-and-return',
    center: writeCenter({ x: 15.5, y: 18 }),
    distance: {
      '--sign-x': `${x}px`,
      '--sign-y': `${y}px`,
      '--sign-turn': `${degrees}deg`,
    },
  }
}

// Comes from there to its place, like a sheet from the bottom.
export function arriveFrom({ x = 0, y = 0 }: Place): Movement {
  return {
    kind: 'arrive',
    center: writeCenter(MIDDLE),
    distance: { '--sign-x': `${x}px`, '--sign-y': `${y}px` },
  }
}

export function growFrom(center: Place, smallest = 0.72): Movement {
  return {
    kind: 'grow',
    center: writeCenter(center),
    distance: { '--sign-scale': `${smallest}` },
  }
}

// The pen draws the lines again, one after the other.
export const draw: Movement = {
  kind: 'draw',
  center: writeCenter(MIDDLE),
  distance: {},
}

// Every line grows and shrinks, one after the other, like a voice.
export const wave: Movement = {
  kind: 'wave',
  center: writeCenter(MIDDLE),
  distance: {},
}

// Every line gets pale for a moment, one after the other.
export const shimmer: Movement = {
  kind: 'shimmer',
  center: writeCenter(MIDDLE),
  distance: {},
}

function writeCenter({ x = 0, y = 0 }: Place): string {
  return `${x}px ${y}px`
}
