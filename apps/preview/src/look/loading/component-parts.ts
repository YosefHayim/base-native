import type { SignName } from '../list/signs'
import type { Part, PartsOfComponent } from './moving-parts'

// x, y, width, height and corner, measured on a phone that is 390 wide.
type Place = readonly [number, number, number, number, number]

interface Grid {
  first: Place
  columns: number
  rows: number
  // From the start of one to the start of the next.
  across: number
  down: number
}

export const componentParts: Record<SignName, PartsOfComponent> = {
  'sign-in-screen': createScreen(761, [
    [24, 20, 195, 20, 6],
    [24, 80, 35, 10, 5],
    [24, 101, 342, 52, 10],
    [24, 177, 64, 10, 5],
    [24, 198, 342, 52, 10],
    [24, 274, 128, 10, 5],
    [24, 314, 342, 52, 10],
    [188, 398, 14, 10, 5],
    [24, 427, 342, 52, 10],
    [24, 491, 342, 52, 10],
    [91, 709, 208, 10, 5],
  ]),
  button: createCard(237, [
    [50, 30, 163, 14, 6],
    [50, 60, 284, 10, 5],
    [50, 82, 110, 10, 5],
    [50, 122, 290, 40, 8],
    [50, 172, 290, 40, 8],
  ]),
  switch: createCard(262, [
    [50, 30, 112, 14, 6],
    [50, 76, 71, 10, 5],
    [304, 81, 36, 20, 10],
    [50, 97, 140, 9, 5],
    [50, 139, 101, 10, 5],
    [304, 144, 36, 20, 10],
    [50, 160, 177, 9, 5],
    [50, 202, 44, 10, 5],
    [304, 208, 36, 20, 10],
    [50, 223, 170, 9, 5],
  ]),
  slider: createCard(209, [
    [50, 29, 95, 9, 5],
    [50, 49, 185, 20, 6],
    [50, 105, 290, 6, 3],
    [100, 100, 16, 16, 8],
    [50, 130, 24, 9, 5],
    [308, 130, 32, 9, 5],
    [50, 170, 181, 10, 5],
  ]),
  calendar: createCard(366, [
    [79, 35, 16, 16, 5],
    [162, 38, 65, 10, 5],
    [295, 35, 16, 16, 5],
    ...createGrid({
      first: [78, 89, 18, 12, 5],
      columns: 7,
      rows: 7,
      across: 36,
      down: 38,
    }),
  ]),
  'date-picker': createCard(152, [
    [50, 30, 172, 14, 6],
    [50, 53, 271, 9, 5],
    [50, 91, 180, 36, 8],
    [238, 91, 102, 36, 8],
  ]),
  dial: createCard(391, [
    [50, 30, 103, 14, 6],
    [277, 35, 63, 9, 5],
    [116, 101, 157, 157, 79],
    [112, 296, 167, 10, 5],
    [50, 334, 91, 32, 8],
    [149, 334, 91, 32, 8],
    [249, 334, 91, 32, 8],
  ]),
  'tape-measure': createCard(373, [
    [120, 30, 149, 14, 6],
    [111, 56, 167, 9, 5],
    [50, 92, 290, 196, 16],
    [146, 312, 97, 36, 8],
  ]),
  'day-ring': createCard(418, [
    [50, 30, 134, 14, 6],
    [219, 35, 121, 9, 5],
    [55, 72, 280, 280, 140],
    [111, 380, 167, 10, 5],
  ]),
  'tear-ticket': createCard(468, [
    [50, 30, 66, 14, 6],
    [215, 35, 125, 9, 5],
    [50, 72, 290, 236, 18],
    [50, 312, 290, 82, 18],
    [112, 429, 166, 9, 5],
  ]),
  'scratch-card': createCard(401, [
    [50, 30, 136, 14, 6],
    [50, 55, 196, 10, 5],
    ...createGrid({
      first: [50, 94, 26, 26, 9],
      columns: 8,
      rows: 1,
      across: 37.7,
      down: 0,
    }),
    [50, 144, 290, 184, 16],
    [102, 355, 186, 10, 5],
  ]),
  'seat-map': createCard(598, [
    [50, 30, 131, 14, 6],
    [50, 54, 236, 9, 5],
    [50, 94, 290, 16, 8],
    ...createSeatRows([66, 135, 47, 20, 7]),
    ...createSeatRows([127, 148, 136, 20, 7]),
    ...createSeatRows([277, 135, 47, 20, 7]),
    [103, 428, 184, 12, 6],
    [80, 452, 230, 12, 6],
    [151, 477, 89, 36, 8],
    [50, 547, 79, 16, 6],
    [192, 551, 102, 10, 5],
  ]),
  dialog: createCard(156, [
    [50, 30, 163, 14, 6],
    [50, 57, 195, 9, 5],
    [50, 95, 290, 36, 8],
  ]),
  sheet: createCard(214, [
    [50, 29, 143, 9, 5],
    [50, 50, 137, 14, 6],
    [50, 86, 279, 10, 5],
    [50, 108, 38, 10, 5],
    [50, 153, 290, 36, 8],
  ]),
  tooltip: createCard(196, [
    [50, 29, 95, 12, 6],
    [50, 73, 32, 10, 5],
    [277, 73, 63, 10, 5],
    [50, 115, 42, 10, 5],
    [301, 115, 39, 10, 5],
    [50, 157, 40, 10, 5],
    [287, 157, 53, 10, 5],
  ]),
  toast: createCard(329, [
    [50, 30, 141, 14, 6],
    [50, 55, 83, 9, 5],
    [50, 97, 56, 10, 5],
    [265, 98, 75, 9, 5],
    [50, 130, 59, 10, 5],
    [277, 131, 63, 9, 5],
    [50, 163, 82, 10, 5],
    [272, 164, 68, 9, 5],
    [50, 196, 66, 10, 5],
    [264, 197, 76, 9, 5],
    [50, 229, 43, 10, 5],
    [274, 230, 66, 9, 5],
    [50, 268, 87, 36, 8],
    [145, 268, 98, 36, 8],
    [251, 268, 89, 36, 8],
  ]),
  tabs: createCard(290, [
    [50, 30, 175, 14, 6],
    [50, 54, 132, 9, 5],
    [50, 90, 290, 35, 10],
    [50, 151, 76, 10, 5],
    [50, 175, 290, 34, 8],
    [50, 217, 290, 34, 8],
  ]),
  table: createCard(309, [
    [56, 30, 145, 12, 6],
    [56, 54, 223, 10, 5],
    [56, 102, 32, 10, 5],
    [178, 102, 40, 10, 5],
    [303, 102, 31, 10, 5],
    [56, 139, 71, 10, 5],
    [178, 130, 92, 28, 8],
    [299, 139, 35, 10, 5],
    [56, 179, 54, 10, 5],
    [178, 169, 92, 28, 8],
    [308, 179, 26, 10, 5],
    [56, 219, 33, 10, 5],
    [178, 209, 92, 28, 8],
    [308, 219, 26, 10, 5],
    [50, 249, 290, 35, 8],
  ]),
  chart: createCard(452, [
    [135, 30, 120, 12, 6],
    [137, 54, 117, 10, 5],
    [118, 91, 153, 35, 10],
    [131, 154, 45, 10, 5],
    [225, 154, 52, 10, 5],
    [66, 176, 26, 10, 5],
    [66, 240, 26, 10, 5],
    [83, 304, 9, 10, 5],
    [110, 182, 215, 130, 10],
    [110, 326, 37, 10, 5],
    [167, 326, 44, 10, 5],
    [226, 326, 46, 10, 5],
    [287, 326, 45, 10, 5],
    [50, 363, 290, 64, 10],
  ]),
  avatar: createCard(357, [
    [155, 33, 80, 80, 40],
    [146, 132, 98, 14, 6],
    [164, 156, 62, 9, 5],
    [63, 198, 40, 40, 20],
    [119, 198, 40, 40, 20],
    [175, 198, 40, 40, 20],
    [231, 198, 40, 40, 20],
    [287, 198, 40, 40, 20],
    [82, 268, 93, 32, 8],
    [185, 279, 52, 10, 5],
    [257, 279, 41, 10, 5],
    [138, 312, 46, 10, 5],
    [204, 312, 48, 10, 5],
  ]),
  message: createCard(242, [
    [50, 25, 36, 36, 18],
    [94, 29, 86, 10, 5],
    [94, 56, 226, 10, 5],
    [94, 78, 192, 10, 5],
    [94, 102, 56, 37, 10],
    [50, 163, 290, 54, 16],
  ]),
  skeleton: createCard(158, [
    [50, 25, 48, 48, 24],
    [114, 33, 91, 10, 5],
    [114, 56, 175, 9, 5],
    [50, 97, 290, 36, 8],
  ]),
  'voice-orb': createCard(498, [
    [50, 30, 115, 14, 6],
    [304, 35, 36, 9, 5],
    [95, 84, 200, 200, 100],
    [152, 308, 86, 10, 5],
    [83, 351, 224, 10, 5],
  ]),
  confetti: createCard(236, [
    [50, 30, 147, 14, 6],
    [50, 56, 217, 10, 5],
    [50, 101, 105, 22, 6],
    [163, 114, 105, 10, 5],
    [50, 143, 290, 8, 4],
    [138, 188, 115, 10, 5],
  ]),
}

// Most examples of the kit stand on one card.
function createCard(
  height: number,
  places: readonly Place[],
): PartsOfComponent {
  const card: Part = {
    kind: 'frame',
    x: 25,
    y: 0,
    width: 340,
    height,
    corner: 24,
  }

  return { height, isScreen: false, parts: [card, ...places.map(createBlock)] }
}

function createScreen(
  height: number,
  places: readonly Place[],
): PartsOfComponent {
  return { height, isScreen: true, parts: places.map(createBlock) }
}

function createBlock(place: Place): Part {
  const [x, y, width, height, corner] = place

  return { kind: 'block', x, y, width, height, corner }
}

function createSeatRows(first: Place) {
  return createGrid({ first, columns: 1, rows: 9, across: 0, down: 26.7 })
}

function createGrid({ first, columns, rows, across, down }: Grid): Place[] {
  const [x, y, width, height, corner] = first
  const places: Place[] = []

  for (const row of Array.from({ length: rows }).keys()) {
    for (const column of Array.from({ length: columns }).keys()) {
      places.push([x + column * across, y + row * down, width, height, corner])
    }
  }

  return places
}
