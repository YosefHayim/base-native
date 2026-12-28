import type {
  Brows,
  Expression,
  EyeShape,
  FaceShape,
  Nose,
} from './people-description'
import { combStrands, type PenLine, type Point } from './people-ink-pen'

// Everybody sits on a sheet of 200 by 200, turned a little to the window on the
// left, so the light falls on one side of the face and the other side lies in a
// quiet shade.

// From the ear on the right, along the jaw, up to the far temple.
const JAWS: Record<FaceShape, readonly Point[]> = {
  oval: [
    [139, 100],
    [135, 114],
    [126, 127],
    [113, 138],
    [101, 144],
    [91, 144],
    [81, 138],
    [71.5, 127],
    [65, 114],
    [62, 102],
  ],
  round: [
    [140, 100],
    [138.4, 115],
    [131, 128.6],
    [117.4, 137.6],
    [102.6, 141.8],
    [89.6, 141.6],
    [77, 136],
    [67.4, 126],
    [61.8, 113.6],
    [60.8, 102],
  ],
  square: [
    [140.5, 100],
    [139.4, 117],
    [134, 131.6],
    [122, 141.6],
    [107, 147.4],
    [88.6, 147],
    [76.4, 141.4],
    [67.4, 130],
    [63, 116],
    [61.6, 102],
  ],
  long: [
    [137.6, 100],
    [133, 117],
    [124, 133],
    [113, 145.4],
    [103, 151.6],
    [91.6, 151.4],
    [82.4, 144.4],
    [72.6, 131],
    [65.6, 116],
    [62.4, 102],
  ],
}

// From the far temple over the top of the head and back to the ear.
const SKULL: readonly Point[] = [
  [64.5, 92],
  [62.5, 82],
  [63, 68],
  [68, 52],
  [80, 40],
  [100, 34],
  [122, 37],
  [138, 48],
  [146, 66],
  [144, 86],
]

// Where the shade begins: along the forehead, under the cheekbone, to the chin.
const SHADE_EDGE: readonly Point[] = [
  [102, 145],
  [105, 138],
  [113, 128],
  [118, 115],
  [126.6, 104],
  [129, 95],
  [126, 86],
  [119, 74],
  [117, 60],
  [112, 40],
]

export function readHead(faceShape: FaceShape): readonly Point[] {
  return [...JAWS[faceShape], ...SKULL]
}

export function readFaceShade(faceShape: FaceShape): readonly Point[] {
  const shadedJaw = JAWS[faceShape].slice(0, 5)
  const shadedSkull = SKULL.slice(6)

  return [...shadedSkull, ...shadedJaw, ...SHADE_EDGE]
}

export function readJawLines(faceShape: FaceShape): PenLine[] {
  const jawPoints = JAWS[faceShape]

  return [
    { points: jawPoints, thickness: 2.2, detail: 1, pressure: 0.34 },
    // The lit side has almost no line.
    {
      points: [...jawPoints.slice(-3), ...SKULL.slice(0, 3)],
      thickness: 1.2,
      detail: 2,
      pressure: 0.35,
    },
  ]
}

export const EAR: readonly Point[] = [
  [137, 92],
  [141, 86],
  [147.5, 87],
  [149.5, 95],
  [146.5, 104],
  [141.5, 111],
  [136.5, 109],
]

export const EAR_LINES: readonly PenLine[] = [
  {
    points: [
      [139, 88],
      [144.5, 85.5],
      [149.5, 90],
      [148.5, 100],
      [143, 110],
      [138, 110],
    ],
    thickness: 2,
    detail: 1,
  },
  {
    points: [
      [140, 93],
      [145, 91.5],
      [145.5, 97],
      [141, 103],
    ],
    thickness: 1.4,
    detail: 3,
  },
]

export const NECK: readonly Point[] = [
  [92, 132],
  [92, 132],
  [88, 146],
  [87, 156],
  [83, 165],
  [72, 172],
  [96, 190],
  [128, 188],
  [148, 170],
  [135.4, 160],
  [133.4, 146],
  [133.4, 118],
  [133.4, 118],
]

// Short strokes of the pen where the light does not reach.
export const HATCHES: readonly PenLine[] = [
  ...combStrands({
    first: [
      [127, 101],
      [132.4, 99.4],
      [138, 96],
    ],
    last: [
      [107, 141],
      [114, 137.4],
      [121, 130.6],
    ],
    count: 14,
    thickness: 0.9,
  }),
  ...combStrands({
    first: [
      [94, 148],
      [112, 151],
      [132, 141],
    ],
    last: [
      [106, 162],
      [122, 164],
      [135, 158],
    ],
    count: 8,
    thickness: 1.2,
  }),
]

// The head throws its shadow on the neck.
export const NECK_SHADE: readonly Point[] = [
  [92, 134],
  [92, 134],
  [88, 148],
  [98, 158],
  [115, 160],
  [121, 172],
  [128, 180],
  [146, 170],
  [135.4, 160],
  [133.4, 146],
  [133.4, 118],
  [133.4, 118],
]

export const NECK_LINES: readonly PenLine[] = [
  {
    points: [
      [88.6, 144],
      [87.4, 154],
      [83.5, 164.5],
      [76, 170],
    ],
    thickness: 1.5,
    detail: 2,
  },
  {
    points: [
      [133.4, 122],
      [133.4, 142],
      [135, 158],
      [144, 168],
    ],
    thickness: 2,
    detail: 1,
  },
]

// The eye socket next to the nose, the side of the nose, under the lower lip.
export const FACE_WASHES: readonly (readonly Point[])[] = [
  [
    [97, 84],
    [96, 92],
    [98, 101],
    [101.5, 109],
    [102, 115],
    [96, 117.5],
    [90, 117],
    [93.5, 112],
    [94, 102],
    [92.5, 92],
  ],
  [
    [86, 135],
    [92.5, 133.8],
    [100, 134.8],
    [98, 137.6],
    [92, 138.4],
    [87, 137.4],
  ],
]

export const SOCKET_WASHES: readonly (readonly Point[])[] = [
  [
    [70.5, 91],
    [75, 85.5],
    [83, 85.5],
    [88, 92],
    [80, 89.5],
  ],
  [
    [101, 92],
    [105, 85],
    [116, 84],
    [123.5, 91],
    [112, 88.5],
  ],
]

export const NOSES: Record<Nose, readonly PenLine[]> = {
  straight: [
    {
      points: [
        [85.5, 108.5],
        [83.8, 112.6],
        [86, 115.8],
        [90.5, 116.2],
        [94.5, 117.6],
        [98, 115.8],
      ],
      thickness: 2.1,
      detail: 1,
      pressure: 0.6,
    },
    {
      points: [
        [99.5, 109],
        [102.3, 112.5],
        [101, 116.3],
      ],
      thickness: 1.7,
      detail: 2,
    },
  ],
  long: [
    {
      points: [
        [84.5, 107],
        [81.4, 112],
        [84, 116.4],
        [90.5, 116.8],
        [95, 119.4],
        [99.5, 117.2],
      ],
      thickness: 2.3,
      detail: 1,
      pressure: 0.6,
    },
    {
      points: [
        [100.5, 108.5],
        [104, 113],
        [102, 117.8],
      ],
      thickness: 1.9,
      detail: 2,
    },
    {
      points: [
        [89.8, 93],
        [87, 99],
        [84.6, 105.4],
      ],
      thickness: 1.3,
      detail: 2,
    },
  ],
  round: [
    {
      points: [
        [84.5, 110],
        [83.5, 114],
        [87, 116.8],
        [91.5, 116.6],
        [96, 118.2],
        [100, 116.2],
      ],
      thickness: 2.2,
      detail: 1,
      pressure: 0.55,
    },
    {
      points: [
        [101, 108.5],
        [105, 112.5],
        [103, 117],
      ],
      thickness: 1.9,
      detail: 2,
    },
  ],
}

interface EyeLid {
  // How much of the upper half of the eye the lid leaves open.
  openness: number
  // How far the outer corner lies above the inner one.
  outerRise: number
}

const EYE_LIDS: Record<EyeShape, EyeLid> = {
  open: { openness: 1, outerRise: 0 },
  calm: { openness: 0.66, outerRise: -0.5 },
  almond: { openness: 0.8, outerRise: 1.9 },
}

const NOSE_BRIDGE = 95
const EYE_LINE = 95
const FAR_EYE_CENTER = 79
const NEAR_EYE_CENTER = 112
const HALF_EYE_WIDTH = 9

// Everything is drawn for an open eye, and then follows the lid of this one.
export function fitToEye(
  points: readonly Point[],
  eyeShape: EyeShape,
): readonly Point[] {
  const lid = EYE_LIDS[eyeShape]

  return points.map(function followLid([across, down]): Point {
    let outward = (across - NEAR_EYE_CENTER) / HALF_EYE_WIDTH

    if (across < NOSE_BRIDGE) {
      outward = (FAR_EYE_CENTER - across) / HALF_EYE_WIDTH
    }

    const rise = Math.max(0, outward) * lid.outerRise
    let loweredTo = down

    if (down < EYE_LINE) {
      loweredTo = EYE_LINE - (EYE_LINE - down) * lid.openness
    }

    return [across, loweredTo - rise]
  })
}

export interface EyeDrawing {
  white: readonly Point[]
  iris: Point
  irisRadius: number
  upperLid: PenLine
  fold: PenLine
  lowerLid: PenLine
}

export const FAR_EYE: EyeDrawing = {
  white: [
    [87, 95.4],
    [87, 95.4],
    [83.8, 91.4],
    [78.6, 89.8],
    [73.8, 91.4],
    [71, 94.6],
    [71, 94.6],
    [74.5, 96.8],
    [79.5, 97.6],
    [84, 97],
  ],
  iris: [78.6, 93.4],
  irisRadius: 4.4,
  upperLid: {
    points: [
      [87.4, 95.8],
      [84, 91.2],
      [78.6, 89.2],
      [73, 91],
      [69.4, 94.8],
    ],
    thickness: 2.8,
    detail: 1,
    pressure: 0.6,
  },
  fold: {
    points: [
      [86, 88.8],
      [79.5, 85],
      [71.5, 87.6],
    ],
    thickness: 1.2,
    detail: 2,
  },
  lowerLid: {
    points: [
      [84.5, 97.6],
      [79.5, 98.6],
      [72.5, 96.4],
    ],
    thickness: 1.1,
    detail: 2,
  },
}

export const NEAR_EYE: EyeDrawing = {
  white: [
    [103, 95.6],
    [103, 95.6],
    [106.6, 91.2],
    [112, 89.4],
    [117.6, 91],
    [121.4, 94.6],
    [121.4, 94.6],
    [117.6, 97],
    [112, 98],
    [107, 97.4],
  ],
  iris: [111.4, 93.3],
  irisRadius: 4.8,
  upperLid: {
    points: [
      [102.2, 96.2],
      [106, 91],
      [112, 88.7],
      [118.4, 90.4],
      [123.8, 94.4],
    ],
    thickness: 3,
    detail: 1,
    pressure: 0.62,
  },
  fold: {
    points: [
      [104, 88.4],
      [111.5, 84],
      [121.5, 87],
    ],
    thickness: 1.3,
    detail: 2,
  },
  lowerLid: {
    points: [
      [106.5, 98.2],
      [112.5, 99.2],
      [120, 96.4],
    ],
    thickness: 1.2,
    detail: 2,
  },
}

export const LASHES: readonly PenLine[] = [
  {
    points: [
      [73, 91.6],
      [70.6, 90.8],
      [69, 91.2],
    ],
    thickness: 1.5,
    detail: 2,
    pressure: 0.25,
  },
  {
    points: [
      [119.6, 91.6],
      [122.8, 90.2],
      [125.6, 90.4],
    ],
    thickness: 1.7,
    detail: 2,
    pressure: 0.25,
  },
]

export const CLOSED_LID_LINES: readonly PenLine[] = [
  {
    points: [
      [87, 95.4],
      [82.6, 97.6],
      [77.4, 97.8],
      [72.4, 96.2],
      [68.8, 93.8],
    ],
    thickness: 2.7,
    detail: 1,
    pressure: 0.6,
  },
  {
    points: [
      [102.6, 95.6],
      [107.4, 98],
      [113, 98.4],
      [119, 96.6],
      [124.2, 93.8],
    ],
    thickness: 2.9,
    detail: 1,
    pressure: 0.6,
  },
  {
    points: [
      [85.4, 90.6],
      [79, 88],
      [71.8, 89.6],
    ],
    thickness: 1.2,
    detail: 2,
  },
  {
    points: [
      [104.6, 90.4],
      [111.8, 87.4],
      [121, 89.2],
    ],
    thickness: 1.3,
    detail: 2,
  },
]

// Where the window touches the skin: the nose, the cheekbone, over the eye.
export const LIGHTS: readonly PenLine[] = [
  {
    points: [
      [91.4, 94],
      [89, 102],
      [87.6, 108],
    ],
    thickness: 2.4,
    detail: 3,
  },
  {
    points: [
      [86, 111.6],
      [87.6, 110.4],
      [89.4, 110.8],
    ],
    thickness: 2,
    detail: 3,
  },
  {
    points: [
      [66, 99],
      [70, 102.6],
      [76, 103],
    ],
    thickness: 2.6,
    detail: 3,
  },
  {
    points: [
      [104, 84.6],
      [111, 81.8],
      [119, 83.4],
    ],
    thickness: 1.8,
    detail: 3,
  },
  {
    points: [
      [86, 141],
      [91, 142],
      [97, 141.4],
    ],
    thickness: 2,
    detail: 3,
  },
]

export const BROWS: Record<Brows, readonly PenLine[]> = {
  soft: [
    {
      points: [
        [88, 82.6],
        [80, 78.6],
        [69.6, 82.4],
      ],
      thickness: 3.2,
      detail: 1,
      pressure: 0.34,
    },
    {
      points: [
        [101.4, 82.4],
        [111, 77.4],
        [124, 81.6],
      ],
      thickness: 3.5,
      detail: 1,
      pressure: 0.36,
    },
  ],
  full: [
    {
      points: [
        [89, 83.4],
        [79.5, 79],
        [68.6, 82],
      ],
      thickness: 5,
      detail: 1,
      pressure: 0.36,
    },
    {
      points: [
        [100.4, 83.2],
        [111.5, 78.2],
        [125.5, 82.2],
      ],
      thickness: 5.4,
      detail: 1,
      pressure: 0.38,
    },
  ],
  straight: [
    {
      points: [
        [88.4, 82.2],
        [79, 80.6],
        [68.8, 82],
      ],
      thickness: 4,
      detail: 1,
      pressure: 0.36,
    },
    {
      points: [
        [101, 82],
        [112, 80],
        [125, 81.4],
      ],
      thickness: 4.3,
      detail: 1,
      pressure: 0.38,
    },
  ],
}

interface MouthShape {
  upperLip: readonly Point[]
  lowerLip: readonly Point[]
  teeth?: readonly Point[]
  lines: readonly PenLine[]
}

const LOWER_LIP_SHADOW: PenLine = {
  points: [
    [86.5, 134.6],
    [92.6, 136],
    [99.5, 134.4],
  ],
  thickness: 1.5,
  detail: 2,
}

export const MOUTHS: Record<Expression, MouthShape> = {
  smile: {
    upperLip: [
      [79.5, 124.8],
      [79.5, 124.8],
      [86.5, 122.4],
      [90.2, 121.6],
      [92.6, 122.4],
      [95.4, 121.6],
      [100, 122.6],
      [107, 124.4],
      [107, 124.4],
      [100, 126.6],
      [92.6, 127.4],
      [86, 126.8],
    ],
    lowerLip: [
      [81.5, 125.8],
      [81.5, 125.8],
      [92.6, 127.2],
      [105, 125.4],
      [105, 125.4],
      [100, 131],
      [92.8, 132.8],
      [86, 131.2],
    ],
    lines: [
      {
        points: [
          [77.6, 123.2],
          [81.5, 125.8],
          [92.4, 127.4],
          [104.5, 125.6],
          [109, 122.6],
        ],
        thickness: 2.4,
        detail: 1,
        pressure: 0.56,
      },
      LOWER_LIP_SHADOW,
    ],
  },
  calm: {
    upperLip: [
      [80.5, 126.4],
      [80.5, 126.4],
      [87, 123.2],
      [90.2, 122.4],
      [92.6, 123.2],
      [95.4, 122.4],
      [100, 123.4],
      [106, 126.2],
      [106, 126.2],
      [99.5, 126.8],
      [92.6, 127.4],
      [86.5, 126.8],
    ],
    lowerLip: [
      [82, 126.8],
      [82, 126.8],
      [92.6, 127.2],
      [104.6, 126.6],
      [104.6, 126.6],
      [100, 131.6],
      [92.8, 133.2],
      [86.4, 131.8],
    ],
    lines: [
      {
        points: [
          [79.4, 126],
          [86.5, 126.8],
          [92.6, 127.6],
          [99.5, 126.8],
          [107.4, 125.6],
        ],
        thickness: 2.3,
        detail: 1,
      },
      LOWER_LIP_SHADOW,
    ],
  },
  // It shows the upper teeth.
  laugh: {
    upperLip: [
      [77.5, 123],
      [77.5, 123],
      [85.5, 121.4],
      [89.8, 120.6],
      [92.4, 121.4],
      [95.4, 120.6],
      [101, 121.4],
      [109, 122.6],
      [109, 122.6],
      [101, 124.4],
      [92.4, 125],
      [85, 124.4],
    ],
    lowerLip: [
      [79.5, 125],
      [79.5, 125],
      [85, 130],
      [92.6, 131.6],
      [101, 130],
      [107.2, 124.6],
      [107.2, 124.6],
      [102, 132.6],
      [92.8, 135.4],
      [84.4, 132.8],
    ],
    teeth: [
      [79, 124],
      [79, 124],
      [85, 124.4],
      [92.4, 125],
      [101, 124.4],
      [107.6, 123.6],
      [107.6, 123.6],
      [101.4, 129.8],
      [92.6, 131.6],
      [84.6, 129.8],
    ],
    lines: [
      {
        points: [
          [75.8, 121.4],
          [79.5, 124],
          [92.4, 125.2],
          [106.5, 123.4],
          [110.8, 120.4],
        ],
        thickness: 2.2,
        detail: 1,
      },
      {
        points: [
          [79.5, 124.6],
          [85, 130],
          [92.6, 131.8],
          [101, 130],
          [107.4, 124.2],
        ],
        thickness: 1.6,
        detail: 1,
      },
      {
        points: [
          [87, 137],
          [92.8, 138.2],
          [99.5, 136.8],
        ],
        thickness: 1.4,
        detail: 3,
      },
    ],
  },
}

// Lines that life drew: next to the nose, at the eyes, on the forehead.
export const AGE_LINES: readonly PenLine[] = [
  {
    points: [
      [105, 112.5],
      [110, 118],
      [112, 125],
    ],
    thickness: 1.7,
    detail: 1,
  },
  {
    points: [
      [79.5, 113.5],
      [76, 118],
      [74.5, 124],
    ],
    thickness: 1.3,
    detail: 2,
  },
  {
    points: [
      [125.6, 91.6],
      [128.6, 90],
      [131.6, 89.6],
    ],
    thickness: 1.1,
    detail: 3,
  },
  {
    points: [
      [125.4, 94.6],
      [128.6, 95],
      [131.4, 96.6],
    ],
    thickness: 1.1,
    detail: 3,
  },
  {
    points: [
      [106, 101.6],
      [112.5, 103.2],
      [119, 101],
    ],
    thickness: 1.2,
    detail: 2,
  },
  {
    points: [
      [75, 100.4],
      [79.5, 102],
      [84, 101.4],
    ],
    thickness: 1.1,
    detail: 3,
  },
  {
    points: [
      [78, 67.6],
      [92, 65.6],
      [110, 67],
    ],
    thickness: 1.1,
    detail: 3,
  },
  {
    points: [
      [82, 72.4],
      [94, 71],
      [107, 72],
    ],
    thickness: 1,
    detail: 3,
  },
]

export const FRECKLES: readonly Point[] = [
  [73, 104],
  [76.5, 106.4],
  [80, 104.4],
  [78, 109],
  [90, 105],
  [104.6, 105.4],
  [108.6, 107.8],
  [112.4, 105.2],
  [116, 108],
  [110.8, 111],
]
