import type { Clothes, HeadCovering } from './people-description'
import {
  combStrands,
  combThrough,
  drawShape,
  type PenLine,
} from './people-ink-pen'

interface ClothShape {
  mass: string
  // The side away from the window.
  shade: string
  // A second piece, such as a white collar or the straps of an apron.
  trim: string
  lines: readonly PenLine[]
}

// They go on below the edge of an avatar, for a person in a video call.
const SHOULDERS = drawShape([
  [2, 340],
  [2, 340],
  [6, 270],
  [13, 216],
  [24, 190],
  [42, 177],
  [64, 171],
  [82, 163],
  [82, 163],
  [92, 174],
  [110, 179],
  [128, 173],
  [137, 160],
  [137, 160],
  [154, 169],
  [174, 178],
  [187, 192],
  [198, 218],
  [205, 270],
  [210, 340],
  [210, 340],
])

const SHOULDER_SHADE = drawShape([
  [128, 174],
  [137, 160],
  [137, 160],
  [154, 169],
  [174, 178],
  [187, 192],
  [198, 218],
  [205, 270],
  [210, 340],
  [210, 340],
  [146, 340],
  [146, 340],
  [152, 270],
  [142, 222],
  [147, 196],
  [140, 182],
])

const SHOULDER_LINES: readonly PenLine[] = [
  {
    points: [
      [137, 160],
      [154, 169],
      [174, 178],
      [187, 192],
      [198, 218],
      [205, 270],
      [210, 336],
    ],
    thickness: 2.6,
    detail: 1,
    pressure: 0.3,
  },
  {
    points: [
      [82, 163],
      [64, 171],
      [42, 177],
      [24, 190],
      [13, 216],
      [6, 270],
      [2, 336],
    ],
    thickness: 1.9,
    detail: 2,
    pressure: 0.4,
  },
  // Where the sleeves fold.
  {
    points: [
      [170, 194],
      [171, 216],
      [178, 250],
      [178, 310],
    ],
    thickness: 2,
    detail: 3,
    pressure: 0.35,
  },
  {
    points: [
      [42, 196],
      [40, 218],
      [35, 250],
      [36, 300],
    ],
    thickness: 1.6,
    detail: 3,
    pressure: 0.35,
  },
  {
    points: [
      [173, 226],
      [182, 232],
      [190, 246],
    ],
    thickness: 1.5,
    detail: 3,
  },
  {
    points: [
      [39, 228],
      [31, 238],
      [25, 254],
    ],
    thickness: 1.3,
    detail: 3,
  },
]

const ROUND_NECKLINE: readonly PenLine[] = [
  {
    points: [
      [81, 163],
      [92, 175],
      [110, 180],
      [128, 174],
      [138, 160],
    ],
    thickness: 2.6,
    detail: 1,
  },
  {
    points: [
      [77, 166],
      [90, 180],
      [110, 185.4],
      [131, 179],
      [143, 164],
    ],
    thickness: 1.5,
    detail: 2,
  },
]

export const CLOTHES: Record<Clothes, ClothShape> = {
  roundNeck: {
    mass: SHOULDERS,
    shade: SHOULDER_SHADE,
    trim: '',
    lines: [...SHOULDER_LINES, ...ROUND_NECKLINE],
  },
  collar: {
    mass: SHOULDERS,
    shade: SHOULDER_SHADE,
    trim: [
      drawShape([
        [84, 155],
        [84, 155],
        [80, 166],
        [82, 186],
        [82, 186],
        [106, 178],
        [106, 178],
        [92, 168],
      ]),
      drawShape([
        [134, 153],
        [134, 153],
        [142, 164],
        [138, 188],
        [138, 188],
        [106, 178],
        [106, 178],
        [126, 170],
      ]),
    ].join(''),
    lines: [
      ...SHOULDER_LINES,
      {
        points: [
          [84, 155],
          [92, 169],
          [106, 179],
        ],
        thickness: 2.2,
        detail: 1,
      },
      {
        points: [
          [134, 153],
          [125, 171],
          [106, 179],
        ],
        thickness: 2.2,
        detail: 1,
      },
      {
        points: [
          [82, 162],
          [80, 172],
          [82, 187],
          [94, 183],
          [106, 179],
        ],
        thickness: 1.8,
        detail: 2,
      },
      {
        points: [
          [139, 159],
          [142, 170],
          [138, 189],
          [122, 184],
          [106, 179],
        ],
        thickness: 2,
        detail: 2,
      },
      {
        points: [
          [106, 180],
          [108, 194],
          [108, 209],
        ],
        thickness: 1.8,
        detail: 2,
      },
    ],
  },
  rollNeck: {
    mass: [
      SHOULDERS,
      drawShape([
        [84, 149],
        [98, 156],
        [118, 156],
        [135, 147],
        [140, 164],
        [128, 180],
        [104, 184],
        [84, 176],
        [80, 164],
      ]),
    ].join(''),
    shade: SHOULDER_SHADE,
    trim: '',
    lines: [
      ...SHOULDER_LINES,
      {
        points: [
          [84, 149],
          [98, 156.6],
          [118, 156.6],
          [135, 147],
        ],
        thickness: 2.2,
        detail: 1,
      },
      {
        points: [
          [80, 166],
          [92, 178],
          [112, 182],
          [132, 175],
          [141, 163],
        ],
        thickness: 2.2,
        detail: 1,
      },
      ...combStrands({
        first: [
          [88, 154],
          [86, 164],
          [88, 174],
        ],
        last: [
          [132, 152],
          [136, 162],
          [132, 173],
        ],
        count: 8,
        thickness: 1.2,
      }),
    ],
  },
  apron: {
    mass: SHOULDERS,
    shade: SHOULDER_SHADE,
    trim: drawShape([
      [58, 173],
      [58, 173],
      [70, 168],
      [70, 168],
      [78, 194],
      [78, 194],
      [111, 195.6],
      [144, 194],
      [144, 194],
      [152, 168],
      [152, 168],
      [163, 173],
      [163, 173],
      [158, 200],
      [160, 236],
      [174, 280],
      [178, 340],
      [178, 340],
      [38, 340],
      [38, 340],
      [42, 280],
      [58, 236],
      [62, 200],
    ]),
    lines: [
      ...SHOULDER_LINES,
      ...ROUND_NECKLINE,
      {
        points: [
          [70, 168],
          [74, 182],
          [78, 195],
        ],
        thickness: 1.8,
        detail: 1,
      },
      {
        points: [
          [152, 168],
          [148, 182],
          [144, 195],
        ],
        thickness: 2,
        detail: 1,
      },
      {
        points: [
          [76, 193.6],
          [111, 195.8],
          [146, 193.6],
        ],
        thickness: 2.2,
        detail: 1,
      },
      // The shirt hangs from the shoulders.
      {
        points: [
          [84, 178],
          [88, 184],
          [89, 192],
        ],
        thickness: 1.2,
        detail: 3,
      },
      {
        points: [
          [138, 178],
          [134, 185],
          [133, 192],
        ],
        thickness: 1.4,
        detail: 3,
      },
      {
        points: [
          [58, 173],
          [62, 200],
          [58, 236],
          [42, 280],
          [38, 336],
        ],
        thickness: 1.6,
        detail: 2,
        pressure: 0.35,
      },
      {
        points: [
          [163, 173],
          [158, 200],
          [160, 236],
          [174, 280],
          [178, 336],
        ],
        thickness: 1.9,
        detail: 2,
        pressure: 0.35,
      },
      // The seam under the edge of the bib, and its pocket.
      {
        points: [
          [81, 199],
          [112, 201],
          [143, 199],
        ],
        thickness: 1,
        detail: 3,
      },
      {
        points: [
          [84, 236],
          [110, 238],
          [138, 236],
        ],
        thickness: 1.8,
        detail: 3,
      },
      {
        points: [
          [85, 236],
          [86, 262],
          [84, 300],
        ],
        thickness: 1.3,
        detail: 3,
      },
      {
        points: [
          [137, 236],
          [138, 262],
          [140, 300],
        ],
        thickness: 1.4,
        detail: 3,
      },
    ],
  },
}

interface CoveringShape {
  mass: string
  shade: string
  // A second layer, such as the peak of a cap, and how dark it is.
  band: string
  bandShade: number
  lines: readonly PenLine[]
}

const TURBAN_FOLDS: readonly PenLine[] = [
  ...combStrands({
    first: [
      [96, 60],
      [118, 60],
      [140, 74],
    ],
    last: [
      [66, 24],
      [112, 18],
      [152, 48],
    ],
    count: 7,
    thickness: 2.2,
  }),
  ...combStrands({
    first: [
      [94, 60],
      [80, 62],
      [66, 74],
    ],
    last: [
      [64, 28],
      [55, 42],
      [54, 58],
    ],
    count: 5,
    thickness: 2,
  }),
]

export const COVERINGS: Record<Exclude<HeadCovering, 'none'>, CoveringShape> = {
  headscarf: {
    mass: [
      // The opening runs the other way round, so the face shows through.
      'M100 23C72 22 55 42 53 72C51 100 58 122 53 142C50 156 44 164 38 174',
      'C52 198 82 210 108 210C136 210 160 198 174 178C168 166 158 158 154 142',
      'C149 120 158 98 154 70C150 40 130 24 100 23Z',
      'M96 53C112 52 126 62 132 78C137 94 134 112 126 126C116 140 106 149 96 149',
      'C84 149 72 134 66 118C61 102 62 84 68 71C74 59 84 53 96 53Z',
    ].join(''),
    shade: [
      'M130 34C148 50 154 72 153 92C150 112 150 130 154 142C158 158 168 166 174 178',
      'C163 193 148 203 130 207C146 190 140 168 130 152C122 146 118 142 116 139',
      'C128 128 136 112 136 96C136 82 130 66 118 58C124 50 128 42 130 34Z',
    ].join(''),
    band: [
      'M96 51C113 50 128 61 134 78C128 68 114 59 97 59C84 59 74 66 67 78',
      'C69 62 82 52 96 51Z',
    ].join(''),
    bandShade: 0.6,
    lines: [
      {
        points: [
          [68, 72],
          [82, 56],
          [102, 53],
          [122, 62],
          [134, 84],
          [133, 110],
          [120, 134],
          [97, 149],
        ],
        thickness: 2.6,
        detail: 1,
        pressure: 0.7,
      },
      {
        points: [
          [97, 149],
          [78, 140],
          [66, 118],
          [62, 96],
          [68, 72],
        ],
        thickness: 2,
        detail: 1,
      },
      ...combStrands({
        first: [
          [62, 122],
          [74, 150],
          [104, 166],
          [136, 158],
        ],
        last: [
          [50, 152],
          [64, 186],
          [104, 200],
          [150, 176],
        ],
        count: 5,
        thickness: 2.4,
      }),
      ...combStrands({
        first: [
          [110, 30],
          [138, 52],
          [146, 88],
          [138, 124],
        ],
        last: [
          [124, 30],
          [150, 56],
          [154, 92],
          [148, 130],
        ],
        count: 3,
        thickness: 2.2,
      }),
      {
        points: [
          [136, 128],
          [146, 146],
          [157, 162],
          [163, 184],
        ],
        thickness: 2.4,
        detail: 1,
      },
      // Where it ends on the shoulders.
      {
        points: [
          [38, 173],
          [58, 197],
          [106, 209],
          [154, 197],
          [175, 177],
        ],
        thickness: 2.4,
        detail: 1,
        pressure: 0.7,
      },
      {
        points: [
          [84, 28],
          [66, 42],
          [58, 66],
        ],
        thickness: 1.7,
        detail: 3,
      },
    ],
  },
  turban: {
    mass: drawShape([
      [65, 82],
      [54, 72],
      [48, 52],
      [54, 30],
      [74, 15],
      [104, 9],
      [134, 16],
      [153, 36],
      [157, 60],
      [150, 82],
      [141, 88],
      [137, 80],
      [126, 67],
      [110, 60],
      [96, 56],
      [82, 61],
      [70, 70],
    ]),
    shade: drawShape([
      [120, 14],
      [136, 17],
      [153, 36],
      [157, 60],
      [150, 82],
      [141, 88],
      [137, 80],
      [126, 67],
      [134, 50],
      [132, 30],
    ]),
    band: '',
    bandShade: 0,
    lines: [
      ...TURBAN_FOLDS,
      {
        points: [
          [66, 80],
          [80, 62],
          [96, 56],
          [118, 62],
          [138, 82],
        ],
        thickness: 2.6,
        detail: 1,
      },
      {
        points: [
          [95, 57],
          [84, 40],
          [80, 22],
        ],
        thickness: 2.4,
        detail: 1,
      },
    ],
  },
  kippah: {
    mass: drawShape([
      [96, 28],
      [104, 21.5],
      [120, 20],
      [137, 27],
      [148, 41],
      [150, 52],
      [150, 52],
      [136, 41],
      [116, 32],
    ]),
    shade: drawShape([
      [126, 22],
      [138, 28],
      [148, 41],
      [150, 52],
      [150, 52],
      [140, 44],
      [134, 32],
    ]),
    band: '',
    bandShade: 0,
    lines: [
      {
        points: [
          [96, 28.6],
          [116, 32.6],
          [136, 41.6],
          [150, 53],
        ],
        thickness: 2.4,
        detail: 1,
      },
      {
        points: [
          [100, 25.4],
          [118, 27.4],
          [138, 36],
          [149, 47],
        ],
        thickness: 1.4,
        detail: 3,
      },
    ],
  },
  cap: {
    mass: drawShape([
      [60, 66],
      [58, 48],
      [68, 31],
      [88, 21],
      [110, 19],
      [134, 27],
      [149, 44],
      [153, 64],
      [150, 74],
      [150, 74],
      [128, 64],
      [104, 58],
      [80, 58],
    ]),
    shade: drawShape([
      [120, 21],
      [134, 27],
      [149, 44],
      [153, 64],
      [150, 74],
      [150, 74],
      [130, 65],
      [132, 46],
    ]),
    band: drawShape([
      [118, 62],
      [96, 56.6],
      [72, 57],
      [54, 63],
      [42, 73],
      [40, 78],
      [40, 78],
      [58, 73],
      [80, 71],
      [104, 72],
      [120, 74.6],
      [124, 70],
    ]),
    bandShade: 0.6,
    lines: [
      {
        points: [
          [40, 78],
          [58, 73],
          [84, 71],
          [108, 72.6],
          [124, 75],
        ],
        thickness: 3,
        detail: 1,
      },
      {
        points: [
          [54, 63],
          [74, 56.6],
          [100, 57],
          [126, 63.6],
          [150, 74],
        ],
        thickness: 2,
        detail: 1,
      },
      {
        points: [
          [106, 19],
          [92, 32],
          [86, 56],
        ],
        thickness: 1.8,
        detail: 2,
      },
      {
        points: [
          [108, 19],
          [126, 36],
          [134, 64],
        ],
        thickness: 1.9,
        detail: 2,
      },
    ],
  },
  // Knitted, with a folded edge.
  beanie: {
    mass: drawShape([
      [58, 62],
      [56, 46],
      [64, 27],
      [84, 14],
      [108, 10],
      [132, 17],
      [149, 35],
      [155, 58],
      [150, 70],
      [128, 62],
      [104, 58],
      [80, 58],
    ]),
    shade: drawShape([
      [122, 13],
      [134, 18],
      [149, 35],
      [156, 58],
      [154, 79],
      [140, 74],
      [130, 70],
      [134, 50],
      [132, 30],
    ]),
    band: drawShape([
      [58, 72],
      [55, 62],
      [57, 51],
      [74, 45],
      [100, 43],
      [126, 47],
      [150, 56],
      [157, 60],
      [156, 72],
      [152, 81],
      [152, 81],
      [130, 71],
      [104, 66],
      [80, 66.5],
    ]),
    bandShade: 0.14,
    lines: [
      ...combStrands({
        first: [
          [60, 54],
          [60, 62],
          [62, 70],
        ],
        last: [
          [152, 60],
          [153, 68],
          [150, 78],
        ],
        count: 15,
        thickness: 1.5,
        shortening: 0.1,
      }),
      ...combThrough({
        guides: [
          [
            [62, 46],
            [74, 26],
            [104, 11],
          ],
          [
            [90, 42],
            [96, 24],
            [108, 11],
          ],
          [
            [120, 44],
            [120, 26],
            [111, 11],
          ],
          [
            [150, 54],
            [142, 30],
            [115, 12],
          ],
        ],
        countBetween: 4,
        thickness: 1.7,
      }),
      {
        points: [
          [57, 51],
          [74, 45],
          [100, 43],
          [126, 47],
          [156, 59],
        ],
        thickness: 2.2,
        detail: 1,
      },
      {
        points: [
          [57, 73],
          [80, 66.5],
          [104, 66],
          [130, 71],
          [152, 81],
        ],
        thickness: 2.6,
        detail: 1,
        pressure: 0.65,
      },
    ],
  },
}

export const GLASSES = {
  round: {
    lenses:
      'M89.6 94a11 11.4 0 1 0-22 0a11 11.4 0 1 0 22 0ZM125 94a12.4 12 0 1 0-24.8 0a12.4 12 0 1 0 24.8 0Z',
    frame: 'M89.4 92.4Q94.8 88.8 100.4 92.4M124.8 92L141 90',
  },
  square: {
    lenses:
      'M70 86.4H86.6Q90 86.6 89.4 90.4L87.8 99Q86.8 102.6 83 102.6H73.4Q69.6 102.6 68.8 99L67.4 90.6Q67 86.6 70 86.4ZM104 86H122.6Q126 86.2 125.4 90.2L123.8 99.4Q122.8 103 119 103H107.4Q103.6 103 102.6 99.4L100.8 90.4Q100.4 86.2 104 86Z',
    frame: 'M89.6 91Q95 88.4 100.8 91M125.4 90.4L141 89.4',
  },
}
