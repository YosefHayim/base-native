// Our own cursors, in the spirit of macOS: black, a white edge, a soft shadow.
// The browser draws them itself, so they never lag behind the mouse.
export type CursorName =
  | 'arrow'
  | 'hand'
  | 'text'
  | 'open-hand'
  | 'closed-hand'
  | 'resize-sideways'
  | 'resize-up-and-down'
  | 'not-possible'
  | 'copy'

interface CursorDrawing {
  // Black shapes with a white edge around them.
  body: string
  // Everything that stands in front of the body.
  front?: string
  // Lines instead of filled shapes.
  isLine?: boolean
  // The exact point that presses.
  hotSpot: string
  // What browsers show that can't load the drawing.
  fallback: string
}

const SIDE = 32
const INK = '#0c0c0e'
const PAPER = '#fff'
const PLUS_GREEN = '#0b8f56'

const arrow =
  'M7 4.500V20.900L10.900 17.400L13.600 23.600L16.700 22.300L14.100 16.200H19.200Z'

const pointingHand =
  'M11.300 7.200a1.850 1.850 0 0 1 3.700 0v5.500a1.700 1.700 0 0 1 3.350.300v.600a1.650 1.650 0 0 1 3.250.400v.800a1.600 1.600 0 0 1 3.100.500v4.200c0 4.100-2.600 6.900-6.500 6.900h-1.100c-2.600 0-4.200-1-5.500-3l-3.800-5.600c-.700-1-.400-2.200.400-2.700.900-.600 1.900-.300 2.600.500l.500.700z'

const openHand =
  'M10.200 15.900V9.700a1.600 1.600 0 0 1 3.200 0V8a1.650 1.650 0 0 1 3.300 0v.900a1.600 1.600 0 0 1 3.200 0v2.300a1.500 1.500 0 0 1 3 0v7.700c0 4.300-2.600 7-6.500 7h-.900c-2.800 0-4.400-1.100-5.800-3.300l-3.300-5.100c-.600-1-.400-2 .400-2.500.800-.600 1.900-.300 2.500.500z'

const closedHand =
  'M10.200 14.700a1.600 1.600 0 0 1 3.150-.600a1.650 1.650 0 0 1 3.300-.250a1.650 1.650 0 0 1 3.250.300a1.500 1.500 0 0 1 3 .600v4.200c0 4.300-2.600 7-6.500 7h-.900c-3.900 0-6.700-2.600-6.700-6.200v-1.400c0-1.300.500-2.100 1.400-2.600z'

const doubleArrow = 'M6 16l4.6-4.4v3.2h10.8v-3.2L26 16l-4.6 4.4v-3.2H10.6v3.2z'

export const cursorDrawings: Record<CursorName, CursorDrawing> = {
  arrow: { body: writePath(arrow), hotSpot: '7 4', fallback: 'default' },
  hand: {
    body: writePath(pointingHand),
    front: writeFingers('M15 13.200v3.800M18.350 14v3M21.600 15v2.200'),
    hotSpot: '13 5',
    fallback: 'pointer',
  },
  text: {
    body: writePath(
      'M13 7.500c1.600 0 2.600.4 3 1.400.4-1 1.400-1.400 3-1.400M16 9v14M13 24.500c1.600 0 2.600-.4 3-1.400.4 1 1.400 1.400 3 1.400M14.400 18.500h3.200',
    ),
    isLine: true,
    hotSpot: '16 16',
    fallback: 'text',
  },
  'open-hand': {
    body: writePath(openHand),
    front: writeFingers('M13.400 9.700v5.500M16.700 9v6M19.900 11.200v4.200'),
    hotSpot: '16 16',
    fallback: 'grab',
  },
  'closed-hand': {
    body: writePath(closedHand),
    front: writeFingers(
      'M13.350 14.500v2.300M16.650 14.300v2.500M19.900 14.700v2.200',
    ),
    hotSpot: '16 16',
    fallback: 'grabbing',
  },
  'resize-sideways': {
    body: writePath(doubleArrow),
    hotSpot: '16 16',
    fallback: 'ew-resize',
  },
  'resize-up-and-down': {
    body: `<g transform="rotate(90 16 16)">${writePath(doubleArrow)}</g>`,
    hotSpot: '16 16',
    fallback: 'ns-resize',
  },
  'not-possible': {
    body: writePath(arrow),
    front: writeBadge(INK, 'M20.500 20.500l5 5'),
    hotSpot: '7 4',
    fallback: 'not-allowed',
  },
  copy: {
    body: writePath(arrow),
    front: writeBadge(PLUS_GREEN, 'M23 20.400v5.200M20.400 23h5.200'),
    hotSpot: '7 4',
    fallback: 'copy',
  },
}

function writePath(d: string): string {
  return `<path d="${d}"/>`
}

function writeFingers(d: string): string {
  return `<path d="${d}" stroke="${PAPER}" stroke-width=".9"/>`
}

function writeBadge(color: string, sign: string): string {
  return `<circle cx="23" cy="23" r="5" fill="${color}" stroke="${PAPER}" stroke-width="1.300"/><path d="${sign}" stroke="${PAPER}" stroke-width="1.700"/>`
}

export function writeCursorPicture(name: CursorName, side: number): string {
  const { body, front = '', isLine = false } = cursorDrawings[name]
  let edge = `fill="${PAPER}" stroke="${PAPER}" stroke-width="3.200"`
  let ink = `fill="${INK}" stroke="${INK}" stroke-width=".800"`

  if (isLine) {
    edge = `stroke="${PAPER}" stroke-width="3.2"`
    ink = `stroke="${INK}" stroke-width="1.3"`
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="0 0 ${SIDE} ${SIDE}" fill="none" stroke-linecap="round" stroke-linejoin="round">`,
    '<filter id="s" filterUnits="userSpaceOnUse" x="0" y="0" width="32" height="32"><feDropShadow dx="0" dy="1" stdDeviation="1" flood-opacity=".38"/></filter>',
    `<g filter="url(#s)"><g ${edge}>${body}</g><g ${ink}>${body}</g>${front}</g>`,
    '</svg>',
  ].join('')
}

function writeAddress(name: CursorName, side: number): string {
  const picture = encodeURIComponent(writeCursorPicture(name, side))

  return `url("data:image/svg+xml,${picture}")`
}

// The first line is for browsers without image-set in a cursor. A screen with
// two pixels for one takes the larger drawing, so the edge stays sharp.
function writeCursor(name: CursorName): string {
  const { hotSpot, fallback } = cursorDrawings[name]
  const picture = writeAddress(name, SIDE)
  const sharpPicture = writeAddress(name, SIDE * 2)

  return [
    `cursor:${picture} ${hotSpot},${fallback}!important`,
    `cursor:image-set(${picture} 1x,${sharpPicture} 2x) ${hotSpot},${fallback}!important`,
  ].join(';')
}

interface CursorPlace {
  name: CursorName
  where: string
}

const pressable =
  ':is(a[href],button,label,[role=button],[role=tab],[role=switch],[role=link],[role=radio],[role=checkbox],[data-cursor=hand])'

const readable = ':is(input,textarea,p,pre,code,[data-cursor=text])'

// Later places win over earlier ones.
const cursorPlaces: CursorPlace[] = [
  { name: 'arrow', where: ':root,:root *' },
  { name: 'text', where: `:root ${readable},:root ${readable} *` },
  { name: 'hand', where: `:root ${pressable},:root ${pressable} *` },
  { name: 'open-hand', where: writePlaces('open-hand') },
  {
    name: 'closed-hand',
    where: `${writePlaces('closed-hand')},:root:has([data-cursor=open-hand]:active) :is(*,[data-cursor=open-hand] *)`,
  },
  { name: 'resize-sideways', where: writePlaces('resize-sideways') },
  { name: 'resize-up-and-down', where: writePlaces('resize-up-and-down') },
  { name: 'copy', where: writePlaces('copy') },
  {
    name: 'not-possible',
    where: `${writePlaces('not-possible')},:root :is([aria-disabled=true],:disabled)`,
  },
]

function writePlaces(name: CursorName): string {
  return `:root [data-cursor=${name}],:root [data-cursor=${name}] *`
}

// Somebody who asked for more contrast keeps the cursor of the system.
const WHO_SEES_THEM =
  '@media (hover:hover) and (pointer:fine) and (prefers-contrast:no-preference) and (forced-colors:none)'

export function createCursorRules(): string {
  const rules = cursorPlaces.map(function writeRule({ name, where }) {
    return `${where}{${writeCursor(name)}}`
  })

  return `${WHO_SEES_THEM}{${rules.join('')}}`
}
