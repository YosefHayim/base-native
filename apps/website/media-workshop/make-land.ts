// Packs the land of the world into packages/ui/src/maps-and-places/land-outlines.ts, for the map
// and the globe of the kit.
//
//   node make-land.ts <folder>/ne_110m_land.geojson
//
// SOURCES.txt says where that file comes from.

import { Buffer } from 'node:buffer'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// One step is a fifth of a degree, about 22 kilometers.
const STEPS_PER_DEGREE = 5

// Every letter is a number of steps. The one in the middle means no step.
const STEP_LETTERS =
  '!#$%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}'
const NO_STEP = (STEP_LETTERS.length - 1) / 2

// Without a surface it cannot hold a dot.
const LEAST_CORNERS = 3

const landFile = fileURLToPath(
  new URL(
    '../../../packages/ui/src/maps-and-places/land-outlines.ts',
    import.meta.url,
  ),
)

type Coordinates = [longitude: number, latitude: number]

// A corner of an outline, in steps.
interface Corner {
  x: number
  y: number
}

// The part of the file from Natural Earth that is read here.
interface LandFile {
  features: { geometry: { coordinates: Coordinates[][] } }[]
}

function placeOnSteps([longitude, latitude]: Coordinates) {
  return {
    x: Math.round((longitude + 180) * STEPS_PER_DEGREE),
    y: Math.round((90 - latitude) * STEPS_PER_DEGREE),
  }
}

function isSameCorner(first: Corner, second: Corner) {
  return first.x == second.x && first.y == second.y
}

function isOnOneLine(before: Corner, corner: Corner, after: Corner) {
  const across = (corner.x - before.x) * (after.y - corner.y)
  const down = (corner.y - before.y) * (after.x - corner.x)

  return across == down
}

function keepNeededCorners(corners: Corner[]) {
  const moved = corners.filter(function hasMoved(corner, place) {
    const previous = corners[place - 1]

    return previous == null || isSameCorner(corner, previous) == false
  })

  return moved.filter(function turnsHere(corner, place) {
    const before = moved[place - 1]
    const after = moved[place + 1]

    if (before == null || after == null) {
      return true
    }

    return isOnOneLine(before, corner, after) == false
  })
}

// A long way is written as several short ones.
function writeWay(from: Corner, to: Corner) {
  const across = to.x - from.x
  const down = to.y - from.y
  const longest = Math.max(Math.abs(across), Math.abs(down))
  const partCount = Math.ceil(longest / NO_STEP)
  let letters = ''
  let writtenAcross = 0
  let writtenDown = 0

  for (const part of Array(partCount).keys()) {
    const nextAcross = Math.round((across * (part + 1)) / partCount)
    const nextDown = Math.round((down * (part + 1)) / partCount)

    letters += STEP_LETTERS[nextAcross - writtenAcross + NO_STEP]
    letters += STEP_LETTERS[nextDown - writtenDown + NO_STEP]
    writtenAcross = nextAcross
    writtenDown = nextDown
  }

  return letters
}

function packOutline(corners: Corner[]) {
  const [start] = corners

  if (start == null) {
    throw new Error('An outline has no corner.')
  }

  let way = ''
  let from = start

  for (const corner of corners.slice(1)) {
    way += writeWay(from, corner)
    from = corner
  }

  return `  { x: ${start.x}, y: ${start.y}, way: '${way}' },`
}

const [landPath] = process.argv.slice(2)

if (landPath == null) {
  throw new Error('Say where ne_110m_land.geojson is.')
}

const land: LandFile = JSON.parse(readFileSync(landPath, 'utf8'))

const outlines = land.features
  .flatMap(function listRings(feature) {
    return feature.geometry.coordinates
  })
  .map(function placeRing(ring) {
    return keepNeededCorners(ring.map(placeOnSteps))
  })
  .filter(function hasSurface(corners) {
    return corners.length > LEAST_CORNERS
  })

const file = `// The land of the world, for drawings and not for finding the way: a corner can
// be 20 kilometers off. Made with Natural Earth 5.1.2, which is in the public
// domain. apps/website/media-workshop/make-land.ts packs it.
interface PackedOutline {
  // Where the outline starts, in steps from the west and from the north pole.
  x: number
  y: number
  // Two letters for the way to each next corner: across, then down.
  way: string
}

export const STEPS_PER_DEGREE = ${STEPS_PER_DEGREE}

// Every letter is a number of steps. The one in the middle means no step.
export const STEP_LETTERS =
  '${STEP_LETTERS}'

export const PACKED_LAND: readonly PackedOutline[] = [
${outlines.map(packOutline).join('\n')}
]
`

writeFileSync(landFile, file)
process.stdout.write(
  `${outlines.length} outlines, ${Buffer.byteLength(file)} bytes\n`,
)
