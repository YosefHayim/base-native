import {
  box,
  circle,
  dot,
  fullCircle,
  type IconShape,
  line,
} from 'touchmade/parts/icon-shapes'

import type { ListSign } from './list-sign'
import {
  arriveFrom,
  draw,
  growFrom,
  shimmer,
  slide,
  tearOff,
  turn,
  wave,
} from './movements'

const calendarPage = [
  box({ x: 4, y: 5, width: 16, height: 15, corner: 3.5 }),
  line('M4 9.75h16M8.5 3v4M15.5 3v4'),
]

// Every whole screen is this phone with the one thing people do on it.
const phone = box({ x: 8.5, y: 3, width: 12, height: 18, corner: 3.5 })

// A seat from above, with its round back towards the screen.
function seat(x: number, y: number): IconShape {
  return line(`M${x} ${y + 4}v-2a2 2 0 0 1 4 0v2z`)
}

// The first 24 set the style of all others. Drawn on 24, with lines 1.5 thick,
// like the icons of the kit.
export const firstSigns: Record<string, ListSign> = {
  button: {
    still: [line('M3.5 12.25v1.5a4 4 0 0 0 4 4h9a4 4 0 0 0 4-4v-1.5')],
    // The short lines at the sides go down with it, or the base would show.
    moving: [
      line('M3.5 10v2.25M20.5 10v2.25'),
      box({ x: 3.5, y: 6, width: 17, height: 8, corner: 4 }),
    ],
    movement: slide({ y: 2.25 }),
    isInFront: true,
  },
  switch: {
    still: [box({ x: 3, y: 6.5, width: 18, height: 11, corner: 5.5 })],
    moving: [circle(15.5, 12, 2.75)],
    movement: slide({ x: -7 }),
  },
  slider: {
    still: [line('M3 12h18')],
    moving: [circle(9, 12, 3.75)],
    movement: slide({ x: 6 }),
    isInFront: true,
  },
  dial: {
    still: [line('M5.8 18.7a8.75 8.75 0 1 1 12.4 0')],
    moving: [circle(12, 12.5, 4.75), line('M13.2 11.3l2-2')],
    movement: turn(-95, { x: 12, y: 12.5 }),
  },
  'tape-measure': {
    still: [
      line('M3 15.5v-5.25a6.25 6.25 0 0 1 12.5 0v7.25H5a2 2 0 0 1-2-2z'),
      circle(9.25, 11, 2.5),
    ],
    moving: [line('M15.5 17.5h5.75v3')],
    movement: draw,
  },
  calendar: {
    still: calendarPage,
    moving: [
      dot(8.25, 13.25),
      dot(12, 13.25),
      dot(15.75, 13.25),
      dot(8.25, 16.5),
      dot(12, 16.5),
      dot(15.75, 16.5),
    ],
    movement: arriveFrom({ x: 3 }),
  },
  'date-picker': {
    still: calendarPage,
    moving: [circle(14.75, 14.9, 2)],
    movement: slide({ x: -5.5 }),
  },
  'day-ring': {
    // A clock with two ends to drag: going to bed and waking up.
    still: [circle(11.5, 12.5, 7.75), line('M11.5 9v3.5h2.75')],
    moving: [circle(7.25, 6, 2.5), circle(18.5, 15.75, 2.5)],
    movement: turn(40, { x: 11.5, y: 12.5 }),
    isInFront: true,
  },
  tabs: {
    still: [
      box({ x: 2.75, y: 12.5, width: 18.5, height: 7.5, corner: 3 }),
      line('M14 6.75h2.5M19 6.75h2'),
    ],
    moving: [box({ x: 2.75, y: 4, width: 8, height: 5.5, corner: 2.75 })],
    movement: slide({ x: 10.5 }),
    isInFront: true,
  },
  dialog: {
    moving: [
      box({ x: 4, y: 4, width: 16, height: 16, corner: 3.5 }),
      line('M8 9.25h8'),
      line('M4 14.5h16M12 14.5V20'),
    ],
    movement: growFrom({ x: 12, y: 12 }),
  },
  sheet: {
    still: [box({ x: 4.5, y: 3, width: 15, height: 18, corner: 3.75 })],
    moving: [
      box({ x: 7.5, y: 13, width: 9, height: 5, corner: 1.75 }),
      line('M12 10V6.5M10 8l2-2 2 2'),
    ],
    movement: arriveFrom({ y: 3.5 }),
  },
  'step-tray': {
    still: [
      box({ x: 3.5, y: 9.5, width: 17, height: 11, corner: 3.5 }),
      line('M7 16.75h10'),
    ],
    moving: [line('M6 6.25h12M8.5 3.25h7')],
    movement: arriveFrom({ y: 4 }),
  },
  tooltip: {
    still: [line('M7.5 20.5h9')],
    moving: [
      line(
        'M6.75 3.5h10.5a3 3 0 0 1 3 3V10a3 3 0 0 1-3 3H14.5L12 16l-2.5-3H6.75a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3z',
      ),
      line('M8 8.25h8'),
    ],
    movement: growFrom({ x: 12, y: 16 }),
  },
  toast: {
    moving: [
      box({ x: 3, y: 7, width: 18, height: 10, corner: 3.5 }),
      line('M6.5 12.1L8 13.6l2.75-3M14 12h3.5'),
    ],
    movement: arriveFrom({ y: 7 }),
  },
  'tear-ticket': {
    still: [
      line(
        'M13 18.25a2 2 0 0 1 2-2M15 7.75a2 2 0 0 1-2-2H6.5a3 3 0 0 0-3 3v6.5a3 3 0 0 0 3 3H13',
      ),
    ],
    moving: [
      line(
        'M15 16.25a2 2 0 0 1 2 2h.5a3 3 0 0 0 3-3v-6.5a3 3 0 0 0-3-3H17a2 2 0 0 1-2 2',
      ),
      line('M15 10.75v2.5'),
    ],
    movement: tearOff(14, { x: 2 }),
  },
  'scratch-card': {
    still: [
      box({ x: 3.5, y: 4.5, width: 17, height: 13, corner: 3.5 }),
      line('M9.5 7l1 2.75 2.75 1-2.75 1-1 2.75-1-2.75-2.75-1 2.75-1z'),
    ],
    moving: [circle(16.75, 16.5, 4)],
    movement: slide({ x: -8, y: -5 }),
    isInFront: true,
  },
  confetti: {
    still: [line('M4 20l4.3-11 6.7 6.7z')],
    moving: [
      line('M12.25 8.25c-.25-2 .25-3.5 1.75-4.75'),
      line('M15.75 11.75c2 .25 3.5-.25 4.75-1.75'),
      dot(17.5, 6.5),
      dot(9, 4.5),
      dot(19.5, 15),
    ],
    movement: growFrom({ x: 10, y: 14 }, 0.35),
  },
  'seat-map': {
    still: [
      line('M4.5 5.75c5-2 10-2 15 0'),
      seat(4, 9.25),
      seat(10, 9.25),
      seat(16, 9.25),
      seat(4, 16),
      seat(16, 16),
    ],
    moving: [seat(10, 16)],
    movement: growFrom({ x: 12, y: 18 }, 0.2),
  },
  message: {
    moving: [
      line(
        'M7.5 4.5h9A3.5 3.5 0 0 1 20 8v5a3.5 3.5 0 0 1-3.5 3.5H12L7.5 20v-3.5A3.5 3.5 0 0 1 4 13V8a3.5 3.5 0 0 1 3.5-3.5z',
      ),
      line('M8 8.75h8M8 12.25h5'),
    ],
    movement: growFrom({ x: 7.5, y: 20 }),
  },
  'voice-orb': {
    still: [fullCircle],
    moving: [
      line('M8.25 11v2'),
      line('M12 8.25v7.5'),
      line('M15.75 10.25v3.5'),
    ],
    movement: wave,
  },
  avatar: {
    still: [
      fullCircle,
      line('M6.5 18.35c.9-2.5 2.8-3.85 5.5-3.85s4.6 1.35 5.5 3.85'),
    ],
    moving: [circle(12, 9.75, 2.75)],
    movement: slide({ y: -1.5 }),
  },
  chart: {
    still: [line('M4 4v12.5A3.5 3.5 0 0 0 7.5 20H20')],
    moving: [line('M8 14.5l3.25-4.25 3.25 2.5L19.5 6')],
    movement: draw,
  },
  table: {
    still: [box({ x: 3.5, y: 4.5, width: 17, height: 15, corner: 3.5 })],
    moving: [line('M3.5 9.5h17'), line('M9.5 9.5v10'), line('M3.5 14.5h17')],
    movement: draw,
  },
  skeleton: {
    moving: [
      circle(6.5, 6.5, 3.25),
      box({ x: 12.75, y: 4.5, width: 8, height: 4, corner: 2 }),
      box({ x: 3.25, y: 12.5, width: 17.5, height: 3.5, corner: 1.75 }),
      box({ x: 3.25, y: 18, width: 10.5, height: 3.25, corner: 1.625 }),
    ],
    movement: shimmer,
  },
  'sign-in-screen': {
    still: [phone],
    moving: [line('M3 12h11.5M11.25 8.75L14.5 12l-3.25 3.25')],
    movement: slide({ x: -3 }),
  },
}
