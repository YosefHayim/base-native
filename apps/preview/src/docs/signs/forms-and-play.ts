import {
  box,
  circle,
  crossingLine,
  dot,
  fullCircle,
  line,
} from 'touchmade/parts/icon-shapes'
import { readKitShapes } from './kit-shapes'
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

const MIDDLE = { x: 12, y: 12 }

const field = box({ x: 2.75, y: 6.5, width: 18.5, height: 11, corner: 3.5 })

const tallField = box({
  x: 2.75,
  y: 4.5,
  width: 18.5,
  height: 15,
  corner: 3.5,
})

// List 2: forms, feedback, play, icons and media.
export const formsAndPlaySigns: Record<string, ListSign> = {
  'text-field': {
    still: [field],
    moving: [line('M6.25 9.25h3.5M8 9.25v5.5M6.25 14.75h3.5')],
    movement: shimmer,
  },
  textarea: {
    still: [
      box({ x: 3.5, y: 4, width: 17, height: 16, corner: 3 }),
      line('M17.25 14.25l-3 3'),
    ],
    moving: [line('M7 8.25h10'), line('M7 11.75h5')],
    movement: draw,
  },
  'search-bar': {
    still: [box({ x: 2.75, y: 6.5, width: 18.5, height: 11, corner: 5.5 })],
    moving: [circle(8.25, 11.5, 2.5), line('M10 13.25l2 2')],
    movement: slide({ x: 6 }),
  },
  checkbox: {
    still: [box({ x: 4, y: 4, width: 16, height: 16, corner: 4 })],
    moving: [line('M8 12.25L10.75 15 16.25 9.25')],
    movement: draw,
  },
  'radio-group': {
    still: [
      circle(7, 7, 3.75),
      circle(7, 17, 3.75),
      line('M13.5 7h7'),
      line('M13.5 17h7'),
    ],
    moving: [dot(7, 7)],
    movement: slide({ y: 10 }),
  },
  select: {
    still: [field, line('M6.5 12h4')],
    moving: [line('M13.5 10.75L16 13.25l2.5-2.5')],
    movement: slide({ y: 2 }),
  },
  'native-select': {
    still: [box({ x: 5, y: 3, width: 14, height: 18, corner: 3.5 })],
    moving: [line('M8.75 9.75L12 6.5l3.25 3.25M8.75 14.25L12 17.5l3.25-3.25')],
    movement: growFrom(MIDDLE),
  },
  combobox: {
    still: [
      box({ x: 3, y: 3.5, width: 18, height: 7, corner: 2.5 }),
      line('M6.5 7h4M13.5 5.75v2.5'),
    ],
    moving: [line('M6.5 14.5h11'), line('M6.5 19h7')],
    movement: arriveFrom({ y: -3 }),
  },
  'tags-input': {
    still: [line('M2.75 7h7.5l5 5-5 5h-7.5z'), dot(6.5, 12)],
    moving: [line('M17.75 5.5h3.5M19.5 5.5v13M17.75 18.5h3.5')],
    movement: shimmer,
  },
  'wheel-picker': {
    still: [box({ x: 2.75, y: 8.5, width: 18.5, height: 7, corner: 3 })],
    moving: [line('M7.5 4h9'), line('M7.5 20h9')],
    movement: slide({ y: 2 }),
  },
  'input-group': {
    still: [
      box({ x: 2.75, y: 6.5, width: 18.5, height: 11, corner: 2 }),
      line('M10.5 6.5v11'),
    ],
    moving: [line('M4.75 12h3.75M6.625 10.125v3.75')],
    movement: shimmer,
  },
  'input-otp': {
    moving: [
      dot(5, 9.5),
      dot(12, 9.5),
      line('M2.75 15.5h4.5'),
      line('M9.75 15.5h4.5'),
      line('M16.75 15.5h4.5'),
    ],
    movement: wave,
  },
  'number-keypad': {
    moving: [
      dot(6, 6),
      dot(12, 6),
      dot(18, 6),
      dot(6, 12),
      dot(12, 12),
      dot(18, 12),
      dot(6, 18),
      dot(12, 18),
      dot(18, 18),
    ],
    movement: shimmer,
  },
  'masked-field': {
    still: [field, line('M13 9l-2 6')],
    moving: [dot(6, 12), dot(9.25, 12), dot(14.75, 12), dot(18, 12)],
    movement: shimmer,
  },
  field: {
    still: [line('M4 5h8')],
    moving: [box({ x: 3, y: 9.5, width: 18, height: 10, corner: 3 })],
    movement: growFrom({ x: 12, y: 14.5 }),
  },
  label: {
    still: [line('M3 19L8.5 5 14 19M5 14.5h7')],
    moving: [line('M18.25 4.5v7M15.25 6.25l6 3.5M21.25 6.25l-6 3.5')],
    movement: turn(60, { x: 18.25, y: 8 }),
  },
  form: {
    still: [
      box({ x: 3.5, y: 3, width: 17, height: 5, corner: 1.75 }),
      box({ x: 3.5, y: 10, width: 17, height: 5, corner: 1.75 }),
    ],
    moving: [box({ x: 11, y: 17, width: 9.5, height: 4.25, corner: 2 })],
    movement: growFrom({ x: 15.75, y: 19 }),
  },
  'file-upload': {
    moving: readKitShapes('upload'),
    movement: slide({ y: -2 }),
  },
  'image-picker': {
    still: [
      box({ x: 2.75, y: 8, width: 14, height: 13, corner: 3 }),
      line('M5.5 18l3.25-4 4.5 5'),
    ],
    moving: [line('M18.5 2.75v6M15.5 5.75h6')],
    movement: turn(90, { x: 18.5, y: 5.75 }),
  },
  'signature-pad': {
    still: [line('M3.5 20h17')],
    moving: [
      line(
        'M3.5 14c2.5-3 4.5-10 7-9.5s-2.25 11 0 11 3-5 5-5 .25 3.5 2 3.5c1 0 2-.75 3-2',
      ),
    ],
    movement: draw,
  },
  'color-picker': {
    moving: readKitShapes('palette'),
    movement: turn(30),
  },
  'gradient-picker': {
    still: [
      box({ x: 2.75, y: 3.5, width: 18.5, height: 9, corner: 2.5 }),
      line('M7 3.5v9M11.25 3.5v9M16.75 3.5v9'),
      line('M7 12.5v3'),
      circle(7, 18, 2.5),
    ],
    moving: [line('M16.75 12.5v3'), circle(16.75, 18, 2.5)],
    movement: slide({ x: -5 }),
  },
  rating: {
    moving: readKitShapes('star'),
    movement: growFrom(MIDDLE),
  },
  questionnaire: {
    still: [
      box({ x: 4, y: 4.5, width: 16, height: 16.75, corner: 3 }),
      box({ x: 8.5, y: 2.75, width: 7, height: 4, corner: 1.5 }),
    ],
    moving: [
      line('M7.5 11.25l1.25 1.25L11 10.25M13.5 11.5h3'),
      line('M7.5 16.5l1.25 1.25L11 15.5M13.5 16.75h3'),
    ],
    movement: draw,
  },
  'text-editors': {
    still: [
      line(
        'M3.5 5H8a3.25 3.25 0 0 1 0 6.5H3.5M8 11.5h.5a3.75 3.75 0 0 1 0 7.5h-5V5',
      ),
    ],
    moving: [line('M16 5h5M13.5 19h5M18.5 5L16 19')],
    movement: slide({ x: 1.5 }),
  },
  'mood-slider': {
    still: [line('M2.75 12h18.5')],
    moving: [
      circle(12, 12, 6.75),
      dot(9.6, 10),
      dot(14.4, 10),
      line('M9 14c1.75 2 4.25 2 6 0'),
    ],
    movement: slide({ x: 2.5 }),
    isInFront: true,
  },
  'bill-splitter': {
    still: [line('M10.5 3.5H3.5v17h7L9 16.25 11 12 9 7.75z')],
    moving: [line('M14.5 3.5h6v17h-6L13 16.25 15 12l-2-4.25z')],
    movement: tearOff(10, { x: 1 }),
  },
  'time-zone-ribbon': {
    still: [circle(7.5, 8, 4.75), line('M7.5 5.75V8h2')],
    moving: [circle(16.5, 16, 4.75), line('M16.5 13.75V16h-2')],
    movement: growFrom({ x: 16.5, y: 16 }),
  },
  'price-tug': {
    still: [line('M2.75 4h18.5')],
    moving: [
      line('M12 4v4.5'),
      line('M12 8.5l5.5 5V21h-11v-7.5z'),
      dot(12, 14.5),
    ],
    movement: slide({ x: 3 }),
  },
  'weighing-scale': {
    still: [line('M12 7v13.25'), line('M7.5 20.25h9')],
    moving: [
      line('M4.75 7h14.5'),
      line('M4.75 7l-2.5 7h5z'),
      line('M19.25 7l-2.5 7h5z'),
    ],
    movement: turn(9, { x: 12, y: 7 }),
  },
  teleprompter: {
    still: [
      box({ x: 2.75, y: 3.75, width: 18.5, height: 16.5, corner: 3 }),
      line('M17.5 8.5v7'),
    ],
    moving: [line('M6.5 9.5h7M6.5 14.5h4.5')],
    movement: slide({ y: -2 }),
  },
  'moon-dial': {
    still: [line('M14.5 7a5.75 5.75 0 1 0 2.75 6.75A4.6 4.6 0 0 1 14.5 7z')],
    moving: [fullCircle, dot(12, 3)],
    movement: turn(90),
  },
  'pill-pack': {
    still: [line('M9 9l6 6')],
    moving: [
      line('M4.5 13.5l9-9a4.25 4.25 0 0 1 6 6l-9 9a4.25 4.25 0 0 1-6-6z'),
    ],
    movement: draw,
  },
  'body-map': {
    still: [
      circle(12, 5.25, 2.5),
      line(
        'M9 9.75h6a3 3 0 0 1 3 3V16h-2.5l-.5 5.25H9L8.5 16H6v-3.25a3 3 0 0 1 3-3z',
      ),
    ],
    moving: [dot(12, 13.75)],
    movement: growFrom({ x: 12, y: 13.75 }, 0.2),
  },
  'radio-tuner': {
    still: [
      box({ x: 3, y: 8.5, width: 18, height: 12.5, corner: 3 }),
      line('M6.5 8.5l11-5.5'),
      line('M6.5 12.75h4M6.5 16.75h4'),
    ],
    moving: [circle(15.75, 14.75, 2.75), line('M15.75 14.75v-2.5')],
    movement: turn(90, { x: 15.75, y: 14.75 }),
  },
  'floor-plan': {
    still: [line('M11 20H4V4h16v16h-1.5'), line('M4 11h7')],
    moving: [line('M11 20v-7.5a7.5 7.5 0 0 1 7.5 7.5')],
    movement: draw,
  },
  'choice-card': {
    still: [
      box({ x: 2.75, y: 4, width: 8.25, height: 16, corner: 2.5 }),
      box({ x: 13, y: 4, width: 8.25, height: 16, corner: 2.5 }),
    ],
    moving: [line('M4.75 12l1.75 1.75L9 10.5')],
    movement: slide({ x: 10.25 }),
  },
  'password-field': {
    still: [field],
    moving: [dot(7.5, 12), dot(12, 12), dot(16.5, 12)],
    movement: shimmer,
  },
  'cascade-picker': {
    still: [line('M2.75 6h6M2.75 12h6M2.75 18h6')],
    moving: [
      line('M11 9l3 3-3 3'),
      line('M16.25 9.5h5'),
      line('M16.25 14.5h5'),
    ],
    movement: arriveFrom({ x: -3 }),
  },
  'category-tree': {
    // A parent, and two picked categories one step further in.
    still: [
      line('M10 5.25h11.25'),
      box({ x: 2.75, y: 3, width: 4.5, height: 4.5, corner: 1.25 }),
      line('M14.5 12h6.75M14.5 18.75h6.75'),
    ],
    moving: [line('M7.5 12l1.5 1.5L12 10.5M7.5 18.75l1.5 1.5 3-3')],
    movement: draw,
  },
  'weekly-hours': {
    // Three days, and when they are open.
    still: [line('M2.75 6h18.5M2.75 12h18.5M2.75 18h18.5')],
    moving: [
      box({ x: 6.5, y: 4.25, width: 7, height: 3.5, corner: 1.75 }),
      box({ x: 9.5, y: 10.25, width: 9, height: 3.5, corner: 1.75 }),
      box({ x: 6.5, y: 16.25, width: 5, height: 3.5, corner: 1.75 }),
    ],
    movement: slide({ x: 2 }),
    isInFront: true,
  },
  'repeat-picker': {
    // Three weeks of dots. The middle day comes back every second week.
    still: [
      dot(4.5, 5),
      dot(19.5, 5),
      dot(4.5, 12),
      dot(12, 12),
      dot(19.5, 12),
      dot(4.5, 19),
      dot(19.5, 19),
    ],
    moving: [circle(12, 5, 2.25), circle(12, 19, 2.25)],
    movement: growFrom({ x: 12, y: 12 }),
  },
  'guest-picker': {
    // An adult, and a child that comes along.
    still: [
      circle(8.5, 6.5, 2.75),
      line('M3.5 19.5v-2.75a5 5 0 0 1 10 0v2.75'),
    ],
    moving: [
      circle(17.5, 12, 2),
      line('M16 19.5h4.75v-1.25a3.25 3.25 0 0 0-3.25-3.25'),
    ],
    movement: arriveFrom({ x: 3 }),
  },
  'emoji-picker': {
    moving: readKitShapes('smile'),
    movement: turn(15),
  },
  'week-strip': {
    // Three days, each with its letter and its date. One is chosen.
    still: [
      line('M3.25 8.5h2M11 8.5h2M18.75 8.5h2'),
      dot(4.25, 15),
      dot(12, 15),
      dot(19.75, 15),
    ],
    moving: [box({ x: 8.5, y: 4, width: 7, height: 16, corner: 3.5 })],
    movement: slide({ x: 7.75 }),
  },
  'price-range': {
    still: [line('M2.75 17.5h18.5')],
    moving: [
      line('M8.5 11.5V8M12 11.5V4M15.5 11.5V6.5'),
      circle(7.25, 17.5, 2.75),
      circle(16.75, 17.5, 2.75),
    ],
    movement: growFrom({ x: 12, y: 17.5 }),
    isInFront: true,
  },
  'keyboard-form': {
    still: [
      box({ x: 2.75, y: 5, width: 18.5, height: 14, corner: 3 }),
      dot(6.5, 9.25),
      dot(10.25, 9.25),
      dot(13.75, 9.25),
      dot(17.5, 9.25),
    ],
    moving: [line('M8 15h8')],
    movement: slide({ y: 1.5 }),
  },
  'number-field': {
    still: [tallField],
    moving: [line('M11 8l-1 8M14.5 8l-1 8M8.5 10.25h8M7.75 13.75h8')],
    movement: draw,
  },
  'money-field': {
    still: [tallField],
    moving: [
      line(
        'M14.5 9.25c-.5-.75-1.25-1.25-2.5-1.25-1.5 0-2.5.75-2.5 2 0 2.75 5 1.25 5 4 0 1.25-1 2-2.5 2-1.25 0-2-.5-2.5-1.25M12 6.75V8M12 16v1.25',
      ),
    ],
    movement: draw,
  },
  'phone-field': {
    still: [field, line('M13 12h5')],
    moving: [line('M6 15.25v-6.5h5l-1.250 2 1.250 2H6')],
    movement: growFrom({ x: 6, y: 12 }),
  },
  'multi-select': {
    still: [
      box({ x: 3, y: 3.5, width: 7.5, height: 7.5, corner: 2 }),
      box({ x: 3, y: 13, width: 7.5, height: 7.5, corner: 2 }),
      line('M14 7.25h7M14 16.75h7'),
    ],
    moving: [
      line('M5 7.25l1.25 1.25L8.5 6.25'),
      line('M5 16.75L6.25 18l2.25-2.25'),
    ],
    movement: draw,
  },
  'time-picker': {
    moving: readKitShapes('clock'),
    movement: turn(20),
  },
  'editable-text': {
    moving: readKitShapes('edit'),
    movement: slide({ x: 2, y: -2 }),
  },
  'address-search': {
    still: [circle(10.5, 10.5, 7.75), line('M16 16l5 5')],
    moving: [line('M6.75 10.5l3.75-3.75 3.75 3.75M8 9.75v4.5h5v-4.5')],
    movement: growFrom({ x: 10.5, y: 10.5 }),
  },
  'coupon-field': {
    still: [line('M16 12h1.5M19.75 12h1.5')],
    moving: [
      circle(5.5, 7, 2.75),
      circle(5.5, 17, 2.75),
      line('M7.75 8.75L16 16.5M7.75 15.25L16 7.5'),
    ],
    movement: slide({ x: 3 }),
  },
  'saved-cards': {
    still: [box({ x: 6.5, y: 4, width: 14.75, height: 11, corner: 2.5 })],
    moving: [
      box({ x: 2.75, y: 9, width: 14.75, height: 11, corner: 2.5 }),
      line('M2.75 13h14.75'),
    ],
    movement: slide({ x: -1, y: 2 }),
    isInFront: true,
  },
  'buy-bar': {
    still: [
      line('M4.5 3.5h15M4.5 8h9'),
      box({ x: 2.75, y: 13, width: 18.5, height: 7.5, corner: 2.5 }),
    ],
    moving: [line('M12 14.75v4M10 16.75h4')],
    movement: growFrom({ x: 12, y: 16.75 }),
  },
  'address-book': {
    still: [
      box({ x: 4.5, y: 3, width: 15.5, height: 18, corner: 2.5 }),
      line('M2.75 8h3.5M2.75 12h3.5M2.75 16h3.5'),
    ],
    moving: [
      line(
        'M12.5 16.5c2.5-2.600 3.500-4.200 3.500-5.900a3.500 3.500 0 0 0-7 0c0 1.700 1 3.300 3.500 5.900z',
      ),
    ],
    movement: arriveFrom({ y: -3 }),
  },
  'coupon-wallet': {
    still: [
      line('M2.75 11h18.500v7.500a2 2 0 0 1-2 2H4.750a2 2 0 0 1-2-2z'),
      line('M16 15.500h1.500'),
    ],
    moving: [line('M5.500 11V5.500a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2V11M10 7h4')],
    movement: slide({ y: -2 }),
  },
  'return-items': {
    // A box, and the arrow back.
    still: [
      line('M3.500 9h17v9.500a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z'),
      line('M3.500 9L6 3.500h12L20.500 9'),
    ],
    moving: [line('M10.500 12.250L8 14.750l2.500 2.500M8 14.750h8')],
    movement: slide({ x: -2 }),
  },
  'gift-card': {
    still: [
      box({ x: 2.75, y: 5, width: 18.5, height: 14, corner: 2.5 }),
      line('M8.500 5v14M2.750 11h18.500'),
    ],
    moving: [
      line(
        'M8.500 11C6 11 4.500 10 4.500 8.500s2.500-1.500 4 2.500c1.500-4 4-4 4-2.500S11 11 8.500 11',
      ),
    ],
    movement: growFrom({ x: 8.5, y: 11 }),
  },
  'chip-group': {
    moving: [
      box({ x: 2.75, y: 5, width: 8.25, height: 6, corner: 3 }),
      box({ x: 13, y: 5, width: 8.25, height: 6, corner: 3 }),
      box({ x: 2.75, y: 13.5, width: 12, height: 6, corner: 3 }),
    ],
    movement: wave,
  },
  'time-slots': {
    still: [
      circle(12, 8, 5.25),
      box({ x: 2.75, y: 16, width: 8, height: 5, corner: 2 }),
      box({ x: 13.25, y: 16, width: 8, height: 5, corner: 2 }),
    ],
    moving: [line('M12 5.5V8h2.25')],
    movement: turn(90, { x: 12, y: 8 }),
  },
  'month-picker': {
    still: [
      box({ x: 7.25, y: 4.5, width: 9.5, height: 16, corner: 2.5 }),
      line('M7.25 10h9.5M10 2.75v3.5M14 2.75v3.5'),
    ],
    moving: [line('M4.5 9.5l-1.75 3 1.75 3M19.5 9.5l1.75 3-1.75 3')],
    movement: slide({ x: 2 }),
  },
  'language-picker': {
    still: [line('M2.75 18L7 7l4.25 11M4.25 14.25h5.5')],
    moving: [
      line(
        'M17.25 4.5v2.75M13.25 7.25h8M19.25 7.25c-.75 4.5-2.75 7.25-6 8.75M15.25 7.25c.75 4.5 2.75 7.25 6 8.75',
      ),
    ],
    movement: arriveFrom({ x: 3 }),
  },
  'location-picker': {
    moving: readKitShapes('map'),
    movement: growFrom(MIDDLE),
  },
  'size-guide': {
    // A tape with its marks, and the size that it points to.
    still: [
      box({ x: 2.75, y: 8, width: 18.5, height: 8, corner: 2.5 }),
      line('M7 8v2.75M11 8v2.75M19 8v2.75'),
    ],
    moving: [line('M15 8v4.5')],
    movement: slide({ x: -4 }),
  },
  'product-options': {
    moving: [
      line(
        'M8.5 3.5L2.75 7l2.25 5 2.25-1v9.5h9.5V11l2.25 1 2.25-5-5.75-3.5c-.5 1.75-1.75 2.75-3.5 2.75S9 5.25 8.5 3.5z',
      ),
    ],
    movement: draw,
  },

  alert: {
    moving: readKitShapes('info'),
    movement: growFrom(MIDDLE),
  },
  'notice-bar': {
    still: [line('M7 14.5l1.5 6h3L10 14.5')],
    moving: [line('M3.5 9.5H8l10-5.5v16l-10-5.5H3.5z'), line('M21 10v4')],
    movement: turn(-15, { x: 6, y: 12 }),
  },
  progress: {
    still: [box({ x: 2.75, y: 8.5, width: 18.5, height: 7, corner: 3.5 })],
    moving: [line('M13 8.5v7'), line('M9.5 8.75l-4 6.25M13 11l-2.75 4.5')],
    movement: slide({ x: 4 }),
  },
  spinner: {
    moving: [line('M12 3.5a8.5 8.5 0 1 0 8.5 8.5')],
    movement: turn(95),
  },
  empty: {
    still: [line('M5 10v9h14v-9'), line('M5 10h14')],
    moving: [line('M5 10L2.75 5.5h6.5L12 10l2.75-4.5h6.5L19 10')],
    movement: slide({ y: -2 }),
  },
  'pull-to-refresh': {
    still: [line('M7.5 15.5l4.5 4.5 4.5-4.5M12 20v-6')],
    moving: [line('M16 7a4 4 0 1 1-1.25-2.9M15.75 2.75v2.5h-2.5')],
    movement: turn(95, { x: 12, y: 7 }),
  },
  'live-pill': {
    still: [
      box({ x: 7, y: 8.5, width: 10, height: 7, corner: 3.5 }),
      dot(12, 12),
    ],
    moving: [
      line('M4.5 7.5c-2.25 2.5-2.25 6.5 0 9'),
      line('M19.5 7.5c2.25 2.5 2.25 6.5 0 9'),
    ],
    movement: wave,
  },
  'offline-outbox': {
    still: [
      line('M7 18.5a4 4 0 0 1-.5-8 5.75 5.75 0 0 1 11-1 4.55 4.55 0 0 1-.5 9z'),
    ],
    moving: [crossingLine],
    movement: draw,
  },
  'download-list': {
    // Two files, and one of them is still coming.
    still: [line('M3.5 6h9M3.5 12h5M3.5 18h9')],
    moving: [line('M17.5 7.500v9M14 13.250l3.500 3.500 3.500-3.500')],
    movement: slide({ y: 2.5 }),
  },
  'rate-app': {
    // A note on the wall of the store, and its star.
    still: [
      line(
        'M6.500 4h11A2.750 2.750 0 0 1 20.250 6.750v7.500A2.750 2.750 0 0 1 17.500 17H11l-4.250 3.500V17H6.500a2.750 2.750 0 0 1-2.750-2.750v-7.500A2.750 2.750 0 0 1 6.500 4z',
      ),
    ],
    moving: [
      line(
        'M12 6.900l1.150 2.350 2.600.350-1.900 1.800.450 2.550L12 12.700l-2.300 1.250.450-2.550-1.900-1.800 2.600-.350z',
      ),
    ],
    movement: turn(36, { x: 12, y: 10.5 }),
  },
  'permission-preview': {
    still: [
      line('M3.5 8.5c4.5-6.5 12.5-6.5 17 0-4.5 6.5-12.5 6.5-17 0z'),
      box({ x: 2.75, y: 16.5, width: 8.25, height: 4.5, corner: 2.25 }),
      box({ x: 13, y: 16.5, width: 8.25, height: 4.5, corner: 2.25 }),
    ],
    moving: [circle(12, 8.5, 2)],
    movement: slide({ x: 3 }),
  },
  'notification-stack': {
    still: [
      line(
        'M5 15.25a1.750 1.750 0 0 0 1.750 1.750h10.500A1.750 1.750 0 0 0 19 15.250',
      ),
      line(
        'M7.500 19.500a1.750 1.750 0 0 0 1.750 1.750h5.500a1.750 1.750 0 0 0 1.750-1.750',
      ),
    ],
    moving: [
      box({ x: 2.75, y: 3, width: 18.5, height: 9.5, corner: 3 }),
      line('M7 7.75h7'),
    ],
    movement: arriveFrom({ y: -3 }),
  },
  'wave-progress': {
    still: [fullCircle],
    moving: [line('M3.5 12c2.75-2.75 5.75-2.75 8.5 0s5.75 2.75 8.5 0')],
    movement: slide({ y: -3 }),
  },
  'flying-progress': {
    still: [line('M3 20.5h6M6 16.5C6 10.5 8 7 11 6')],
    moving: [circle(16.75, 7.25, 4.25)],
    movement: arriveFrom({ x: -8, y: 8 }),
  },
  'shape-loader': {
    moving: [
      line('M12 2.75l5 8.25H7z'),
      box({ x: 3, y: 13.5, width: 7.5, height: 7.5, corner: 1.5 }),
      circle(17.25, 17.25, 3.9),
    ],
    movement: wave,
  },
  'loading-cover': {
    moving: [
      line('M6 3h12M6 21h12'),
      line(
        'M7.75 3v3c0 2.5 4.25 4 4.25 6s-4.25 3.5-4.25 6v3M16.25 3v3c0 2.5-4.25 4-4.25 6s4.25 3.5 4.25 6v3',
      ),
    ],
    movement: turn(180),
  },

  'card-wallet': {
    moving: readKitShapes('wallet'),
    movement: slide({ y: -2 }),
  },
  envelope: {
    still: [line('M3 11v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8l-9 5.5z')],
    moving: [
      line('M6.5 13.15V4.5A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5v8.65'),
      line('M9.5 7h5M9.5 10.5h5'),
    ],
    movement: slide({ y: -1.5 }),
  },
  'passport-stamps': {
    still: [line('M4 20.25h16')],
    moving: [
      line(
        'M10 11.5c0-1.750-1.750-2.750-1.750-5a3.750 3.750 0 0 1 7.500 0c0 2.250-1.750 3.250-1.750 5h3.250a1.750 1.750 0 0 1 1.750 1.750v3.250H5v-3.250a1.750 1.750 0 0 1 1.750-1.750z',
      ),
    ],
    movement: slide({ y: 1.5 }),
  },
  'habit-garden': {
    still: [line('M6 14h12l-1.75 7h-8.5z')],
    moving: [
      line('M12 14V9'),
      line('M12 10.5c-3.75 0-6-2-6-5.5 3.75 0 6 2 6 5.5z'),
      line('M12 9c0-3.75 2.25-6 6-6 0 3.75-2.25 6-6 6z'),
    ],
    movement: growFrom({ x: 12, y: 14 }, 0.35),
  },
  'sort-deck': {
    still: [box({ x: 3, y: 8, width: 11, height: 13, corner: 2.5 })],
    moving: [line('M13 3l8.25 3-4.5 11.5L8.5 14.25z')],
    movement: tearOff(14, { x: 1 }),
    isInFront: true,
  },
  'toss-bin': {
    still: [
      line(
        'M4.5 11h15l-1.75 9.25a1.25 1.25 0 0 1-1.25 1H7.5a1.25 1.25 0 0 1-1.25-1z',
      ),
      line('M9.5 14.5l.5 3.5M14.5 14.5L14 18'),
    ],
    moving: [line('M10 3l3.5-.5L15.500 5l-1 3h-4L8.750 5.750z')],
    movement: arriveFrom({ y: -3 }),
  },
  'receipt-printer': {
    still: [
      line(
        'M7 11H4.5A1.75 1.75 0 0 1 2.75 9.25v-4.5A1.75 1.75 0 0 1 4.5 3h15a1.75 1.75 0 0 1 1.75 1.75v4.5A1.75 1.75 0 0 1 19.5 11H17',
      ),
    ],
    moving: [
      line('M7 7.5v13.75l2.5-1.75 2.5 1.75 2.5-1.75 2.5 1.75V7.5z'),
      line('M10 12h4M10 15.5h4'),
    ],
    movement: arriveFrom({ y: -4 }),
  },
  'photo-pile': {
    still: [line('M7 15.5l-1 .25L3 5.5l11-3 1.5 6')],
    moving: [line('M9 8.5l12 2.25-2 10.5-12-2.25z'), dot(12.25, 13)],
    movement: slide({ x: 2, y: 1 }),
  },
  'breath-pacer': {
    moving: [
      line('M3 8.5h9.5a2.75 2.75 0 1 0-2.75-2.75'),
      line('M3 12.5h15a3 3 0 1 0-3-3'),
      line('M3 16.5h11a2.25 2.25 0 1 1-2.25 2.25'),
    ],
    movement: draw,
  },
  'candle-timer': {
    still: [
      box({ x: 8.75, y: 11.75, width: 6.5, height: 6.5, corner: 1 }),
      line('M4.5 18.25h15c-1 2-2.5 3-5 3h-5c-2.500 0-4-1-5-3z'),
    ],
    moving: [
      line(
        'M12 2.75c2 2.25 2.75 3.5 2.75 4.5a2.75 2.25 0 0 1-5.5 0c0-1 .75-2.25 2.75-4.5z',
      ),
    ],
    movement: growFrom({ x: 12, y: 9.5 }),
  },
  // Slats that roll up in a doorway.
  'waiting-shutter': {
    still: [
      line(
        'M3.500 21.250V4A1.250 1.250 0 0 1 4.750 2.750h14.500A1.250 1.250 0 0 1 20.500 4v17.250',
      ),
    ],
    moving: [line('M6.750 7h10.500M6.750 10.500h10.500M6.750 14h10.500')],
    movement: slide({ y: -2 }),
  },
  'developing-photo': {
    still: [box({ x: 4, y: 2.75, width: 16, height: 18.5, corner: 2.5 })],
    moving: [
      box({ x: 7, y: 5.75, width: 10, height: 9, corner: 1 }),
      line('M7.25 14.5l4-4 2.5 2.500 1-1 2 2'),
    ],
    movement: shimmer,
  },
  // A start button in the middle of a wheel with a grip.
  'shutter-wheel': {
    still: [line('M10.250 9.250l4.750 2.750-4.750 2.750z')],
    moving: [
      circle(12, 12, 6.75),
      line(
        'M12 2.500v1.500M12 20v1.500M2.500 12h1.500M20 12h1.500M5.300 5.300l1.050 1.050M17.650 17.650l1.050 1.050M18.700 5.300l-1.050 1.050M6.350 17.650l-1.050 1.050',
      ),
    ],
    movement: turn(45, MIDDLE),
  },
  // The corner of a code, and the rings of a drop that fell beside it.
  'ripple-code': {
    still: [
      box({ x: 3.5, y: 3.5, width: 8, height: 8, corner: 2 }),
      dot(7.5, 7.5),
    ],
    moving: [
      dot(18.5, 18.5),
      line('M13 18.5a5.5 5.5 0 0 1 5.5-5.5'),
      line('M8 18.5A10.5 10.5 0 0 1 18.500 8'),
    ],
    movement: growFrom({ x: 18.5, y: 18.5 }, 0.5),
  },
  'punch-card': {
    still: [
      box({ x: 3, y: 3, width: 18, height: 12, corner: 2.5 }),
      circle(8, 9, 1.75),
    ],
    moving: [circle(15.5, 19, 1.75)],
    movement: arriveFrom({ y: -10 }),
  },
  'sticker-peel': {
    still: [line('M12 3.5a8.5 8.5 0 1 0 8.5 8.5')],
    moving: [line('M12 3.5c0 5 3.5 8.5 8.5 8.5z')],
    movement: turn(20, { x: 16, y: 8 }),
  },
  poll: {
    still: [box({ x: 3, y: 12.5, width: 18, height: 8.5, corner: 2 })],
    moving: [line('M7 12.5V3h10v9.5'), line('M9.5 7.75l1.75 1.75 3.25-3.25')],
    movement: arriveFrom({ y: -3 }),
  },
  'match-score': {
    // Two badges, and the ball that goes from one to the other.
    still: [circle(5.75, 12, 3), circle(18.25, 12, 3)],
    moving: [dot(12, 9), dot(12, 15)],
    movement: slide({ y: -1.5 }),
  },
  'tournament-bracket': {
    still: [
      line('M3 5.5h5v13H3'),
      line('M3 5.5h1M3 18.5h1'),
      line('M8 12h4.5'),
    ],
    moving: [circle(17.25, 12, 3)],
    movement: growFrom({ x: 17.25, y: 12 }),
  },
  leaderboard: {
    moving: [
      line('M2.75 20.5v-7H9V5h6v10h6.25v5.5z'),
      line('M9 13.5v7M15 15v5.5'),
    ],
    movement: growFrom({ x: 12, y: 20.5 }),
  },
  'lesson-path': {
    still: [circle(5.5, 19, 2.25), circle(18.5, 5, 2.25)],
    moving: [line('M7.75 19h8a3.5 3.5 0 0 0 0-7h-7.5a3.5 3.5 0 0 1 0-7h8')],
    movement: draw,
  },
  flashcards: {
    still: [box({ x: 8, y: 4, width: 8, height: 15.5, corner: 2 })],
    moving: [
      line('M8 6L2.75 7.75l3.500 11L8 18.25'),
      line('M16 6l5.250 1.75-3.500 11-1.750-.5'),
    ],
    movement: growFrom({ x: 12, y: 19.5 }),
  },
  'interval-timer': {
    moving: [line('M2.75 17H7V7h5v10h5V7h4.25')],
    movement: draw,
  },
  'drop-to-add': {
    still: [
      box({ x: 3.5, y: 3.75, width: 17, height: 4, corner: 2 }),
      box({ x: 3.5, y: 16.25, width: 17, height: 4, corner: 2 }),
    ],
    moving: [line('M12 9.25v5.5M9.25 12h5.5')],
    movement: arriveFrom({ x: 7, y: 5 }),
  },
  'frozen-card': {
    still: [box({ x: 2.5, y: 5, width: 19, height: 14, corner: 3 })],
    moving: [line('M12 8.25v7.5M8.75 10.125l6.5 3.75M15.25 10.125l-6.5 3.75')],
    movement: draw,
  },
  'turning-medal': {
    still: [circle(12, 12, 8.75)],
    moving: [line('M12 7.25v9.5M9 9.500v5M15 9.500v5')],
    movement: slide({ x: 2.5, y: 0 }),
  },
  shredder: {
    still: [line('M2.75 11.5h18.5'), line('M6.5 11.5V3.25h11v8.25')],
    moving: [
      line(
        'M6.500 14.500v6M10.25 14.500v4.500M13.75 14.500v6M17.500 14.500v3.500',
      ),
    ],
    movement: arriveFrom({ y: -4 }),
  },

  icon: {
    still: [line('M3.5 20.5l3-10 7-2 4.5 4.5-2 7z'), line('M3.5 20.5l6-6')],
    moving: [circle(11, 13, 1.75), line('M12.5 6l2.5-2.5 6 6-2.500 2.500')],
    movement: slide({ x: 1.5, y: -1.5 }),
  },
  'featured-icon': {
    still: [box({ x: 3.5, y: 3.5, width: 17, height: 17, corner: 5 })],
    moving: [line('M13 6.5L8.5 13H12l-1 4.5 4.5-6.5H12z')],
    movement: growFrom(MIDDLE),
  },
  'brand-icon': {
    still: [fullCircle],
    moving: [line('M9.25 16.5v-9h3.5a2.5 2.5 0 0 1 0 5h-3.5M12.5 12.5l2.75 4')],
    movement: draw,
  },
  'file-icon': {
    moving: readKitShapes('file-text'),
    movement: slide({ y: -2 }),
  },
  flag: {
    moving: readKitShapes('flag'),
    movement: turn(12, { x: 5, y: 20 }),
  },
  illustrations: {
    still: [line('M13 20.5h7.5')],
    moving: [
      line('M9.5 10.5l8-7a2.1 2.1 0 0 1 3 3l-7 8z'),
      line(
        'M9.5 10.5c-3.250 0-4 2.250-4.500 4.250-.3 1.200-1 1.900-2.250 2.250 2.250 3 8 2.750 9.750 0 .7-1 1-1.500 1-2.500z',
      ),
    ],
    movement: turn(-15),
  },
  'image-comparison': {
    still: [
      box({ x: 2.75, y: 4.5, width: 18.5, height: 15, corner: 3 }),
      line('M2.75 16.5L7 12l5 5'),
    ],
    moving: [line('M12 2.75v18.500'), circle(12, 10, 2.5)],
    movement: slide({ x: 4 }),
    isInFront: true,
  },
  'video-player': {
    still: [box({ x: 2.75, y: 4.5, width: 18.5, height: 15, corner: 3.5 })],
    moving: [line('M9.75 8.5l6 3.500-6 3.500z')],
    movement: growFrom(MIDDLE),
  },
  'image-cropper': {
    still: [line('M6.5 2.75V17.500h14.750')],
    moving: [line('M2.75 6.500H17.500v14.750')],
    movement: slide({ x: -2, y: 2 }),
  },
  'story-viewer': {
    still: [box({ x: 5.5, y: 6.5, width: 13, height: 14.75, corner: 3 })],
    moving: [
      line('M5.5 3h2.500'),
      line('M10.750 3h2.500'),
      line('M16 3h2.500'),
    ],
    movement: shimmer,
  },
  'document-viewer': {
    still: [line('M8 6V2.750h8l4 4V18h-3')],
    moving: [
      line('M4 6h8.500L17 10.500v10.750H4z'),
      line('M12.500 6v4.500H17'),
    ],
    movement: slide({ x: -1, y: 1.5 }),
  },
  'mini-player': {
    still: [box({ x: 2.75, y: 4, width: 18.5, height: 16, corner: 3.5 })],
    moving: [box({ x: 11, y: 11.5, width: 7.5, height: 5.75, corner: 1.5 })],
    movement: arriveFrom({ x: -5, y: -4 }),
  },
  'audio-player': {
    moving: readKitShapes('music'),
    movement: slide({ y: -2 }),
  },
  lyrics: {
    still: [
      box({ x: 5, y: 3, width: 4, height: 9, corner: 2 }),
      line('M2.75 9.500a4.250 4.250 0 0 0 8.500 0M7 13.750V21M4.500 21h5'),
    ],
    moving: [
      line('M14.500 7h6.750'),
      line('M14.500 12h4.500'),
      line('M14.500 17h6.750'),
    ],
    movement: draw,
  },
  'video-feed': {
    still: [
      box({ x: 5.5, y: 2.75, width: 13, height: 14.5, corner: 3 }),
      line('M5.5 21.25a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2'),
    ],
    moving: [line('M10 7l5 3-5 3z')],
    movement: slide({ y: -2 }),
  },
  'double-tap-like': {
    moving: readKitShapes('heart'),
    movement: growFrom(MIDDLE),
  },
  'photo-grid': {
    still: [box({ x: 3, y: 3, width: 10.5, height: 18, corner: 2 })],
    moving: [
      box({ x: 15.75, y: 3, width: 5.25, height: 4.5, corner: 1.5 }),
      box({ x: 15.75, y: 9.75, width: 5.25, height: 4.5, corner: 1.5 }),
      box({ x: 15.75, y: 16.5, width: 5.25, height: 4.5, corner: 1.5 }),
    ],
    movement: wave,
  },
  'code-scanner': {
    moving: readKitShapes('scan'),
    movement: growFrom(MIDDLE),
  },
  'camera-capture': {
    moving: readKitShapes('camera'),
    movement: growFrom(MIDDLE),
  },
  picture: {
    moving: readKitShapes('picture'),
    movement: growFrom(MIDDLE),
  },
  'video-trimmer': {
    still: [
      box({ x: 6.5, y: 6, width: 11, height: 12, corner: 1 }),
      line('M9.5 6v12M14.5 6v12M6.5 12h3M14.5 12h3'),
    ],
    moving: [line('M4.5 4.5H2.75v15H4.5M19.5 4.5h1.75v15H19.5')],
    movement: growFrom(MIDDLE),
  },
}
