import {
  box,
  circle,
  crossingLine,
  dot,
  filledCircle,
  fullCircle,
  type IconDrawings,
  line,
  straightLines,
} from './icon-shapes'

// Icons made only of dots need bigger ones, or they look pale at 16 px.
function bigDot(cx: number, cy: number) {
  return filledCircle(cx, cy, 0.75)
}

export const navigationIcons = {
  'arrow-up': [
    straightLines(
      [
        [12, 19.5],
        [12, 4.5],
      ],
      [
        [6, 10.5],
        [12, 4.5],
        [18, 10.5],
      ],
    ),
  ],
  'arrow-down': [
    straightLines(
      [
        [12, 4.5],
        [12, 19.5],
      ],
      [
        [6, 13.5],
        [12, 19.5],
        [18, 13.5],
      ],
    ),
  ],
  'arrow-left': [
    straightLines(
      [
        [19.5, 12],
        [4.5, 12],
      ],
      [
        [10.5, 6],
        [4.5, 12],
        [10.5, 18],
      ],
    ),
  ],
  'arrow-right': [
    straightLines(
      [
        [4.5, 12],
        [19.5, 12],
      ],
      [
        [13.5, 6],
        [19.5, 12],
        [13.5, 18],
      ],
    ),
  ],
  'chevron-up': [
    straightLines([
      [6.25, 14.75],
      [12, 9],
      [17.75, 14.75],
    ]),
  ],
  'chevron-down': [
    straightLines([
      [6.25, 9.25],
      [12, 15],
      [17.75, 9.25],
    ]),
  ],
  'chevron-left': [
    straightLines([
      [14.75, 6.25],
      [9, 12],
      [14.75, 17.75],
    ]),
  ],
  'chevron-right': [
    straightLines([
      [9.25, 6.25],
      [15, 12],
      [9.25, 17.75],
    ]),
  ],
  menu: [
    straightLines(
      [
        [4, 7],
        [20, 7],
      ],
      [
        [4, 12],
        [20, 12],
      ],
      [
        [4, 17],
        [20, 17],
      ],
    ),
  ],
  home: [
    line(
      'M4.5 10.8L12 4.5l7.5 6.3v6.7a2.5 2.5 0 0 1-2.5 2.5H7a2.5 2.5 0 0 1-2.5-2.5zM12 20v-4.5',
    ),
  ],
  search: [circle(11, 11, 7), line('M16 16l4.25 4.25')],
  settings: [
    line('M4 8h4M13 8h7M4 16h7M16 16h4'),
    circle(10.5, 8, 2.5),
    circle(13.5, 16, 2.5),
  ],
  filter: [
    straightLines(
      [
        [4, 7],
        [20, 7],
      ],
      [
        [7, 12],
        [17, 12],
      ],
      [
        [10, 17],
        [14, 17],
      ],
    ),
  ],
  'external-link': [
    box({ x: 4, y: 4, width: 16, height: 16, corner: 3.5 }),
    line('M8.75 15.25l6.5-6.5M10 8.75h5.25V14'),
  ],
  grid: [
    box({ x: 4, y: 4, width: 6.5, height: 6.5, corner: 2 }),
    box({ x: 13.5, y: 4, width: 6.5, height: 6.5, corner: 2 }),
    box({ x: 4, y: 13.5, width: 6.5, height: 6.5, corner: 2 }),
    box({ x: 13.5, y: 13.5, width: 6.5, height: 6.5, corner: 2 }),
  ],
  list: [
    dot(4.75, 7),
    dot(4.75, 12),
    dot(4.75, 17),
    line('M9 7h11M9 12h11M9 17h11'),
  ],
  ellipsis: [bigDot(5.5, 12), bigDot(12, 12), bigDot(18.5, 12)],
  grip: [
    bigDot(9, 6),
    bigDot(9, 12),
    bigDot(9, 18),
    bigDot(15, 6),
    bigDot(15, 12),
    bigDot(15, 18),
  ],
} satisfies IconDrawings

export const actionIcons = {
  plus: [
    straightLines(
      [
        [4.5, 12],
        [19.5, 12],
      ],
      [
        [12, 4.5],
        [12, 19.5],
      ],
    ),
  ],
  minus: [
    straightLines([
      [4.5, 12],
      [19.5, 12],
    ]),
  ],
  edit: [
    line(
      'M4.5 19.5l1-4.2L16 4.8a2.26 2.26 0 0 1 3.2 3.2L8.7 18.5zM13.4 7.4l3.2 3.2',
    ),
  ],
  delete: [
    line('M4 7h16M9 7V5.5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2V7'),
    line('M6 7l.7 11.1a2.5 2.5 0 0 0 2.5 2.4h5.6a2.5 2.5 0 0 0 2.5-2.4L18 7'),
  ],
  copy: [
    box({ x: 8.5, y: 8.5, width: 11.5, height: 11.5, corner: 3 }),
    line('M15.5 8.5V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v5.5a3 3 0 0 0 3 3h1.5'),
  ],
  share: [
    circle(6.5, 12, 2.5),
    circle(17, 6, 2.5),
    circle(17, 18, 2.5),
    line('M8.67 10.76l6.16-3.52M8.67 13.24l6.16 3.52'),
  ],
  download: [
    straightLines(
      [
        [12, 4],
        [12, 15.5],
      ],
      [
        [7.5, 11],
        [12, 15.5],
        [16.5, 11],
      ],
      [
        [4.5, 20],
        [19.5, 20],
      ],
    ),
  ],
  upload: [
    straightLines(
      [
        [12, 15.5],
        [12, 4],
      ],
      [
        [7.5, 8.5],
        [12, 4],
        [16.5, 8.5],
      ],
      [
        [4.5, 20],
        [19.5, 20],
      ],
    ),
  ],
  send: [
    straightLines(
      [
        [20.5, 3.5],
        [3.5, 9.8],
        [10.5, 13.5],
        [14.2, 20.5],
        [20.5, 3.5],
      ],
      [
        [10.5, 13.5],
        [14.2, 9.8],
      ],
    ),
  ],
  save: [
    line(
      'M4 7.5A3.5 3.5 0 0 1 7.5 4h7.4a3 3 0 0 1 2.1.9L19.1 7a3 3 0 0 1 .9 2.1v7.4a3.5 3.5 0 0 1-3.5 3.5h-9A3.5 3.5 0 0 1 4 16.5z',
    ),
    line('M8 20v-6h8v6M8.5 4v4.5H14'),
  ],
  undo: [line('M8.5 4.5L4 9l4.5 4.5M4 9h10.5a5.25 5.25 0 0 1 0 10.5H8')],
  redo: [line('M15.5 4.5L20 9l-4.5 4.5M20 9H9.5a5.25 5.25 0 0 0 0 10.5H16')],
  refresh: [line('M19.5 4v5h-5M19.5 9a8 8 0 1 0 .5 3')],
  link: [
    line(
      'M10 7.5H8a4.5 4.5 0 0 0 0 9h2M14 7.5h2a4.5 4.5 0 0 1 0 9h-2M8.5 12h7',
    ),
  ],
  attach: [
    line(
      'M18.6 12.7l-5.3 5.3a5 5 0 0 1-7.07-7.07l6.19-6.18a3.25 3.25 0 0 1 4.6 4.6l-5.84 5.83a1.5 1.5 0 0 1-2.12-2.12l4.59-4.6',
    ),
  ],
  pin: [line('M8.5 4h7l-.75 6L18 13.25V15H6v-1.75L9.25 10zM12 15v5.5')],
  print: [
    line(
      'M7.5 16.5h-1a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v2.5a3 3 0 0 1-3 3h-1M7.5 8V4h9v4',
    ),
    box({ x: 7.5, y: 13, width: 9, height: 7, corner: 1 }),
  ],
  scan: [
    line('M4 8.5V7a3 3 0 0 1 3-3h1.5M15.5 4H17a3 3 0 0 1 3 3v1.5'),
    line('M20 15.5V17a3 3 0 0 1-3 3h-1.5M8.5 20H7a3 3 0 0 1-3-3v-1.5'),
    line('M7.5 12h9'),
  ],
  'log-in': [
    line('M13.5 4h3A3.5 3.5 0 0 1 20 7.5v9a3.5 3.5 0 0 1-3.5 3.5h-3'),
    line('M4 12h11M11 8l4 4-4 4'),
  ],
  'log-out': [
    line('M10.5 4h-3A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h3'),
    line('M9 12h11M16 8l4 4-4 4'),
  ],
} satisfies IconDrawings

const lockBox = box({ x: 5, y: 10.5, width: 14, height: 10, corner: 3 })
const eyeOutline = line(
  'M3.25 12C5 8 8.2 5.75 12 5.75S19 8 20.75 12C19 16 15.8 18.25 12 18.25S5 16 3.25 12z',
)
const bell = line('M6 16v-5.5a6 6 0 0 1 12 0V16M4 16h16M10.3 20h3.4')

export const stateIcons = {
  check: [
    straightLines([
      [4.25, 12.5],
      [9.25, 17.5],
      [19.5, 7.25],
    ]),
  ],
  close: [
    straightLines(
      [
        [6, 6],
        [18, 18],
      ],
      [
        [18, 6],
        [6, 18],
      ],
    ),
  ],
  'check-circle': [fullCircle, line('M8.25 12.25L11 15l5-5.25')],
  'close-circle': [fullCircle, line('M9.25 9.25l5.5 5.5M14.75 9.25l-5.5 5.5')],
  info: [fullCircle, line('M12 11.5V16'), dot(12, 8.25)],
  help: [
    fullCircle,
    line('M9.6 9.75a2.4 2.4 0 1 1 3.5 2.2c-.7.35-1.1.8-1.1 1.4'),
    dot(12, 16.25),
  ],
  warning: [
    line(
      'M9.9 5.2a2.4 2.4 0 0 1 4.2 0l6.1 11.2a2.4 2.4 0 0 1-2.1 3.6H5.9a2.4 2.4 0 0 1-2.1-3.6zM12 9.25v4',
    ),
    dot(12, 16.5),
  ],
  lock: [lockBox, line('M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5')],
  unlock: [lockBox, line('M8.5 10.5V7a3.5 3.5 0 0 1 6.8-1.2')],
  eye: [eyeOutline, circle(12, 12, 2.75)],
  'eye-off': [eyeOutline, crossingLine],
  shield: [line('M12 3.5l7 2.5v5.5c0 4.3-2.8 7.3-7 9-4.2-1.7-7-4.7-7-9V6z')],
  bell: [bell],
  'bell-off': [bell, crossingLine],
  star: [
    straightLines([
      [12, 3.75],
      [14.53, 9.27],
      [20.56, 9.97],
      [16.09, 14.08],
      [17.29, 20.03],
      [12, 17.05],
      [6.71, 20.03],
      [7.91, 14.08],
      [3.44, 9.97],
      [9.47, 9.27],
      [12, 3.75],
    ]),
  ],
  heart: [
    line(
      'M12 20c-5-3.7-8-6.8-8-10.4a4.3 4.3 0 0 1 8-2.3 4.3 4.3 0 0 1 8 2.3c0 3.6-3 6.7-8 10.4z',
    ),
  ],
  bookmark: [line('M6 7a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v13l-6-4.5L6 20z')],
  flag: [
    straightLines(
      [
        [5.5, 3.5],
        [5.5, 20.5],
      ],
      [
        [5.5, 5],
        [19, 5],
        [16, 9.25],
        [19, 13.5],
        [5.5, 13.5],
      ],
    ),
  ],
  spark: [
    line(
      'M12 3.25C13.58 9.48 14.52 10.42 20.75 12 14.52 13.58 13.58 14.52 12 20.75 10.42 14.52 9.48 13.58 3.25 12 9.48 10.42 10.42 9.48 12 3.25z',
    ),
  ],
  bolt: [
    straightLines([
      [13.25, 3.5],
      [5.25, 13.5],
      [11.25, 13.5],
      [10.25, 20.5],
      [18.5, 10.5],
      [12.5, 10.5],
      [13.25, 3.5],
    ]),
  ],
  dot: [filledCircle(12, 12, 4)],
} satisfies IconDrawings
