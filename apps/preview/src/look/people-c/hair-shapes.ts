import {
  combStrands,
  combThrough,
  drawCircle,
  drawShape,
  type PenLine,
  type Point,
} from './pen'

export interface HairShape {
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

// Swept back from a parting into a loose knot, with two strands that got away.
const knot: HairShape = {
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
export const KNOT_WISPS: readonly PenLine[] = [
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
export const HAIRLINES: Partial<Record<HairStyleName, readonly PenLine[]>> = {
  knot: combThrough({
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
    countBetween: 8,
    thickness: 0.75,
  }),
  sweep: combThrough({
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
    countBetween: 6,
    thickness: 0.95,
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
const sweep: HairShape = {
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
const ring: HairShape = {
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

const curls: HairShape = {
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

// Cut close, only a tone on the skull and an edge.
const shaved: HairShape = {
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
export const FLYAWAYS: Partial<Record<HairStyleName, readonly PenLine[]>> = {
  knot: [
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
  sweep: [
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

export const HAIR_SHAPES = {
  none: NO_HAIR,
  knot,
  long,
  bob,
  crop,
  sweep,
  ring,
  curls,
  shortCurls,
  shaved,
} satisfies Record<string, HairShape>

export type HairStyleName = keyof typeof HAIR_SHAPES

export interface BeardShape {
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

export const BEARDS = {
  full: {
    mass: [
      drawShape([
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
        [64.4, 120],
        [70, 136],
        [80, 150],
        [92, 157],
        [104, 156],
        [118, 149],
        [131, 134],
        [138, 116],
      ]),
    ].join(''),
    strands: [
      ...combStrands({
        first: [
          [66, 112],
          [71, 132],
          [84, 150],
        ],
        last: [
          [88, 136],
          [91, 146],
          [94, 155],
        ],
        count: 7,
        thickness: 1.8,
      }),
      ...combStrands({
        first: [
          [98, 136],
          [98, 146],
          [98, 155],
        ],
        last: [
          [136, 104],
          [132, 126],
          [114, 148],
        ],
        count: 10,
        thickness: 1.9,
      }),
      ...moustacheStrands,
    ],
  },
  short: {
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
} satisfies Record<string, BeardShape>

export type BeardName = keyof typeof BEARDS

export function readHair(style: HairStyleName): HairShape {
  return HAIR_SHAPES[style]
}

export function readBeard(beard: BeardName): BeardShape {
  return BEARDS[beard]
}
