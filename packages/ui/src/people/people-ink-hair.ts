import type { FacialHair } from './people-description'
import {
  combStrands,
  combThrough,
  drawCircle,
  drawShape,
  type PenLine,
  type Point,
} from './people-ink-pen'
import type { InkHair } from './people-ink-person'

interface HairShape {
  behind: string
  front: string
  // Where the window shines on it.
  shine: string
  darkStrands: readonly PenLine[]
  lightStrands: readonly PenLine[]
}

const NO_HAIR: HairShape = {
  behind: '',
  front: '',
  shine: '',
  darkStrands: [],
  lightStrands: [],
}

// Combed up from the forehead and back.
const sweptBack: HairShape = {
  behind: '',
  front: drawShape([
    [64, 88],
    [59, 74],
    [58, 58],
    [61, 40],
    [71, 25],
    [90, 16],
    [112, 14],
    [134, 22],
    [148, 39],
    [152, 62],
    [149, 83],
    [144, 88],
    [139, 90],
    [138, 104],
    [138, 104],
    [133.5, 98],
    [134, 82],
    [129, 67],
    [120, 57.5],
    [105, 53],
    [89, 53],
    [76, 58.5],
    [69, 67],
    [66.5, 78],
  ]),
  shine: drawShape([
    [66, 52],
    [70, 35],
    [84, 23],
    [102, 20],
    [92, 31],
    [83, 43],
    [75, 56],
  ]),
  darkStrands: [
    ...combThrough({
      guides: [
        [
          [67, 74],
          [62, 50],
          [82, 21],
        ],
        [
          [77, 58],
          [76, 38],
          [100, 16],
        ],
        [
          [91, 53.4],
          [95, 33],
          [118, 17],
        ],
        [
          [106, 53.6],
          [114, 36],
          [133, 24],
        ],
        [
          [120, 58],
          [130, 45],
          [143, 35],
        ],
        [
          [131, 72],
          [142, 60],
          [150, 53],
        ],
        [
          [137, 98],
          [146, 82],
          [150, 68],
        ],
      ],
      countBetween: 3,
      thickness: 2.2,
    }),
    // Where the front lifts off the forehead.
    {
      points: [
        [70, 65],
        [77, 58],
        [90, 53.4],
        [106, 53.6],
        [120, 58.4],
      ],
      thickness: 1.8,
      detail: 2,
    },
  ],
  lightStrands: combThrough({
    guides: [
      [
        [72, 58],
        [71, 40],
        [90, 21],
      ],
      [
        [86, 51],
        [88, 34],
        [110, 19],
      ],
      [
        [102, 50],
        [108, 36],
        [126, 25],
      ],
    ],
    countBetween: 3,
    thickness: 1.8,
  }),
}

// Falls in soft waves past the shoulders, parted on the right.
const waves: HairShape = {
  behind: drawShape([
    [104, 25],
    [70, 33],
    [53, 56],
    [46, 80],
    [50, 100],
    [40, 122],
    [46, 144],
    [35, 164],
    [46, 185],
    [76, 186],
    [92, 150],
    [128, 150],
    [138, 186],
    [166, 188],
    [177, 168],
    [166, 146],
    [171, 124],
    [159, 102],
    [162, 78],
    [152, 52],
    [132, 32],
  ]),
  front: [
    drawShape([
      [112, 48],
      [112, 48],
      [98, 59],
      [82, 66],
      [70, 77],
      [65, 91],
      [58, 105],
      [64, 119],
      [57, 133],
      [64, 147],
      [58, 162],
      [65, 178],
      [50, 185],
      [36, 169],
      [45, 146],
      [39, 124],
      [50, 101],
      [46, 80],
      [53, 55],
      [69, 34],
      [92, 24],
      [112, 26],
    ]),
    drawShape([
      [108, 48],
      [108, 48],
      [110, 25],
      [132, 31],
      [150, 49],
      [161, 76],
      [158, 100],
      [170, 123],
      [165, 145],
      [176, 167],
      [163, 185],
      [145, 183],
      [137, 166],
      [145, 149],
      [136, 133],
      [143, 115],
      [137, 98],
      [137, 82],
      [130, 66],
      [119, 55],
    ]),
    // Closes the parting on top of the head.
    drawShape([
      [104, 52],
      [98, 36],
      [106, 25],
      [122, 28],
      [122, 52],
      [112, 52],
    ]),
  ].join(''),
  shine: drawShape([
    [58, 68],
    [68, 44],
    [88, 31],
    [100, 31],
    [86, 45],
    [72, 60],
    [62, 84],
    [54, 100],
  ]),
  darkStrands: [
    ...combStrands({
      first: [
        [109, 48],
        [88, 60],
        [70, 76],
        [62, 97],
        [62, 118],
        [57, 134],
        [62, 150],
        [60, 176],
      ],
      last: [
        [106, 28],
        [78, 35],
        [57, 56],
        [50, 80],
        [53, 102],
        [43, 124],
        [48, 146],
        [41, 170],
      ],
      count: 10,
      thickness: 2.2,
    }),
    ...combStrands({
      first: [
        [112, 49],
        [128, 62],
        [138, 84],
        [139, 102],
        [145, 117],
        [139, 134],
        [147, 150],
        [142, 178],
      ],
      last: [
        [114, 27],
        [142, 40],
        [157, 70],
        [155, 98],
        [167, 122],
        [162, 144],
        [173, 166],
        [164, 182],
      ],
      count: 9,
      thickness: 2.2,
    }),
    {
      points: [
        [111, 49],
        [109, 38],
        [113, 27],
      ],
      thickness: 2.4,
      detail: 1,
      pressure: 0.3,
    },
  ],
  lightStrands: [
    ...combStrands({
      first: [
        [102, 47],
        [80, 58],
        [64, 78],
        [58, 100],
      ],
      last: [
        [98, 33],
        [72, 45],
        [56, 70],
        [53, 92],
      ],
      count: 6,
      thickness: 2,
    }),
    ...combStrands({
      first: [
        [122, 48],
        [139, 66],
        [147, 90],
        [152, 112],
      ],
      last: [
        [126, 40],
        [146, 58],
        [153, 86],
        [160, 116],
      ],
      count: 3,
      thickness: 1.7,
    }),
    ...combStrands({
      first: [
        [58, 118],
        [52, 134],
        [57, 150],
        [52, 168],
      ],
      last: [
        [50, 118],
        [46, 132],
        [52, 148],
        [45, 168],
      ],
      count: 3,
      thickness: 1.8,
    }),
  ],
}

// Swept back from a parting into a loose knot, with two strands that got away.
const bun: HairShape = {
  behind: drawShape([
    [111, 28],
    [109, 17],
    [115, 8],
    [127, 5],
    [139, 7.5],
    [147, 17],
    [144, 28],
    [136, 35],
    [122, 34],
  ]),
  front: [
    drawShape([
      [64.5, 92],
      [59, 78],
      [60, 56],
      [70, 38],
      [88, 28],
      [110, 25],
      [131, 31],
      [146, 46],
      [152, 66],
      [150, 84],
      [145, 92],
      [138, 92],
      [135.5, 78],
      [128, 65],
      [113, 56],
      [94, 51],
      [94, 51],
      [82, 56],
      [71, 66],
      [66.5, 78],
    ]),
  ].join(''),
  shine: drawShape([
    [70, 58],
    [72, 44],
    [86, 34],
    [102, 31],
    [96, 40],
    [84, 49],
    [76, 58],
  ]),
  darkStrands: [
    ...combThrough({
      guides: [
        [
          [63.6, 90],
          [60, 58],
          [98, 27],
        ],
        [
          [70, 68],
          [68, 47],
          [106, 27],
        ],
        [
          [82, 56],
          [82, 41],
          [112, 28],
        ],
        [
          [94, 51],
          [99, 40],
          [116, 29],
        ],
        [
          [113, 56],
          [117, 42],
          [122, 31],
        ],
        [
          [128, 65],
          [132, 47],
          [126, 33],
        ],
        [
          [137, 90],
          [144, 62],
          [130, 33],
        ],
        [
          [146, 90],
          [151, 64],
          [134, 34],
        ],
      ],
      countBetween: 4,
      thickness: 1.7,
    }),
    {
      points: [
        [94, 51],
        [100, 41],
        [116, 30],
      ],
      thickness: 2.4,
      detail: 1,
    },
    // The knot: hair wound around itself, not a snail.
    ...combStrands({
      first: [
        [113, 27],
        [115, 15],
        [128, 8],
        [140, 13],
      ],
      last: [
        [126, 32],
        [128, 23],
        [136, 20],
        [143, 21],
      ],
      count: 6,
      thickness: 1.8,
    }),
  ],
  lightStrands: [
    ...combStrands({
      first: [
        [88, 53],
        [92, 40],
        [108, 29],
      ],
      last: [
        [67, 72],
        [69, 46],
        [98, 29],
      ],
      count: 7,
      thickness: 1.7,
    }),
    {
      points: [
        [116, 20],
        [122, 11],
        [132, 9],
      ],
      thickness: 1.8,
      detail: 2,
    },
    ...combStrands({
      first: [
        [106, 53],
        [114, 43],
        [121, 34],
      ],
      last: [
        [126, 63],
        [129, 49],
        [124, 36],
      ],
      count: 3,
      thickness: 1.3,
    }),
  ],
}

// The loose strands lie over the face and the ear.
export const BUN_WISPS: readonly PenLine[] = [
  {
    points: [
      [78, 57],
      [66, 68],
      [60.5, 86],
      [63, 104],
      [60, 116],
    ],
    thickness: 3.6,
    detail: 1,
    pressure: 0.35,
  },
  {
    points: [
      [74, 60],
      [62.5, 74],
      [58, 92],
      [57, 106],
    ],
    thickness: 2,
    detail: 2,
  },
  {
    points: [
      [138, 82],
      [134, 98],
      [137, 114],
      [133, 128],
      [135, 138],
    ],
    thickness: 3.8,
    detail: 1,
    pressure: 0.4,
  },
  {
    points: [
      [142, 88],
      [146, 106],
      [142, 124],
      [146, 136],
    ],
    thickness: 2,
    detail: 2,
  },
]

// The first fine hairs, so a hairline is never a cut edge.
export const HAIRLINES: Partial<Record<InkHair, readonly PenLine[]>> = {
  bun: combThrough({
    guides: [
      [
        [68.4, 84],
        [64, 74],
      ],
      [
        [74.6, 67],
        [70, 58],
      ],
      [
        [86, 57.6],
        [84, 48],
      ],
      [
        [95, 54.6],
        [98, 46],
      ],
      [
        [111, 59.4],
        [115, 49],
      ],
      [
        [125, 68],
        [130, 57],
      ],
      [
        [133.4, 84],
        [140, 72],
      ],
    ],
    countBetween: 5,
    thickness: 0.8,
    shortening: 0.7,
  }),
  sideParting: combThrough({
    guides: [
      [
        [70, 73],
        [66, 62],
      ],
      [
        [80, 66],
        [76, 56],
      ],
      [
        [94, 67],
        [90, 56],
      ],
      [
        [110, 62],
        [106, 52],
      ],
    ],
    countBetween: 5,
    thickness: 0.95,
    shortening: 0.6,
  }),
  crop: combThrough({
    guides: [
      [
        [69, 74],
        [66, 62],
      ],
      [
        [76, 64],
        [76, 53],
      ],
      [
        [90, 64.6],
        [92, 53],
      ],
      [
        [106, 63],
        [108, 52],
      ],
      [
        [122, 65],
        [124, 54],
      ],
      [
        [131, 77],
        [137, 66],
      ],
    ],
    countBetween: 5,
    thickness: 1.1,
    shortening: 0.6,
  }),
}

const long: HairShape = {
  behind: drawShape([
    [100, 27],
    [68, 36],
    [53, 64],
    [50, 96],
    [46, 130],
    [42, 160],
    [52, 184],
    [76, 188],
    [92, 150],
    [128, 150],
    [134, 186],
    [160, 188],
    [170, 164],
    [162, 132],
    [157, 98],
    [153, 62],
    [132, 34],
  ]),
  front: [
    drawShape([
      [90, 50],
      [90, 50],
      [76, 61],
      [67, 76],
      [63, 94],
      [61.5, 116],
      [63, 136],
      [68, 156],
      [66, 176],
      [52, 180],
      [43, 160],
      [46, 132],
      [50, 98],
      [53, 66],
      [64, 40],
      [84, 28],
      [104, 28],
    ]),
    drawShape([
      [86, 50],
      [86, 50],
      [98, 27],
      [126, 30],
      [146, 48],
      [155, 78],
      [158, 108],
      [166, 140],
      [168, 166],
      [156, 184],
      [140, 180],
      [136, 160],
      [139, 138],
      [138, 116],
      [138, 96],
      [132, 78],
      [118, 63],
      [102, 55],
    ]),
    // Closes the parting on top of the head.
    drawShape([
      [82, 50],
      [80, 34],
      [94, 27],
      [110, 30],
      [106, 50],
      [94, 51],
    ]),
  ].join(''),
  shine: drawShape([
    [60, 70],
    [68, 46],
    [84, 34],
    [92, 34],
    [80, 48],
    [70, 66],
    [62, 96],
    [56, 110],
  ]),
  darkStrands: [
    ...combStrands({
      first: [
        [90, 46],
        [112, 54],
        [134, 76],
        [140, 110],
        [139, 146],
        [144, 176],
      ],
      last: [
        [96, 30],
        [132, 34],
        [150, 64],
        [156, 104],
        [164, 142],
        [162, 176],
      ],
      count: 11,
      thickness: 2.2,
    }),
    ...combStrands({
      first: [
        [86, 48],
        [70, 66],
        [62, 92],
        [59, 122],
        [64, 146],
        [62, 172],
      ],
      last: [
        [92, 31],
        [64, 44],
        [54, 72],
        [50, 108],
        [47, 142],
        [50, 172],
      ],
      count: 8,
      thickness: 2,
    }),
    {
      points: [
        [86, 51],
        [92, 40],
        [104, 29],
      ],
      thickness: 2.4,
      detail: 1,
      pressure: 0.3,
    },
  ],
  lightStrands: [
    ...combStrands({
      first: [
        [84, 47],
        [70, 60],
        [60, 88],
        [55, 118],
      ],
      last: [
        [86, 35],
        [68, 46],
        [58, 72],
        [52, 104],
      ],
      count: 5,
      thickness: 2,
    }),
    ...combStrands({
      first: [
        [104, 48],
        [124, 58],
        [139, 82],
        [145, 114],
      ],
      last: [
        [108, 38],
        [132, 48],
        [146, 74],
        [150, 106],
      ],
      count: 3,
      thickness: 1.6,
    }),
  ],
}

// To the chin, with a fringe.
const bob: HairShape = {
  behind: drawShape([
    [100, 26],
    [66, 36],
    [53, 62],
    [50, 100],
    [50, 132],
    [70, 142],
    [130, 144],
    [156, 138],
    [158, 104],
    [154, 62],
    [134, 34],
  ]),
  front: drawShape([
    [100, 25],
    [70, 33],
    [55, 56],
    [51, 88],
    [49, 116],
    [51, 133],
    [51, 133],
    [62, 135],
    [66, 122],
    [63, 106],
    [64, 88],
    [68, 75],
    [68, 75],
    [84, 73],
    [104, 71.5],
    [124, 73],
    [124, 73],
    [133, 88],
    [135, 108],
    [130, 128],
    [131, 141],
    [131, 141],
    [146, 143],
    [157, 135],
    [157, 135],
    [158, 104],
    [154, 62],
    [134, 33],
  ]),
  shine: drawShape([
    [58, 62],
    [68, 44],
    [84, 36],
    [104, 34],
    [92, 44],
    [76, 56],
    [66, 68],
    [58, 84],
  ]),
  darkStrands: [
    ...combStrands({
      first: [
        [98, 28],
        [80, 44],
        [70, 72],
      ],
      last: [
        [106, 27],
        [120, 44],
        [122, 72],
      ],
      count: 12,
      thickness: 1.8,
    }),
    ...combStrands({
      first: [
        [108, 27],
        [128, 48],
        [137, 82],
        [137, 112],
        [134, 140],
      ],
      last: [
        [114, 26],
        [146, 50],
        [155, 84],
        [156, 112],
        [154, 134],
      ],
      count: 7,
      thickness: 2.1,
    }),
    ...combStrands({
      first: [
        [92, 29],
        [72, 48],
        [62, 78],
        [60, 106],
        [61, 132],
      ],
      last: [
        [88, 28],
        [62, 46],
        [55, 76],
        [52, 106],
        [53, 130],
      ],
      count: 4,
      thickness: 1.9,
    }),
  ],
  lightStrands: combStrands({
    first: [
      [94, 32],
      [74, 48],
      [62, 74],
    ],
    last: [
      [104, 32],
      [94, 48],
      [88, 68],
    ],
    count: 6,
    thickness: 1.7,
  }),
}

const crop: HairShape = {
  behind: '',
  front: drawShape([
    [64, 88],
    [60, 74],
    [59, 58],
    [66, 41],
    [82, 30],
    [104, 26],
    [128, 31],
    [145, 46],
    [151, 66],
    [149, 84],
    [144, 88],
    [139, 90],
    [138, 104],
    [138, 104],
    [133.5, 98],
    [134, 82],
    [129, 68],
    [122, 61],
    [104, 59],
    [88, 61],
    [74, 60],
    [68, 68],
    [66.5, 78],
  ]),
  shine: drawShape([
    [66, 56],
    [74, 42],
    [90, 34],
    [106, 32],
    [98, 40],
    [84, 50],
    [74, 58],
  ]),
  darkStrands: [
    ...combStrands({
      first: [
        [72, 60],
        [70, 48],
        [82, 34],
      ],
      last: [
        [126, 62],
        [128, 46],
        [128, 34],
      ],
      count: 14,
      thickness: 2,
    }),
    ...combStrands({
      first: [
        [130, 66],
        [135, 52],
        [132, 38],
      ],
      last: [
        [137, 98],
        [147, 78],
        [148, 58],
      ],
      count: 7,
      thickness: 1.9,
    }),
  ],
  lightStrands: combStrands({
    first: [
      [74, 56],
      [76, 45],
      [90, 34],
    ],
    last: [
      [104, 56],
      [104, 44],
      [112, 32],
    ],
    count: 6,
    thickness: 1.6,
  }),
}

// Longer on top and combed over from a side parting.
const sideParting: HairShape = {
  behind: '',
  front: drawShape([
    [64, 86],
    [60, 70],
    [58, 52],
    [62, 36],
    [78, 24],
    [102, 19],
    [128, 25],
    [146, 42],
    [152, 66],
    [149, 84],
    [144, 88],
    [139, 90],
    [138, 106],
    [138, 106],
    [133.5, 99],
    [134, 82],
    [128, 66],
    [120, 56],
    [108, 60],
    [92, 64],
    [76, 63],
    [69, 68],
    [66.5, 76],
  ]),
  shine: drawShape([
    [64, 52],
    [70, 38],
    [86, 28],
    [104, 26],
    [94, 34],
    [80, 44],
    [72, 56],
  ]),
  darkStrands: [
    ...combStrands({
      first: [
        [121, 55],
        [100, 60],
        [80, 60],
        [68, 66],
      ],
      last: [
        [130, 32],
        [104, 22],
        [76, 28],
        [61, 48],
      ],
      count: 12,
      thickness: 2.2,
    }),
    ...combStrands({
      first: [
        [122, 56],
        [131, 68],
        [136, 88],
      ],
      last: [
        [132, 32],
        [148, 54],
        [149, 80],
      ],
      count: 8,
      thickness: 1.8,
    }),
    {
      points: [
        [120, 56],
        [127, 44],
        [130, 32],
      ],
      thickness: 2.2,
      detail: 1,
    },
  ],
  lightStrands: combStrands({
    first: [
      [112, 48],
      [94, 50],
      [76, 54],
    ],
    last: [
      [114, 30],
      [92, 30],
      [70, 42],
    ],
    count: 5,
    thickness: 1.9,
  }),
}

// A crown of hair around a bald head.
const thinning: HairShape = {
  behind: '',
  front: [
    drawShape([
      [142, 50],
      [150, 62],
      [152, 78],
      [149, 88],
      [143, 88],
      [139, 92],
      [138, 105],
      [138, 105],
      [133.5, 98],
      [135, 82],
      [138, 66],
    ]),
    drawShape([
      [64, 90],
      [60.4, 78],
      [61, 66],
      [65, 62],
      [66.6, 72],
      [66, 82],
    ]),
  ].join(''),
  shine: '',
  darkStrands: [
    ...combStrands({
      first: [
        [137, 98],
        [137, 82],
        [140, 60],
      ],
      last: [
        [149, 86],
        [151, 74],
        [146, 56],
      ],
      count: 6,
      thickness: 1.6,
    }),
    {
      points: [
        [64.6, 86],
        [62, 76],
        [64, 65],
      ],
      thickness: 1.5,
      detail: 2,
    },
  ],
  lightStrands: [
    {
      points: [
        [140, 90],
        [143, 76],
        [143, 58],
      ],
      thickness: 1.6,
      detail: 2,
    },
  ],
}

interface Curl {
  center: Point
  radius: number
}

const BIG_CURLS: readonly Curl[] = [
  { center: [59, 98], radius: 13 },
  { center: [53, 80], radius: 14 },
  { center: [55, 60], radius: 15 },
  { center: [66, 42], radius: 15 },
  { center: [83, 30], radius: 15 },
  { center: [103, 25], radius: 15.5 },
  { center: [124, 30], radius: 15.5 },
  { center: [142, 42], radius: 15 },
  { center: [153, 60], radius: 15 },
  { center: [157, 80], radius: 14.5 },
  { center: [153, 99], radius: 13.5 },
]

const FRONT_CURLS: readonly Curl[] = [
  { center: [70, 58], radius: 9 },
  { center: [82, 51], radius: 9.5 },
  { center: [97, 49], radius: 9.5 },
  { center: [112, 51], radius: 9.5 },
  { center: [126, 58], radius: 9.5 },
  { center: [137, 70], radius: 9 },
  { center: [143, 83], radius: 8 },
]

const SHORT_CURLS: readonly Curl[] = [
  { center: [66, 57], radius: 8 },
  { center: [72, 44], radius: 9 },
  { center: [85, 36], radius: 9.5 },
  { center: [101, 32], radius: 10 },
  { center: [117, 34], radius: 10 },
  { center: [131, 41], radius: 9.5 },
  { center: [140, 53], radius: 9 },
  { center: [81, 52], radius: 8.5 },
  { center: [96, 49], radius: 9 },
  { center: [111, 50], radius: 9 },
  { center: [124, 56], radius: 8.5 },
]

function drawCurls(curls: readonly Curl[]): string {
  const circles = curls.map(function drawCurl(curl) {
    return drawCircle(curl.center, curl.radius)
  })

  return circles.join('')
}

// Each lock is one turn of the pen, and each starts somewhere else.
function turnPenInCurls(
  curls: readonly Curl[],
  thickness: number,
  firstTurn: number,
): PenLine[] {
  const lines: PenLine[] = []

  for (const [place, curl] of curls.entries()) {
    const start = firstTurn + place * 1.9
    const points: Point[] = []

    for (const step of new Array(6).keys()) {
      const angle = start + step * 0.92
      const reach = curl.radius * (0.92 - step * 0.11)

      points.push([
        curl.center[0] + Math.cos(angle) * reach,
        curl.center[1] + Math.sin(angle) * reach,
      ])
    }

    let detail: PenLine['detail'] = 2

    if (place % 2 == 0) {
      detail = 1
    }

    lines.push({ points, thickness, detail, pressure: 0.35 })
  }

  return lines
}

const LOOSE_CURLS_BEHIND: readonly Curl[] = [
  { center: [68, 45], radius: 12 },
  { center: [83, 34], radius: 12.5 },
  { center: [101, 30], radius: 12.5 },
  { center: [119, 33], radius: 12.5 },
  { center: [134, 42], radius: 12.5 },
  { center: [146, 57], radius: 12.5 },
  { center: [152, 75], radius: 12.5 },
  { center: [155, 94], radius: 13 },
  { center: [156, 113], radius: 13 },
  { center: [153, 131], radius: 12.5 },
  { center: [145, 146], radius: 11.5 },
  { center: [57, 60], radius: 12 },
  { center: [51, 78], radius: 12 },
  { center: [49, 97], radius: 12.5 },
  { center: [48, 116], radius: 12.5 },
  { center: [52, 134], radius: 12 },
  { center: [61, 148], radius: 11 },
]

const LOOSE_CURLS_IN_FRONT: readonly Curl[] = [
  { center: [60, 80], radius: 6.5 },
  { center: [64, 67], radius: 7.5 },
  { center: [73, 57], radius: 8 },
  { center: [85, 51], radius: 8.5 },
  { center: [99, 49], radius: 8.5 },
  { center: [113, 52], radius: 8.5 },
  { center: [126, 59], radius: 8.5 },
  { center: [136, 71], radius: 8.5 },
  { center: [142, 86], radius: 8.5 },
  { center: [145, 102], radius: 9 },
  { center: [144, 118], radius: 8.5 },
]

// Loose curls down to the chin.
const curls: HairShape = {
  behind: [
    drawCurls(LOOSE_CURLS_BEHIND),
    drawShape([
      [100, 26],
      [136, 42],
      [154, 78],
      [154, 124],
      [140, 146],
      [64, 146],
      [50, 124],
      [52, 78],
      [66, 44],
    ]),
  ].join(''),
  front: [
    drawCurls(LOOSE_CURLS_IN_FRONT),
    drawShape([
      [60, 70],
      [64, 46],
      [84, 31],
      [112, 29],
      [136, 41],
      [150, 66],
      [153, 96],
      [150, 122],
      [143, 112],
      [140, 88],
      [130, 66],
      [112, 54],
      [90, 52],
      [72, 60],
    ]),
  ].join(''),
  shine: [
    drawCircle([68, 48], 7.5),
    drawCircle([83, 38], 8),
    drawCircle([52, 80], 6),
  ].join(''),
  darkStrands: [
    ...turnPenInCurls(LOOSE_CURLS_BEHIND, 2, 0.9),
    ...turnPenInCurls(LOOSE_CURLS_IN_FRONT, 1.9, 2.4),
  ],
  lightStrands: turnPenInCurls(
    [
      { center: [69, 48], radius: 9 },
      { center: [85, 38], radius: 9.5 },
      { center: [103, 36], radius: 9 },
      { center: [53, 80], radius: 8 },
      { center: [51, 100], radius: 8 },
      { center: [121, 42], radius: 8.5 },
    ],
    1.8,
    3.4,
  ),
}

const afro: HairShape = {
  behind: [
    drawCurls(BIG_CURLS),
    drawShape([
      [100, 24],
      [140, 40],
      [156, 76],
      [148, 108],
      [62, 108],
      [52, 80],
      [62, 44],
    ]),
  ].join(''),
  front: [
    drawCurls(FRONT_CURLS),
    drawShape([
      [66, 62],
      [68, 40],
      [100, 26],
      [134, 38],
      [148, 66],
      [148, 86],
      [139, 84],
      [130, 66],
      [112, 54],
      [90, 52],
    ]),
  ].join(''),
  shine: [
    drawCircle([68, 44], 9),
    drawCircle([84, 33], 9.5),
    drawCircle([57, 62], 7),
  ].join(''),
  darkStrands: [
    ...turnPenInCurls(BIG_CURLS, 2.2, 0.4),
    ...turnPenInCurls(FRONT_CURLS, 2.1, 2),
  ],
  lightStrands: turnPenInCurls(
    [
      { center: [70, 45], radius: 11 },
      { center: [88, 35], radius: 11 },
      { center: [108, 35], radius: 10 },
      { center: [57, 66], radius: 9 },
      { center: [128, 44], radius: 9 },
    ],
    1.9,
    3.4,
  ),
}

const shortCurls: HairShape = {
  behind: '',
  front: [
    drawCurls(SHORT_CURLS),
    drawShape([
      [66, 78],
      [61, 70],
      [62, 52],
      [84, 34],
      [118, 32],
      [142, 48],
      [150, 68],
      [149, 86],
      [139, 90],
      [138, 104],
      [138, 104],
      [133.5, 98],
      [134, 82],
      [128, 62],
      [104, 54],
      [78, 57],
      [69, 66],
    ]),
  ].join(''),
  shine: [drawCircle([74, 44], 6), drawCircle([87, 37], 6)].join(''),
  darkStrands: [
    ...turnPenInCurls(SHORT_CURLS, 1.9, 1),
    ...combStrands({
      first: [
        [132, 66],
        [137, 78],
        [137, 96],
      ],
      last: [
        [146, 58],
        [150, 70],
        [147, 84],
      ],
      count: 4,
      thickness: 1.2,
    }),
  ],
  lightStrands: turnPenInCurls(
    [
      { center: [75, 45], radius: 7 },
      { center: [89, 38], radius: 7 },
      { center: [106, 37], radius: 7 },
      { center: [121, 42], radius: 7 },
    ],
    1.5,
    3.6,
  ),
}

// Close to the skull, for under a cap.
const flat: HairShape = {
  behind: '',
  front: drawShape([
    [64, 84],
    [61, 72],
    [63, 56],
    [74, 40],
    [100, 31],
    [126, 36],
    [143, 50],
    [148.5, 68],
    [146, 86],
    [139, 90],
    [137.6, 102],
    [137.6, 102],
    [134, 96],
    [134, 80],
    [127, 66],
    [118, 60],
    [100, 58],
    [82, 59],
    [71, 66],
    [67, 76],
  ]),
  shine: drawShape([
    [70, 54],
    [80, 43],
    [96, 37],
    [108, 38],
    [96, 44],
    [84, 52],
  ]),
  darkStrands: combStrands({
    first: [
      [118, 60],
      [128, 66],
      [135, 82],
    ],
    last: [
      [128, 38],
      [143, 54],
      [147, 78],
    ],
    count: 5,
    thickness: 1.3,
  }),
  lightStrands: [],
}

// A few hairs outside the mass, so its edge is hair and not a cut.
export const FLYAWAYS: Partial<Record<InkHair, readonly PenLine[]>> = {
  bun: [
    {
      points: [
        [60, 70],
        [58, 56],
        [66, 40],
      ],
      thickness: 1.3,
      detail: 3,
    },
    {
      points: [
        [80, 31],
        [98, 23.6],
        [113, 24],
      ],
      thickness: 1.3,
      detail: 3,
    },
    {
      points: [
        [140, 40],
        [152, 52],
        [154.6, 70],
      ],
      thickness: 1.4,
      detail: 3,
    },
    {
      points: [
        [136, 10],
        [146, 6],
        [152, 9],
      ],
      thickness: 2,
      detail: 2,
    },
    {
      points: [
        [114, 14],
        [109, 6],
        [111, 1.5],
      ],
      thickness: 1.8,
      detail: 2,
    },
    {
      points: [
        [143, 26],
        [151, 27],
        [155, 33],
      ],
      thickness: 1.6,
      detail: 3,
    },
  ],
  crop: [
    {
      points: [
        [80, 34],
        [73, 33],
        [66, 36.5],
      ],
      thickness: 5,
      detail: 2,
      pressure: 0.3,
    },
    {
      points: [
        [94, 30],
        [86, 26.6],
        [77, 28],
      ],
      thickness: 5,
      detail: 2,
      pressure: 0.3,
    },
    {
      points: [
        [110, 29],
        [101, 24],
        [91, 24.4],
      ],
      thickness: 5,
      detail: 2,
      pressure: 0.3,
    },
  ],
  sideParting: [
    {
      points: [
        [76, 30],
        [66, 31],
        [57, 38],
      ],
      thickness: 5,
      detail: 2,
      pressure: 0.3,
    },
    {
      points: [
        [66, 40],
        [58, 45],
        [54.6, 54],
      ],
      thickness: 5,
      detail: 2,
      pressure: 0.3,
    },
  ],
  long: [
    {
      points: [
        [64, 40],
        [52, 60],
        [48.6, 92],
      ],
      thickness: 1.5,
      detail: 3,
    },
    {
      points: [
        [46, 130],
        [38, 156],
        [43, 178],
      ],
      thickness: 2.2,
      detail: 2,
    },
    {
      points: [
        [160, 122],
        [172, 148],
        [170, 176],
      ],
      thickness: 2.4,
      detail: 2,
    },
    {
      points: [
        [112, 26.6],
        [134, 33],
        [149, 52],
      ],
      thickness: 1.4,
      detail: 3,
    },
  ],
  bob: [
    {
      points: [
        [54, 100],
        [46, 122],
        [44, 134],
      ],
      thickness: 2.2,
      detail: 2,
    },
    {
      points: [
        [156, 104],
        [162, 124],
        [164, 137],
      ],
      thickness: 2.2,
      detail: 2,
    },
  ],
}

export const HAIR_SHAPES: Record<InkHair, HairShape> = {
  none: NO_HAIR,
  crop,
  sideParting,
  sweptBack,
  shortCurls,
  thinning,
  bob,
  curls,
  afro,
  bun,
  waves,
  long,
  flat,
}

interface BeardShape {
  mass: string
  strands: readonly PenLine[]
}

const MOUSTACHE_MASS = drawShape([
  [93, 118],
  [86, 118.6],
  [79, 122],
  [75.6, 128],
  [82, 126.6],
  [92.8, 123.4],
  [103, 125.6],
  [110.6, 127],
  [107, 121.4],
  [100, 118.4],
])

const moustacheStrands = combStrands({
  first: [
    [90, 119.6],
    [84, 121],
    [77.5, 126.4],
  ],
  last: [
    [96, 119.6],
    [102, 121],
    [109, 126.4],
  ],
  count: 6,
  thickness: 1.3,
})

export const BEARDS: Record<Exclude<FacialHair, 'none'>, BeardShape> = {
  long: {
    mass: drawShape([
      [139, 98],
      [134.5, 96],
      [131, 108],
      [124, 116],
      [114, 119.6],
      [104, 117.6],
      [92.6, 119],
      [80, 117.6],
      [71, 117],
      [66, 110],
      [62.4, 104],
      [63.4, 122],
      [67, 142],
      [74, 160],
      [85, 173],
      [97, 178],
      [109, 174],
      [122, 160],
      [133, 138],
      [138.6, 116],
    ]),
    strands: [
      ...combStrands({
        first: [
          [65.6, 112],
          [69, 142],
          [86, 170],
        ],
        last: [
          [88, 136],
          [91, 156],
          [96, 176],
        ],
        count: 9,
        thickness: 2,
      }),
      ...combStrands({
        first: [
          [98, 137],
          [99, 156],
          [99, 176],
        ],
        last: [
          [136, 104],
          [132, 136],
          [112, 169],
        ],
        count: 11,
        thickness: 2.1,
      }),
      ...moustacheStrands,
    ],
  },
  // Trimmed, but too thick for the skin to show.
  short: {
    mass: drawShape([
      [139, 98],
      [134.5, 96],
      [131.6, 109],
      [124.6, 118],
      [114, 121.4],
      [104, 118],
      [92.6, 119.2],
      [80, 118],
      [71.6, 118.6],
      [66, 111],
      [62.4, 104.6],
      [64.6, 119],
      [70.4, 132],
      [80, 145],
      [91, 151.6],
      [103, 151.4],
      [116, 145],
      [129, 132],
      [137.2, 115],
    ]),
    strands: [
      ...combThrough({
        guides: [
          [
            [65, 109],
            [68, 121],
            [74, 133],
          ],
          [
            [75, 122],
            [79, 134],
            [86, 146],
          ],
          [
            [90, 137],
            [92, 144],
            [94, 151],
          ],
          [
            [105, 136],
            [106, 143],
            [106, 150],
          ],
          [
            [117, 122],
            [118, 132],
            [115, 144],
          ],
          [
            [128, 112],
            [128, 122],
            [124, 135],
          ],
          [
            [136, 99],
            [137, 109],
            [134, 122],
          ],
        ],
        countBetween: 4,
        thickness: 1.6,
      }),
      ...moustacheStrands,
    ],
  },
  stubble: {
    mass: drawShape([
      [139, 98],
      [134.5, 96],
      [132, 110],
      [125, 120],
      [114, 123],
      [104, 118.4],
      [92.6, 119.4],
      [80, 118.4],
      [72, 120],
      [66, 112],
      [62.4, 105],
      [65, 117],
      [71.4, 129],
      [80.6, 140.4],
      [91, 146.6],
      [102, 146.6],
      [114, 140.6],
      [127, 129.4],
      [136.4, 115],
    ]),
    strands: [
      ...combThrough({
        guides: [
          [
            [65, 107],
            [67, 117],
          ],
          [
            [71, 117],
            [75, 129],
          ],
          [
            [80, 126],
            [84, 139],
          ],
          [
            [91, 136],
            [92, 145.6],
          ],
          [
            [104, 135],
            [105, 145],
          ],
          [
            [115, 122],
            [115, 137],
          ],
          [
            [126, 115],
            [125, 129],
          ],
          [
            [136, 100],
            [135, 114],
          ],
        ],
        countBetween: 5,
        thickness: 1.3,
      }),
      ...moustacheStrands,
    ],
  },
  moustache: {
    mass: MOUSTACHE_MASS,
    strands: moustacheStrands,
  },
}
