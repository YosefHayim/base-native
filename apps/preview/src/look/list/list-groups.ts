import type { SignName } from './signs'

export interface ListedPiece {
  name: SignName
  label: string
}

interface ListGroup {
  title: string
  pieces: ListedPiece[]
}

export const listGroups: ListGroup[] = [
  {
    title: 'Screens',
    pieces: [{ name: 'sign-in-screen', label: 'Sign-in screen' }],
  },
  { title: 'Actions', pieces: [{ name: 'button', label: 'Button' }] },
  {
    title: 'Forms',
    pieces: [
      { name: 'switch', label: 'Switch' },
      { name: 'slider', label: 'Slider' },
      { name: 'calendar', label: 'Calendar' },
      { name: 'date-picker', label: 'Date picker' },
    ],
  },
  {
    title: 'Physical controls',
    pieces: [
      { name: 'dial', label: 'Dial' },
      { name: 'tape-measure', label: 'Tape measure' },
      { name: 'day-ring', label: 'Day ring' },
      { name: 'tear-ticket', label: 'Tear ticket' },
      { name: 'scratch-card', label: 'Scratch card' },
      { name: 'seat-map', label: 'Seat map' },
    ],
  },
  {
    title: 'Layers',
    pieces: [
      { name: 'dialog', label: 'Dialog' },
      { name: 'sheet', label: 'Sheet' },
      { name: 'tooltip', label: 'Tooltip' },
      { name: 'toast', label: 'Toast' },
    ],
  },
  {
    title: 'Content',
    pieces: [
      { name: 'tabs', label: 'Tabs' },
      { name: 'table', label: 'Table' },
      { name: 'chart', label: 'Chart' },
      { name: 'avatar', label: 'Avatar' },
      { name: 'message', label: 'Message' },
      { name: 'skeleton', label: 'Skeleton' },
      { name: 'voice-orb', label: 'Voice orb' },
      { name: 'confetti', label: 'Confetti' },
    ],
  },
]

const addressStart = '/components/'

export function writePieceAddress(name: SignName): `/components/${SignName}` {
  return `${addressStart}${name}`
}

export const listedPieces = listGroups.flatMap(function readPieces(group) {
  return group.pieces
})

const listedNames = listedPieces.map(function readName({ name }) {
  return name
})

const neighborsOfNames = new Map(
  listedNames.map(function findNeighbors(name, place) {
    const neighbors = [listedNames[place + 1], listedNames[place - 1]]

    return [name, neighbors.filter(isListed)] as const
  }),
)

const noNeighbors: readonly SignName[] = []

function isListed(name: SignName | undefined): name is SignName {
  return name != null
}

// The names below and above, where the mouse most likely goes next.
export function readNeighbors(name: SignName | undefined): readonly SignName[] {
  if (name == null) {
    return noNeighbors
  }

  return neighborsOfNames.get(name) ?? noNeighbors
}
