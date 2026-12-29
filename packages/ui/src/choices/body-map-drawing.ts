import {
  drawClosed,
  drawOpen,
  type Line,
  mirrorLine,
  turnLine,
} from './body-map-lines'

export type BodySide = 'front' | 'back'

// The figure stands on the middle line, 750 units high: seven and a half heads.
// Only the right half of the picture is written down, the left is its mirror.
export const FIGURE_BOX = { left: -170, top: -8, width: 340, height: 766 }

const HEAD_AND_NECK: Line = [
  [0, 0],
  [9, 0.9],
  [19.6, 5],
  [28.4, 13.6],
  [33.8, 26],
  [35.4, 40],
  [37.6, 42.6],
  [39.4, 48],
  [38.4, 57],
  [35.8, 64],
  [33.2, 68],
  [31, 77],
  [27, 86],
  [24.2, 94],
  [23.4, 103],
  [25.6, 113],
  [33, 122],
]

const OUTER_ARM: Line = [
  [48, 129.6],
  [66, 135.6],
  [82, 142.6],
  [94, 154],
  [101.4, 171],
  [104.8, 192],
  [107.6, 214],
  [111, 238],
  [115.4, 262],
  [120.4, 282],
  [127, 300],
  [132.4, 320],
  [135.8, 341],
  [138, 362],
  [139.6, 380],
]

const HAND: Line = [
  [142, 393],
  [146.6, 406],
  [150, 420],
  [152.6, 435],
  [155, 449],
  [155.4, 457],
  [153.2, 461],
  [150.6, 460],
  [150.8, 468],
  [148.8, 473.6],
  [145.6, 474.6],
  [143.4, 472],
  [142.8, 477],
  [140, 480.4],
  [137, 478.4],
  [135.6, 473.6],
  [133.6, 475],
  [130.6, 473],
  [129, 466],
  [128, 450],
  [126.6, 438],
  [124.4, 432.6],
  [122.6, 438],
  [120.6, 448],
  [117, 454],
  [113, 452.4],
  [111.8, 444],
  [113.2, 430],
  [116.4, 414],
  [119.8, 398],
]

const INNER_ARM: Line = [
  [120, 382],
  [115.6, 360],
  [109, 336],
  [102.8, 314],
  [98.6, 296],
  [95.4, 280],
  [91.4, 260],
  [87, 240],
  [82.6, 220],
  [79, 207],
  [75.6, 201],
]

const TORSO_AND_OUTER_LEG: Line = [
  [72.4, 204],
  [70.6, 214],
  [68.4, 234],
  [65, 258],
  [62.4, 280],
  [62, 298],
  [64, 316],
  [67.2, 335],
  [70.2, 354],
  [72, 376],
  [72, 400],
  [70.4, 430],
  [67, 462],
  [62.4, 492],
  [58.8, 514],
  [58, 530],
  [58.6, 546],
  [58.4, 562],
  [60.6, 584],
  [61.4, 606],
  [58.6, 634],
  [53.6, 662],
  [50, 684],
  [50, 697],
]

const FRONT_FOOT: Line = [
  [51, 710],
  [54, 721],
  [60, 732],
  [62.4, 741],
  [59, 747],
  [50, 749.4],
  [37, 750],
  [27.6, 749],
  [23, 744],
  [22.6, 733],
  [24, 718],
]

const BACK_FOOT: Line = [
  [50, 710],
  [50.6, 722],
  [52, 735],
  [50, 745],
  [43.4, 749.6],
  [32.6, 749.6],
  [25.6, 746],
  [23.6, 736],
  [24.4, 723],
]

const INNER_LEG: Line = [
  [23.8, 706],
  [23.6, 692],
  [20.6, 666],
  [16, 640],
  [12.4, 612],
  [12.6, 590],
  [15.8, 567],
  [16.4, 550],
  [15.4, 534],
  [14, 514],
  [10.6, 486],
  [7, 454],
  [4.4, 424],
  [3, 404],
  [0, 396],
]

const FINGERS: readonly Line[] = [
  [
    [150.6, 460],
    [148.8, 449],
    [145.6, 437],
  ],
  [
    [143.4, 472],
    [142, 456],
    [139.2, 439],
  ],
  [
    [135.6, 473.6],
    [135, 457],
    [132.8, 441],
  ],
]

const KNEECAP: Line = [
  [25.6, 533],
  [29, 542],
  [37, 546],
  [45, 542],
  [48.4, 533],
]

const TOES: readonly Line[] = [
  [
    [32.4, 748],
    [32.6, 741],
  ],
  [
    [40, 748],
    [40, 742],
  ],
  [
    [47, 748],
    [46.6, 742],
  ],
  [
    [53.6, 747],
    [52.8, 741],
  ],
]

const SHOULDER_BLADE: Line = [
  [21, 160],
  [22.6, 176],
  [27, 193],
  [35, 206],
]

const CALF_MIDDLE: Line = [
  [37, 596],
  [36.4, 622],
  [37, 644],
]

const BREASTBONE: Line = [
  [0, 160],
  [0, 206],
]

const NAVEL: Line = [
  [0, 289],
  [0, 294],
]

const UPPER_SPINE: Line = [
  [0, 146],
  [0, 248],
]

const LOWER_SPINE: Line = [
  [0, 276],
  [0, 326],
]

export const BODY_OUTLINES = {
  front: drawOutline(FRONT_FOOT),
  back: drawOutline(BACK_FOOT),
}

export const BODY_DETAILS = {
  front: [
    ...drawOnBothHalves([...FINGERS, KNEECAP, ...TOES]),
    drawOpen(BREASTBONE),
    drawOpen(NAVEL),
  ],
  back: [
    ...drawOnBothHalves([...FINGERS, SHOULDER_BLADE, CALF_MIDDLE]),
    drawOpen(UPPER_SPINE),
    drawOpen(LOWER_SPINE),
  ],
}

function drawOutline(foot: Line): string {
  const rightHalf = [
    ...HEAD_AND_NECK,
    ...OUTER_ARM,
    ...HAND,
    ...INNER_ARM,
    ...TORSO_AND_OUTER_LEG,
    ...foot,
    ...INNER_LEG,
  ]

  const leftHalf = turnLine(mirrorLine(rightHalf))

  return drawClosed([[...rightHalf, ...leftHalf]])
}

function drawOnBothHalves(lines: readonly Line[]): string[] {
  const bothHalves = [...lines, ...lines.map(mirrorLine)]

  return bothHalves.map(drawOpen)
}
