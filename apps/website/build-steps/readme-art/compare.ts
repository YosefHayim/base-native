import type { LibraryStack } from '../../src/compare/numbers.ts'
import { comparison } from '../comparison.ts'
import { createLettering, type Lettering } from './lettering.ts'
import { INK, type LayoutName, SOFT, writePicture } from './look.ts'
import { drawStage, writeMaterials } from './stage.ts'

const OUR_NAME = 'Touchmade'
const PARCEL = { width: 21, height: 16, gap: 2 }

const WIDE = {
  width: 1200,
  height: 620,
  floor: 490,
  side: 32,
  parcelsInRow: 6,
}

const PHONE = {
  width: 600,
  side: 36,
  titleHeight: 84,
  parcelsInRow: 23,
  // The name above its parcels, and the room below them.
  nameHeight: 46,
  gapBelow: 30,
}

const TITLE = 'Packages added to a new Expo app'
const COUNTED_IN = `Counted in ${comparison.numbers.countedIn}`

interface StackPlace {
  x: number
  // Where the first row lies.
  y: number
  // From one row to the next. Below zero, each row lies on top of the last one.
  rowStep: number
  parcelsInRow: number
}

function writeParcelShape(id: string, colors: [string, string, string]) {
  const [front, side, tape] = colors
  const { width, height } = PARCEL

  return `<g id="${id}"><rect width="${width}" height="${height}" rx="3" fill="${front}"/><rect y="${height - 5}" width="${width}" height="5" rx="2" fill="${side}"/><rect x="8" width="5" height="${height}" fill="${tape}"/></g>`
}

function drawParcels(library: LibraryStack, place: StackPlace) {
  let shape = 'parcel'

  if (library.name == OUR_NAME) {
    shape = 'ourParcel'
  }

  const parcels = library.packageNames.map(function drawParcel(_name, index) {
    const column = index % place.parcelsInRow
    const row = Math.floor(index / place.parcelsInRow)
    const x = place.x + column * (PARCEL.width + PARCEL.gap)
    const y = place.y + row * place.rowStep

    return `<use href="#${shape}" x="${x}" y="${y}"/>`
  })

  return parcels.join('')
}

function drawTitle(lettering: Lettering, side: number) {
  const title = lettering.write(TITLE, {
    x: side,
    y: side + 22,
    size: 24,
    weight: 'bold',
    fill: `fill="${INK}"`,
  })
  const countedIn = lettering.write(COUNTED_IN, {
    x: side,
    y: side + 48,
    size: 18,
    fill: `fill="${SOFT}"`,
  })

  return title + countedIn
}

// "React Native Paper" takes two lines, so the names stand beside each other.
function splitName(name: string) {
  const start = 'React Native '

  if (name.startsWith(start)) {
    return [start.trim(), name.replace(start, '')]
  }

  return [name]
}

function drawWide(lettering: Lettering) {
  const { width, floor, side, parcelsInRow } = WIDE
  const room = (width - side * 2) / comparison.stacks.length
  const stackWidth = parcelsInRow * (PARCEL.width + PARCEL.gap) - PARCEL.gap
  const rowStep = PARCEL.height + PARCEL.gap

  const stacks = comparison.stacks.map(function drawStack(library, index) {
    const middle = side + room * (index + 0.5)
    const firstLine = floor + 34
    const parcels = drawParcels(library, {
      x: middle - stackWidth / 2,
      y: floor - PARCEL.height,
      rowStep: -rowStep,
      parcelsInRow,
    })
    const nameLines = splitName(library.name).map(
      function drawLine(line, lineIndex) {
        return lettering.write(line, {
          x: middle,
          y: firstLine + 48 + lineIndex * 21,
          size: 17,
          fill: `fill="${SOFT}"`,
          align: 'middle',
        })
      },
    )
    const packages = lettering.write(`${library.packages} packages`, {
      x: middle,
      y: firstLine,
      size: 21,
      weight: 'bold',
      fill: `fill="${INK}"`,
      align: 'middle',
    })
    const components = lettering.write(`${library.components} components`, {
      x: middle,
      y: firstLine + 23,
      size: 16,
      fill: `fill="${INK}"`,
      align: 'middle',
    })

    return parcels + packages + components + nameLines.join('')
  })

  return drawTitle(lettering, side) + stacks.join('')
}

// How far below a library the next one starts.
function measurePhoneStack(library: LibraryStack) {
  const rows = Math.ceil(library.packages / PHONE.parcelsInRow)
  const parcelsHeight = rows * (PARCEL.height + PARCEL.gap)

  return PHONE.nameHeight + parcelsHeight + PHONE.gapBelow
}

function drawPhone(lettering: Lettering) {
  const { width, side, titleHeight, parcelsInRow, nameHeight } = PHONE
  const stacks = [drawTitle(lettering, side)]
  let top = side + titleHeight

  for (const library of comparison.stacks) {
    const name = lettering.write(library.name, {
      x: side,
      y: top + 26,
      size: 24,
      weight: 'bold',
      fill: `fill="${INK}"`,
    })
    const count = lettering.write(
      `${library.packages} packages, ${library.components} components`,
      {
        x: width - side,
        y: top + 26,
        size: 18,
        fill: `fill="${SOFT}"`,
        align: 'end',
      },
    )
    const parcels = drawParcels(library, {
      x: side,
      y: top + nameHeight,
      rowStep: PARCEL.height + PARCEL.gap,
      parcelsInRow,
    })

    stacks.push(name + count + parcels)
    top += measurePhoneStack(library)
  }

  return { drawing: stacks.join(''), height: top + side - PHONE.gapBelow }
}

// Every library as a stack with one parcel for each package that it adds.
export function drawCompare({ layoutName }: { layoutName: LayoutName }) {
  const lettering = createLettering()
  let { width, height, floor } = WIDE
  let stacks = ''

  if (layoutName == 'wide') {
    stacks = drawWide(lettering)
  } else {
    const phone = drawPhone(lettering)

    width = PHONE.width
    height = phone.height
    // The stacks hang on their names here, so the floor is below the picture.
    floor = phone.height
    stacks = phone.drawing
  }

  const shapes = [
    writeMaterials(),
    writeParcelShape('parcel', ['#c79d68', '#9c7446', '#e6cda6']),
    writeParcelShape('ourParcel', ['#4c70f5', '#2446c9', '#a9bbff']),
    lettering.writeShapes(),
  ]
  const stage = drawStage({ width, height, floor, otherLights: [] })

  return writePicture({
    width,
    height,
    title: `${TITLE}. ${COUNTED_IN}`,
    styles: '',
    movements: '',
    shapes: shapes.join(''),
    drawing: `<g clip-path="url(#stage)">${stage}${stacks}</g>`,
  })
}
