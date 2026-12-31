import {
  box,
  circle,
  dot,
  fullCircle,
  type IconDrawings,
  line,
  straightLines,
} from './icon-shapes'

const personOnTheLeft = [
  circle(9.5, 8, 3.75),
  line('M3.5 19.5c.4-3.3 2.8-4.75 6-4.75s5.6 1.45 6 4.75'),
]
const chatBubble = line(
  'M7.5 4.5h9A3.5 3.5 0 0 1 20 8v5a3.5 3.5 0 0 1-3.5 3.5H12L7.5 20v-3.5A3.5 3.5 0 0 1 4 13V8a3.5 3.5 0 0 1 3.5-3.5z',
)

export const peopleIcons = {
  person: [
    circle(12, 8, 4),
    line('M4.5 20c.6-3.6 3.6-5.25 7.5-5.25s6.9 1.65 7.5 5.25'),
  ],
  people: [
    ...personOnTheLeft,
    line('M15.25 4.5a3.75 3.75 0 0 1 0 7M17.75 15.25c1.6.7 2.55 2.1 2.75 4.25'),
  ],
  'person-add': [...personOnTheLeft, line('M18.25 8.5v5M15.75 11h5')],
  chat: [chatBubble],
  comment: [chatBubble, line('M8 8.75h8M8 12.25h5')],
  mail: [
    box({ x: 3.5, y: 5.25, width: 17, height: 13.5, corner: 3.5 }),
    line('M4.7 7.25L12 13l7.3-5.75'),
  ],
  phone: [
    line(
      'M8.2 4H6a2 2 0 0 0-2 2.2C4.6 13.6 10.4 19.4 17.8 20a2 2 0 0 0 2.2-2v-2.2a2 2 0 0 0-1.5-1.9l-2.6-.7a2 2 0 0 0-2 .6l-.7.9a13 13 0 0 1-4-4l.9-.7a2 2 0 0 0 .6-2l-.7-2.5A2 2 0 0 0 8.2 4z',
    ),
  ],
  video: [
    box({ x: 3.5, y: 6, width: 11.5, height: 12, corner: 3.5 }),
    line('M15 10.7l5.5-3.2v9L15 13.3'),
  ],
  microphone: [
    box({ x: 9, y: 3.5, width: 6, height: 11, corner: 3 }),
    line('M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5'),
  ],
  at: [
    circle(12, 12, 3.5),
    line('M15.5 8.5V13a2.5 2.5 0 0 0 5 0v-1a8.5 8.5 0 1 0-3.4 6.8'),
  ],
  smile: [
    fullCircle,
    line('M8.25 14a4.35 4.35 0 0 0 7.5 0'),
    dot(9, 9.75),
    dot(15, 9.75),
  ],
  'thumb-up': [
    line(
      'M8 11l3.5-6.6a1 1 0 0 1 .9-.5c1.5 0 2.4 1.2 2.1 2.7L14 9.5h3.6a2.5 2.5 0 0 1 2.4 3L18.8 18a2.5 2.5 0 0 1-2.4 2H8z',
    ),
    line('M8 11H5.5A1.5 1.5 0 0 0 4 12.5v6A1.5 1.5 0 0 0 5.5 20H8'),
  ],
} satisfies IconDrawings

const speaker = line('M4 9.5h3.5l4.5-4v13l-4.5-4H4z')

export const mediaIcons = {
  camera: [
    line(
      'M4 10a2.5 2.5 0 0 1 2.5-2.5H8L9.5 5h5L16 7.5h1.5A2.5 2.5 0 0 1 20 10v6.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z',
    ),
    circle(12, 13, 3),
  ],
  picture: [
    box({ x: 4, y: 4, width: 16, height: 16, corner: 3.5 }),
    circle(9, 9, 1.75),
    line('M4.5 17.75l4.6-4.6a2 2 0 0 1 2.8 0l6.6 6.35'),
  ],
  play: [
    line(
      'M6.25 5.75v12.5a1.5 1.5 0 0 0 2.27 1.29l10.3-6.25a1.5 1.5 0 0 0 0-2.58L8.52 4.46a1.5 1.5 0 0 0-2.27 1.29z',
    ),
  ],
  pause: [
    box({ x: 5.5, y: 4.5, width: 4.5, height: 15, corner: 1.5 }),
    box({ x: 14, y: 4.5, width: 4.5, height: 15, corner: 1.5 }),
  ],
  stop: [box({ x: 5, y: 5, width: 14, height: 14, corner: 3 })],
  next: [
    line(
      'M5 6.75v10.5a1.5 1.5 0 0 0 2.3 1.26l8-5.25a1.5 1.5 0 0 0 0-2.52l-8-5.25A1.5 1.5 0 0 0 5 6.75zM19 5.25v13.5',
    ),
  ],
  previous: [
    line(
      'M19 6.75v10.5a1.5 1.5 0 0 1-2.3 1.26l-8-5.25a1.5 1.5 0 0 1 0-2.52l8-5.25A1.5 1.5 0 0 1 19 6.75zM5 5.25v13.5',
    ),
  ],
  volume: [
    speaker,
    line('M15 9.25a3.9 3.9 0 0 1 0 5.5M17.75 6.5a7.78 7.78 0 0 1 0 11'),
  ],
  'sound-wave': [
    straightLines(
      [
        [4, 10.5],
        [4, 13.5],
      ],
      [
        [8, 7.5],
        [8, 16.5],
      ],
      [
        [12, 4.5],
        [12, 19.5],
      ],
      [
        [16, 7.5],
        [16, 16.5],
      ],
      [
        [20, 10.5],
        [20, 13.5],
      ],
    ),
  ],
  mute: [speaker, line('M15.5 9.5l5 5M20.5 9.5l-5 5')],
  music: [
    circle(6.75, 17.25, 2.75),
    circle(16.75, 15.25, 2.75),
    line('M9.5 17.25V6l10-2v11.25'),
  ],
  headphones: [
    line('M4 15v-3a8 8 0 0 1 16 0v3'),
    box({ x: 4, y: 13.5, width: 4, height: 6.5, corner: 1.75 }),
    box({ x: 16, y: 13.5, width: 4, height: 6.5, corner: 1.75 }),
  ],
} satisfies IconDrawings

const filePage = line(
  'M13.5 3.5H8a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V9zM13.5 3.5V9H19',
)

export const fileIcons = {
  file: [filePage],
  'file-text': [filePage, line('M8.5 12.5h7M8.5 16H13')],
  folder: [
    line(
      'M3.5 8a3 3 0 0 1 3-3h2.8a2 2 0 0 1 1.5.7l1.7 1.8h5a3 3 0 0 1 3 3V16a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3z',
    ),
  ],
  cloud: [
    line(
      'M7.5 18.5a3.95 3.95 0 0 1-.4-7.85 4.8 4.8 0 0 1 9.5-.35 4.12 4.12 0 0 1-.2 8.2z',
    ),
  ],
  database: [
    line(
      'M5 6.5c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 6.5v11c0 1.7 3.1 3 7 3s7-1.3 7-3v-11M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3',
    ),
  ],
  code: [
    straightLines(
      [
        [8.5, 7],
        [3.5, 12],
        [8.5, 17],
      ],
      [
        [15.5, 7],
        [20.5, 12],
        [15.5, 17],
      ],
    ),
  ],
  terminal: [
    box({ x: 3.5, y: 4.75, width: 17, height: 14.5, corner: 3.5 }),
    line('M7.5 9.5L10 12l-2.5 2.5M13 14.5h3.5'),
  ],
  laptop: [
    box({ x: 5, y: 5, width: 14, height: 10.5, corner: 2.5 }),
    line('M3.5 19h17'),
  ],
  mobile: [
    box({ x: 6.5, y: 3.5, width: 11, height: 17, corner: 3 }),
    line('M11 17.25h2'),
  ],
  wifi: [
    line('M3.5 9.75a12 12 0 0 1 17 0M7 13.75a7.07 7.07 0 0 1 10 0'),
    dot(12, 18),
  ],
  battery: [
    box({ x: 3.5, y: 7, width: 14, height: 10, corner: 3 }),
    line('M20.5 10.5v3M7.25 10.75v2.5M10.5 10.75v2.5'),
  ],
  plug: [
    line('M8.5 3.5V8M15.5 3.5V8M5.5 8h13v2.5a6.5 6.5 0 0 1-13 0zM12 17v3.5'),
  ],
  key: [circle(8.25, 15.75, 4.25), line('M11.25 12.75l8.25-8.25M15.5 8.5l3 3')],
  fingerprint: [
    line('M5.5 15.5V11a6.5 6.5 0 0 1 13 0v2.5c0 1.4-.1 2.7-.3 4'),
    line(
      'M8.5 18.5c.35-1.5.5-3 .5-4.5v-3a3 3 0 0 1 6 0v2.5c0 2.4-.25 4.6-.8 6.75',
    ),
    line('M12 11v2.5c0 2.5-.35 4.75-1.05 6.9'),
  ],
} satisfies IconDrawings
