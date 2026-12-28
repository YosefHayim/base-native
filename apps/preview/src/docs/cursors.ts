// Our own cursors, in the spirit of macOS: black, a white edge, a soft shadow.
// The browser draws them itself, so they never lag behind the mouse.
type CursorName =
  | 'arrow'
  | 'hand'
  | 'text'
  | 'open-hand'
  | 'closed-hand'
  | 'wider'
  | 'taller'
  | 'not-possible'

interface CursorDrawing {
  name: CursorName
  // Black shapes with a white edge around them.
  body: string
  // Everything that stands in front of the body.
  front?: string
  // Lines instead of filled shapes.
  isLine?: boolean
  // The exact point that presses.
  hotSpot: string
  // The cursor of the system for the same job, if the drawing can't load.
  fallback: string
  where: string
}

const STYLE_ID = 'touchmade-cursors'

const SIDE = 32
const INK = '#0c0c0e'
const PAPER = '#fff'

const arrow =
  'M7 4.500V20.900L10.900 17.400L13.600 23.600L16.700 22.300L14.100 16.200H19.200Z'

const pointingHand =
  'M11.300 7.200a1.850 1.850 0 0 1 3.700 0v5.500a1.700 1.700 0 0 1 3.350.300v.600a1.650 1.650 0 0 1 3.250.400v.800a1.600 1.600 0 0 1 3.100.500v4.200c0 4.100-2.600 6.900-6.500 6.900h-1.100c-2.600 0-4.200-1-5.500-3l-3.800-5.600c-.700-1-.400-2.200.400-2.700.900-.600 1.900-.300 2.600.500l.500.700z'

const openHand =
  'M10.200 15.900V9.700a1.600 1.600 0 0 1 3.200 0V8a1.650 1.650 0 0 1 3.300 0v.900a1.600 1.600 0 0 1 3.200 0v2.300a1.500 1.500 0 0 1 3 0v7.700c0 4.300-2.600 7-6.500 7h-.900c-2.800 0-4.400-1.100-5.800-3.300l-3.300-5.100c-.600-1-.400-2 .400-2.500.800-.600 1.900-.300 2.500.500z'

const closedHand =
  'M10.200 14.700a1.600 1.600 0 0 1 3.150-.600a1.650 1.650 0 0 1 3.300-.250a1.650 1.650 0 0 1 3.250.300a1.500 1.500 0 0 1 3 .600v4.200c0 4.300-2.600 7-6.500 7h-.900c-3.900 0-6.700-2.600-6.700-6.200v-1.400c0-1.300.500-2.100 1.400-2.600z'

const textLine =
  'M13 7.500c1.600 0 2.600.4 3 1.400.4-1 1.400-1.400 3-1.400M16 9v14M13 24.500c1.600 0 2.600-.4 3-1.400.4 1 1.400 1.400 3 1.400M14.400 18.500h3.200'

const sideways =
  'M5.500 16L10.500 11V14.600H21.500V11L26.500 16L21.500 21V17.400H10.500V21Z'

const upright =
  'M16 5.500L21 10.500H17.400V21.500H21L16 26.500L11 21.500H14.600V10.500H11Z'

// The kit asks for these two with a class of React Native for the web, which
// is named after its style. The test on the built site fails if a name changes.
const POINTER_CLASS = '.r-1loqt21'
const AUTO_CLASS = '.r-113qch9'

const pressable = `:is(a[href],button,summary,[role=button],[role=link],[role=tab],[role=switch],[role=radio],[role=checkbox],[role=option],[role^=menuitem],${POINTER_CLASS})`

// Words that people read and may want to copy, and words that they write.
const readable = `:is(input,textarea,p,pre,code,[role=main] [dir=auto]:not(${pressable} *))`

const pulled = '[role=slider]'

// Stands on the root while somebody pulls. With :has() instead, the browser
// looks at the whole page again each time anything in it is added or moved.
const PULLING = 'data-pulling'

// Every part inherits the arrow. A later cursor wins over an earlier one.
const cursorDrawings: CursorDrawing[] = [
  {
    name: 'arrow',
    body: writePath(arrow),
    hotSpot: '7 4',
    fallback: 'default',
    where: `:root,:root ${AUTO_CLASS},:root ${findInlineCursor('auto')}`,
  },
  {
    name: 'text',
    body: writePath(textLine),
    isLine: true,
    hotSpot: '16 16',
    fallback: 'text',
    where: `:where(${readable})`,
  },
  {
    name: 'hand',
    body: writePath(pointingHand),
    front: writeFingers('M15 13.200v3.800M18.350 14v3M21.600 15v2.200'),
    hotSpot: '13 5',
    fallback: 'pointer',
    where: `:root ${pressable},:root ${findInlineCursor('pointer')}`,
  },
  {
    name: 'open-hand',
    body: writePath(openHand),
    front: writeFingers('M13.400 9.700v5.500M16.700 9v6M19.900 11.200v4.200'),
    hotSpot: '16 16',
    fallback: 'grab',
    where: `:root ${pulled}`,
  },
  {
    // It stays closed when the mouse leaves the part while pulling it.
    name: 'closed-hand',
    body: writePath(closedHand),
    front: writeFingers(
      'M13.350 14.500v2.300M16.650 14.300v2.500M19.900 14.700v2.200',
    ),
    hotSpot: '16 16',
    fallback: 'grabbing',
    where: `:root[${PULLING}],:root[${PULLING}] :not([style*="-resize"])`,
  },
  {
    name: 'wider',
    body: writePath(sideways),
    hotSpot: '16 16',
    fallback: 'ew-resize',
    where: `:root :is(${findInlineCursor('ew-resize')},${findInlineCursor('col-resize')})`,
  },
  {
    name: 'taller',
    body: writePath(upright),
    hotSpot: '16 16',
    fallback: 'ns-resize',
    where: `:root :is(${findInlineCursor('ns-resize')},${findInlineCursor('row-resize')})`,
  },
  {
    name: 'not-possible',
    body: writePath(arrow),
    front: `<circle cx="23" cy="23" r="5" fill="${INK}" stroke="${PAPER}" stroke-width="1.300"/><path d="M20.500 20.500l5 5" stroke="${PAPER}" stroke-width="1.700"/>`,
    hotSpot: '7 4',
    fallback: 'not-allowed',
    where: ':root :is([aria-disabled=true],:disabled)',
  },
]

// A built page writes its styles without the space, and a browser with it.
// Only for the part itself, never for what lies in it: a moving part writes its
// style on every picture, and the browser would look at all parts again.
function findInlineCursor(cursor: string): string {
  return `:is([style*="cursor:${cursor}"],[style*="cursor: ${cursor}"])`
}

function writePath(d: string): string {
  return `<path d="${d}"/>`
}

function writeFingers(d: string): string {
  return `<path d="${d}" stroke="${PAPER}" stroke-width=".9"/>`
}

function writePicture(drawing: CursorDrawing, side: number): string {
  const { body, front = '', isLine = false } = drawing
  let edge = `fill="${PAPER}" stroke="${PAPER}" stroke-width="3.200"`
  let ink = `fill="${INK}" stroke="${INK}" stroke-width=".800"`

  if (isLine) {
    edge = `stroke="${PAPER}" stroke-width="3.2"`
    ink = `stroke="${INK}" stroke-width="1.3"`
  }

  const picture = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="0 0 ${SIDE} ${SIDE}" fill="none" stroke-linecap="round" stroke-linejoin="round">`,
    '<filter id="s" filterUnits="userSpaceOnUse" x="0" y="0" width="32" height="32"><feDropShadow dx="0" dy="1" stdDeviation="1" flood-opacity=".38"/></filter>',
    `<g filter="url(#s)"><g ${edge}>${body}</g><g ${ink}>${body}</g>${front}</g>`,
    '</svg>',
  ].join('')

  return `url("data:image/svg+xml,${encodeURIComponent(picture)}")`
}

// Parts of the kit carry a cursor in their own style, so ours is important.
// The first line is for browsers without image-set in a cursor. A screen with
// more than one pixel for one takes the larger drawing, so the edge is sharp.
function writeRule(drawing: CursorDrawing): string {
  const { hotSpot, fallback, where } = drawing
  const picture = writePicture(drawing, SIDE)
  const sharpPicture = writePicture(drawing, SIDE * 2)

  return [
    `${where}{cursor:${picture} ${hotSpot},${fallback}!important`,
    `cursor:image-set(${picture} 1x,${sharpPicture} 2x) ${hotSpot},${fallback}!important}`,
  ].join(';')
}

// Somebody who asked for more contrast keeps the cursors of the system. No
// browser tells whether somebody made the cursor larger.
const WHO_SEES_THEM =
  '@media (hover:hover) and (pointer:fine) and (prefers-contrast:no-preference) and (forced-colors:none)'

export function writeCursorRules(): string {
  const rules = cursorDrawings.map(writeRule)

  return `${WHO_SEES_THEM}{${rules.join('')}}`
}

// They come after the first drawing, so no built page carries the pictures.
export function installCursors() {
  if (typeof document == 'undefined' || document.getElementById(STYLE_ID)) {
    return
  }

  const cursorStyle = document.createElement('style')

  cursorStyle.id = STYLE_ID
  cursorStyle.textContent = writeCursorRules()
  document.head.append(cursorStyle)
  document.addEventListener('pointerdown', closeHand, true)
  document.addEventListener('pointerup', openHandAgain, true)
  document.addEventListener('pointercancel', openHandAgain, true)
}

function closeHand(event: PointerEvent) {
  const { target, button } = event

  if (target instanceof Element == false || button != 0) {
    return
  }

  // The thumb of a slider leaves the mouse to the track around it.
  const pulledPart =
    target.closest(pulled) ?? target.querySelector(`:scope>${pulled}`)

  if (pulledPart != null) {
    document.documentElement.setAttribute(PULLING, '')
  }
}

function openHandAgain() {
  document.documentElement.removeAttribute(PULLING)
}
