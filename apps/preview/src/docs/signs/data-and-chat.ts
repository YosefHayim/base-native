import { box, circle, dot, line } from 'touchmade/parts/icon-shapes'
import { readKitShapes } from './kit-shapes'
import type { ListSign } from './list-sign'
import {
  arriveFrom,
  draw,
  growFrom,
  shimmer,
  slide,
  turn,
  wave,
} from './movements'

// List 3: data, chat and motion.
export const dataAndChatSigns: Record<string, ListSign> = {
  // Data
  'data-table': {
    still: [
      box({ x: 3, y: 4, width: 18, height: 16, corner: 3.5 }),
      line('M3 9h18'),
      line('M6.5 13h5M6.5 16.5h5'),
    ],
    moving: [line('M16.5 12v4.75M14.75 15l1.75 1.75L18.25 15')],
    movement: slide({ y: -2 }),
  },
  'pie-chart': {
    moving: readKitShapes('pie'),
    movement: draw,
  },
  'radar-chart': {
    still: [line('M12 3.25l8.75 6.25-3.25 10.25h-11L3.25 9.5z')],
    moving: [line('M12 7.5l4.75 3.25-2.5 5.25-5.5-.5-1-4.75z')],
    movement: growFrom({ x: 12, y: 12.5 }, 0.3),
  },
  'activity-gauge': {
    moving: [
      line('M12 3.5A8.5 8.5 0 1 1 3.5 12'),
      line('M12 6.5A5.5 5.5 0 1 1 6.5 12'),
      line('M12 9.5A2.5 2.5 0 1 1 9.5 12'),
    ],
    movement: draw,
  },
  metric: {
    still: [
      box({ x: 3.5, y: 3.5, width: 17, height: 17, corner: 3.5 }),
      line('M7.5 8h5'),
    ],
    moving: [line('M7 16.5l3.5-3.5 2.5 2 4-4.5')],
    movement: draw,
  },
  countdown: {
    moving: readKitShapes('timer'),
    movement: turn(20, { x: 12, y: 13.5 }),
  },
  'activity-feed': {
    moving: [line('M3 12h4l2.75-6.5 4.5 13L17 12h4')],
    movement: draw,
  },
  timeline: {
    still: [
      circle(6.25, 5.25, 2),
      circle(6.25, 12, 2),
      circle(6.25, 18.75, 2),
      line('M6.25 7.25V10M6.25 14v2.75'),
    ],
    moving: [line('M12 5.25h8.5'), line('M12 12h5.5'), line('M12 18.75h8.5')],
    movement: draw,
  },
  'tree-view': {
    still: [
      box({ x: 3.5, y: 3.5, width: 8, height: 4.5, corner: 1.5 }),
      line('M6.5 8v8.5a2 2 0 0 0 2 2h4M6.5 12.25h6'),
    ],
    moving: [
      box({ x: 12.5, y: 10, width: 8, height: 4.5, corner: 1.5 }),
      box({ x: 12.5, y: 16.25, width: 8, height: 4.5, corner: 1.5 }),
    ],
    movement: arriveFrom({ x: -3 }),
  },
  'filter-bar': {
    moving: readKitShapes('filter'),
    movement: draw,
  },
  badge: {
    still: [
      line(
        'M12 5a3 3 0 0 1 4.95 2.05A3 3 0 0 1 19 12a3 3 0 0 1-2.05 4.95A3 3 0 0 1 12 19a3 3 0 0 1-4.95-2.05A3 3 0 0 1 5 12a3 3 0 0 1 2.05-4.95A3 3 0 0 1 12 5z',
      ),
    ],
    moving: [line('M8.75 12.25l2.25 2.25 4.25-4.5')],
    movement: draw,
  },
  'badge-link': {
    still: [
      box({ x: 2.75, y: 7.5, width: 9, height: 9, corner: 2.5 }),
      line('M14 12h2.5'),
    ],
    moving: [line('M18.25 9l3 3-3 3')],
    movement: slide({ x: -2 }),
  },
  tag: {
    moving: readKitShapes('tag'),
    movement: slide({ y: 2 }),
  },
  // A square with its status dot on the corner.
  dot: {
    still: [box({ x: 3.5, y: 6, width: 14.5, height: 14.5, corner: 4 })],
    moving: [circle(17.5, 6.5, 3.25)],
    movement: growFrom({ x: 17.5, y: 6.5 }, 0.2),
    isInFront: true,
  },
  marker: {
    still: [line('M6 5h12M6 19h12'), line('M3 12h3.5M17.5 12H21')],
    moving: [box({ x: 8.5, y: 9.25, width: 7, height: 5.5, corner: 2.75 })],
    movement: growFrom({ x: 12, y: 12 }),
  },
  'credit-card': {
    moving: readKitShapes('card'),
    movement: slide({ x: 3 }),
  },
  'qr-code': {
    still: [
      box({ x: 3.5, y: 3.5, width: 6.5, height: 6.5, corner: 1.75 }),
      box({ x: 14, y: 3.5, width: 6.5, height: 6.5, corner: 1.75 }),
      box({ x: 3.5, y: 14, width: 6.5, height: 6.5, corner: 1.75 }),
    ],
    moving: [
      dot(14.75, 14.75),
      dot(19.25, 14.75),
      dot(17, 17),
      dot(14.75, 19.25),
      dot(19.25, 19.25),
    ],
    movement: shimmer,
  },
  'code-block': {
    moving: readKitShapes('code'),
    movement: draw,
  },
  kbd: {
    still: [box({ x: 3.5, y: 3.5, width: 17, height: 17, corner: 4 })],
    moving: [line('M16 8v2.5a2 2 0 0 1-2 2H8M10.5 10L8 12.5l2.5 2.5')],
    movement: slide({ y: 1.5 }),
  },
  peek: {
    moving: readKitShapes('eye'),
    movement: growFrom({ x: 12, y: 12 }),
  },
  'savings-jar': {
    still: [
      box({ x: 7, y: 3, width: 10, height: 3.5, corner: 1.5 }),
      line(
        'M8 6.5v1A4 4 0 0 0 5 11.4V18a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-6.6a4 4 0 0 0-3-3.9v-1',
      ),
    ],
    moving: [circle(12, 14.25, 2.75)],
    movement: arriveFrom({ y: -6 }),
  },
  'sun-path': {
    still: [line('M3 18h18')],
    moving: [
      line('M7 18a5 5 0 0 1 10 0'),
      line('M12 6.5v3M4.75 10.5l2.25 2.25M19.25 10.5L17 12.75'),
    ],
    movement: arriveFrom({ y: 4 }),
  },
  // A buoy that rides on the waves.
  'tide-chart': {
    still: [
      line(
        'M3 18c1.5-1.500 3-1.500 4.500 0s3 1.500 4.500 0 3-1.500 4.500 0 3 1.500 4.500 0',
      ),
    ],
    moving: [line('M10.500 5h3l2.250 9h-7.500zM12 2.750V5')],
    movement: slide({ y: 2 }),
  },
  'journey-line': {
    still: [line('M8.5 17L6 20.75M15.5 17l2.5 3.75')],
    moving: [
      box({ x: 5.5, y: 3, width: 13, height: 14, corner: 3.5 }),
      line('M5.5 10h13'),
      dot(9, 13.5),
      dot(15, 13.5),
    ],
    movement: slide({ y: -1.5 }),
  },
  'reorder-list': {
    still: [line('M3.5 7h8.5M3.5 12h8.5M3.5 17h8.5')],
    moving: [
      line(
        'M17.5 5v14M14.75 7.75L17.5 5l2.75 2.75M14.75 16.25L17.5 19l2.75-2.75',
      ),
    ],
    movement: slide({ y: 2 }),
  },
  'streak-map': {
    moving: readKitShapes('flame'),
    movement: growFrom({ x: 12, y: 20 }),
  },
  'task-to-hour': {
    still: [line('M12 4.5h9M12 12h9M12 19.5h9')],
    moving: [box({ x: 3, y: 8.25, width: 12, height: 7.5, corner: 2 })],
    movement: arriveFrom({ x: -6, y: -5 }),
  },
  'day-agenda': {
    still: [
      line('M3 4.5h2M8.5 4.5H21'),
      line('M3 12h2'),
      line('M3 19.5h2M8.5 19.5H21'),
    ],
    moving: [box({ x: 8.5, y: 8.25, width: 12.5, height: 7.5, corner: 2 })],
    movement: slide({ y: 2 }),
  },
  'kanban-board': {
    still: [
      box({ x: 3.5, y: 3.5, width: 17, height: 17, corner: 3.5 }),
      line('M8 8v8M16 8v5.5'),
    ],
    moving: [line('M12 8v3')],
    movement: slide({ y: 5 }),
  },
  'map-stops': {
    still: [circle(5.75, 17.75, 2.5), line('M8.25 17.75H14a3 3 0 0 0 3-3V12')],
    moving: [
      line(
        'M17 12c-2.25-2-3.5-3.75-3.5-5.5a3.5 3.5 0 0 1 7 0c0 1.75-1.25 3.5-3.5 5.5z',
      ),
      dot(17, 6.5),
    ],
    movement: arriveFrom({ y: -3 }),
  },
  'places-map': {
    still: [box({ x: 3, y: 3, width: 18, height: 18, corner: 4 })],
    moving: [
      line(
        'M12 16.75c-2.75-2.5-4-4.25-4-6.25a4 4 0 0 1 8 0c0 2-1.25 3.75-4 6.25z',
      ),
      dot(12, 10.5),
    ],
    movement: arriveFrom({ y: -3 }),
  },
  'dot-globe': {
    still: [circle(12, 12, 9)],
    moving: [
      line('M7 14.5C8 9 12.5 7 17 10'),
      dot(7, 14.5),
      dot(17, 10),
      dot(13.5, 16.5),
    ],
    movement: turn(25),
  },
  'run-splits': {
    moving: [
      line(
        'M4 6.5h3.5a3 3 0 0 0 3.5 2l2.5 3 5 1.5a3 3 0 0 1 2.5 3v1.5H3V7.5a1 1 0 0 1 1-1z',
      ),
      line('M3 14h9.5c2 0 2.5 1 4.5 1h4'),
      line('M11 10.75l1.75-2M13.5 12.5l1.75-2'),
    ],
    movement: slide({ x: 2.5 }),
  },
  'trend-line': {
    moving: readKitShapes('trend-up'),
    movement: draw,
  },
  'funnel-chart': {
    moving: [
      box({ x: 3, y: 3.75, width: 18, height: 4.5, corner: 1.75 }),
      box({ x: 6, y: 10.25, width: 12, height: 4.5, corner: 1.75 }),
      box({ x: 9, y: 16.75, width: 6, height: 4, corner: 1.75 }),
    ],
    movement: wave,
  },
  'money-flow': {
    still: [line('M3.5 4v5.5M3.5 14.5V20M20.5 8v8')],
    moving: [
      line('M3.5 4c8.5 0 8.5 4 17 4M3.5 9.5c8.5 0 8.5 2.5 17 2.5'),
      line('M3.5 14.5c8.5 0 8.5-2.5 17-2.5M3.5 20c8.5 0 8.5-4 17-4'),
    ],
    movement: draw,
  },
  'hundred-squares': {
    still: [
      box({ x: 3.5, y: 3.5, width: 17, height: 17, corner: 3.5 }),
      line('M9.25 3.5v17M14.75 3.5v17M3.5 9.25h17M3.5 14.75h17'),
    ],
    moving: [dot(6.4, 6.4), dot(12, 6.4), dot(17.6, 6.4), dot(6.4, 12)],
    movement: wave,
  },
  'ranked-list': {
    still: [line('M3.5 4v16')],
    moving: [
      box({ x: 6.5, y: 4, width: 14.5, height: 4, corner: 1.75 }),
      box({ x: 6.5, y: 10, width: 9.5, height: 4, corner: 1.75 }),
      box({ x: 6.5, y: 16, width: 5, height: 4, corner: 1.75 }),
    ],
    movement: wave,
  },
  'plan-comparison': {
    still: [
      box({ x: 3, y: 4, width: 8, height: 16, corner: 2.5 }),
      box({ x: 13, y: 4, width: 8, height: 16, corner: 2.5 }),
    ],
    moving: [
      line('M5.25 12l1.25 1.25 2.25-2.5'),
      line('M15.5 10.5l3 3M18.5 10.5l-3 3'),
    ],
    movement: draw,
  },
  'section-list': {
    still: [line('M3.5 10l3.25-6.5L10 10M4.75 7.75h4')],
    moving: [line('M3.5 14.5h17'), line('M3.5 19.5h17')],
    movement: arriveFrom({ y: 2 }),
  },
  'detail-list': {
    still: [
      box({ x: 3, y: 4, width: 18, height: 16, corner: 3.5 }),
      line('M3 12h18'),
    ],
    moving: [line('M6.5 8h2.5M13 8h4.5'), line('M6.5 16h2.5M13 16h4.5')],
    movement: draw,
  },
  'highlight-text': {
    still: [line('M3.5 20.5h17')],
    moving: [
      line('M14.5 3.5l5 5-7.5 7.5-5-5z'),
      line('M7 11l-2 5.5h4.5L12 16'),
    ],
    movement: slide({ x: -3 }),
  },
  'event-calendar': {
    still: [
      box({ x: 3, y: 5, width: 14, height: 15.5, corner: 3.5 }),
      line('M3 9.5h14M7 3v4M13 3v4'),
    ],
    // An event that is pulled longer than the page.
    moving: [box({ x: 7.5, y: 12.25, width: 13.75, height: 5, corner: 2.5 })],
    movement: slide({ x: -3 }),
    isInFront: true,
  },
  'project-timeline': {
    still: [line('M3.5 3.5v17')],
    moving: [
      box({ x: 6.5, y: 4, width: 8, height: 4, corner: 2 }),
      box({ x: 9.5, y: 10, width: 8, height: 4, corner: 2 }),
      box({ x: 12.5, y: 16, width: 8, height: 4, corner: 2 }),
    ],
    movement: wave,
  },
  'order-summary': {
    moving: readKitShapes('receipt'),
    movement: arriveFrom({ y: -3 }),
  },
  'pay-in-parts': {
    // One ring in four parts. The first one is paid.
    still: [
      line('M20.37 13.5A8.5 8.5 0 0 1 13.5 20.37'),
      line('M10.5 20.37A8.5 8.5 0 0 1 3.63 13.5'),
      line('M3.63 10.5A8.5 8.5 0 0 1 10.5 3.63'),
    ],
    moving: [line('M13.5 3.63A8.5 8.5 0 0 1 20.37 10.5')],
    movement: draw,
  },
  'heat-map': {
    still: [
      box({ x: 3.25, y: 3.25, width: 4.5, height: 4.5, corner: 1.5 }),
      box({ x: 9.75, y: 3.25, width: 4.5, height: 4.5, corner: 1.5 }),
      box({ x: 16.25, y: 3.25, width: 4.5, height: 4.5, corner: 1.5 }),
      box({ x: 3.25, y: 9.75, width: 4.5, height: 4.5, corner: 1.5 }),
      box({ x: 9.75, y: 9.75, width: 4.5, height: 4.5, corner: 1.5 }),
      box({ x: 16.25, y: 9.75, width: 4.5, height: 4.5, corner: 1.5 }),
      box({ x: 3.25, y: 16.25, width: 4.5, height: 4.5, corner: 1.5 }),
      box({ x: 9.75, y: 16.25, width: 4.5, height: 4.5, corner: 1.5 }),
      box({ x: 16.25, y: 16.25, width: 4.5, height: 4.5, corner: 1.5 }),
    ],
    moving: [dot(18.5, 5.5), dot(12, 12), dot(18.5, 12), dot(5.5, 18.5)],
    movement: shimmer,
  },
  'candlestick-chart': {
    still: [line('M7.5 4v4M7.5 17v3.5'), line('M16.5 3.5V6M16.5 14v5')],
    moving: [
      box({ x: 5, y: 8, width: 5, height: 9, corner: 1.5 }),
      box({ x: 14, y: 6, width: 5, height: 8, corner: 1.5 }),
    ],
    movement: growFrom({ x: 12, y: 12 }),
  },
  'grouped-bars': {
    still: [line('M3 20h18')],
    moving: [
      line('M3.5 20v-8.5h3.75M7.25 20V5H11v15'),
      line('M13 20V8.5h3.75V20M16.75 13.5h3.75V20'),
    ],
    movement: draw,
  },
  'file-browser': {
    moving: readKitShapes('folder'),
    movement: growFrom({ x: 12, y: 19 }),
  },
  'signed-in-devices': {
    // A laptop, and a phone in front of it that is signed out.
    still: [
      box({ x: 4.5, y: 4, width: 15, height: 10.5, corner: 2.5 }),
      line('M2.75 18h9.5'),
    ],
    moving: [box({ x: 14.25, y: 9.5, width: 7, height: 11.5, corner: 2 })],
    movement: slide({ x: 2 }),
    isInFront: true,
  },
  'stacked-meter': {
    still: [
      box({ x: 2.75, y: 6, width: 18.5, height: 6, corner: 3 }),
      dot(5, 17.5),
      dot(14, 17.5),
      line('M8 17.5h2.5M17 17.5h2.5'),
    ],
    moving: [line('M10 6v6'), line('M15.5 6v6')],
    movement: slide({ x: 2 }),
  },
  gauge: {
    still: [line('M3.25 16.5a8.75 8.75 0 0 1 17.5 0'), dot(12, 16.5)],
    moving: [line('M12 16.5l4-4.5')],
    movement: turn(-75, { x: 12, y: 16.5 }),
  },
  'live-chart': {
    still: [line('M3 14c2 0 2.5-7 5-7s2.5 10 5 10c2 0 2-6.5 4.25-6.5')],
    moving: [circle(19.25, 10.5, 2)],
    movement: growFrom({ x: 19.25, y: 10.5 }, 0.4),
  },
  'scatter-chart': {
    still: [line('M4 4v12.5A3.5 3.5 0 0 0 7.5 20H20')],
    moving: [
      dot(8.5, 14.5),
      dot(9.75, 9),
      dot(13.75, 12.5),
      dot(15.5, 6),
      dot(19, 9.75),
    ],
    movement: shimmer,
  },
  'bars-with-line': {
    still: [
      line('M3 20.5h18'),
      line('M5 20.5v-5h3v5M10.5 20.5v-7h3v7M16 20.5v-4h3v4'),
    ],
    moving: [line('M4 10l5.5-4 5 2.5L20 3.5')],
    movement: draw,
  },
  'waterfall-chart': {
    still: [line('M3 20.5h18')],
    moving: [
      box({ x: 3.5, y: 13, width: 4, height: 7.5, corner: 1 }),
      box({ x: 7.5, y: 4, width: 4, height: 9, corner: 1 }),
      box({ x: 11.5, y: 4, width: 4, height: 6, corner: 1 }),
      box({ x: 15.5, y: 10, width: 4, height: 10.5, corner: 1 }),
    ],
    movement: wave,
  },
  'goal-bar': {
    still: [
      line('M18 6v12'),
      box({ x: 3, y: 8.5, width: 18, height: 7, corner: 2 }),
    ],
    moving: [line('M6.5 12h7')],
    movement: draw,
  },
  treemap: {
    still: [box({ x: 3.5, y: 3.5, width: 17, height: 17, corner: 3.5 })],
    moving: [
      line('M12.5 3.5v17'),
      line('M3.5 14.5h9'),
      line('M12.5 9.5h8'),
      line('M16.5 9.5v11'),
    ],
    movement: draw,
  },
  'review-summary': {
    still: [line('M5 14.5h14M5 17.75h10M5 21h6')],
    moving: [
      line(
        'M12 3l1.4 2.8 3.1.45-2.25 2.2.55 3.05-2.8-1.45-2.8 1.45.55-3.05L7.5 6.25l3.1-.45z',
      ),
    ],
    movement: turn(72, { x: 12, y: 7.25 }),
  },

  // Chat
  'chat-input': {
    still: [
      box({ x: 3, y: 4.5, width: 18, height: 15, corner: 4 }),
      line('M7 9h7'),
    ],
    moving: [line('M16.25 16v-5.5M14 12.75l2.25-2.25 2.25 2.25')],
    movement: slide({ y: -1.75 }),
  },
  bubble: {
    moving: [
      line('M20.5 12a8.5 8.5 0 1 0-4 7.2l4 1.3-1.3-4a8.5 8.5 0 0 0 1.3-4.5z'),
    ],
    movement: growFrom({ x: 20, y: 20 }),
  },
  'message-scroller': {
    still: [
      line(
        'M7 3.5h10a3 3 0 0 1 3 3V9a3 3 0 0 1-3 3H8l-4 2.5V6.5a3 3 0 0 1 3-3z',
      ),
    ],
    moving: [line('M12 15v5.5M9 17.5l3 3 3-3')],
    movement: slide({ y: -2 }),
  },
  attachment: {
    moving: readKitShapes('attach'),
    movement: turn(15),
  },
  trace: {
    still: [
      line(
        'M7.5 3.5c1.9 0 3 1.8 3 4.25 0 2-.75 3-.75 4.5h-4.5c0-1.500-.750-2.500-.750-4.500 0-2.450 1.100-4.250 3-4.250z',
      ),
      line('M5.25 14.75h4.500v.500a2.250 2.250 0 0 1-4.500 0z'),
    ],
    moving: [
      line(
        'M16.500 6.500c1.900 0 3 1.800 3 4.250 0 2-.750 3-.750 4.500h-4.500c0-1.500-.750-2.500-.750-4.500 0-2.450 1.100-4.250 3-4.250z',
      ),
      line('M14.250 17.750h4.500v.500a2.250 2.250 0 0 1-4.500 0z'),
    ],
    movement: arriveFrom({ y: 3 }),
  },
  'approval-card': {
    still: [line('M4.5 20.5h15')],
    moving: [
      line(
        'M10 13c.75-2.500-1.250-3.500-1.250-6a3.250 3.500 0 0 1 6.500 0c0 2.500-2 3.500-1.250 6',
      ),
      box({ x: 4.5, y: 13, width: 15, height: 4.5, corner: 1.75 }),
    ],
    movement: slide({ y: 2 }),
  },
  'thinking-trail': {
    still: [
      line(
        'M8.500 14a4 4 0 0 1-.750-7.900 5 5 0 0 1 9.350-.600 4.300 4.300 0 0 1-.350 8.500z',
      ),
    ],
    moving: [circle(8, 17.75, 1.75), dot(4.25, 20.25)],
    movement: shimmer,
  },
  'one-line': {
    moving: [
      line(
        'M3 17.500c7 0 12.500-4 12.500-8a3.500 3.500 0 0 0-7 0c0 4 5.500 8 12.500 8',
      ),
    ],
    movement: draw,
  },
  'sand-plate': {
    still: [
      box({ x: 3, y: 11, width: 18, height: 4, corner: 1.5 }),
      line('M12 15v5M8 20h8'),
    ],
    moving: [dot(6.5, 7), dot(12, 4.5), dot(17.5, 7)],
    movement: wave,
  },
  'compass-field': {
    moving: readKitShapes('compass'),
    movement: turn(45),
  },
  flock: {
    moving: [
      line('M3 8c1.750-2.250 3.500-2.250 5 0 1.500-2.250 3.250-2.250 5 0'),
      line(
        'M11 13.500c1.750-2.250 3.500-2.250 5 0 1.500-2.250 3.250-2.250 5 0',
      ),
      line('M4 19c1.500-2 3-2 4.250 0 1.250-2 2.750-2 4.250 0'),
    ],
    movement: wave,
  },
  mercury: {
    still: [
      line(
        'M9.500 4c3 4 6 6.800 6 10.500a6 6 0 0 1-12 0c0-3.700 3-6.500 6-10.500z',
      ),
    ],
    moving: [circle(18.5, 6.25, 2.25), circle(19, 13.5, 1.5)],
    movement: slide({ x: -4, y: 2 }),
  },
  eclipse: {
    still: [circle(9.5, 9.5, 6.25)],
    moving: [circle(14.5, 14.5, 6.25)],
    movement: slide({ x: -5, y: -5 }),
    isInFront: true,
  },
  'folded-paper': {
    moving: [
      line('M3 14h18l-4.25 5.5h-9.5z'),
      line('M12 4l6 10H6z'),
      line('M12 4v10'),
    ],
    movement: slide({ y: -2 }),
  },
  listener: {
    still: [
      line(
        'M6 9a6.25 6.25 0 0 1 12.5 0c0 5.5-5.5 5.75-5.5 8.75a3.25 3.25 0 0 1-6.5 0',
      ),
    ],
    moving: [line('M15 9a2.75 2.75 0 0 0-5.5 0v1a2.25 2.25 0 0 1 0 4.5')],
    movement: draw,
  },
  // A footnote number in square brackets, as sources are marked in a text.
  'source-peek': {
    still: [line('M7 4H3.5v16H7M17 4h3.5v16H17')],
    moving: [line('M9.75 10l2.75-2v8.5')],
    movement: growFrom({ x: 11.5, y: 12 }, 0.4),
  },
  'confidence-text': {
    still: [line('M4 6h16M4 11.5h16')],
    moving: [line('M4 18c1.3-2 2.7-2 4 0s2.7 2 4 0 2.7-2 4 0 2.7 2 4 0')],
    movement: wave,
  },
  'voice-note': {
    still: [line('M3.500 7.500l6.500 4.500-6.500 4.500z')],
    moving: [
      line('M13.500 9v6'),
      line('M17 5.500v13'),
      line('M20.500 9.500v5'),
    ],
    movement: wave,
  },
  'memory-shelf': {
    still: [
      line('M3 20h18'),
      box({ x: 4, y: 5, width: 4, height: 15, corner: 1.25 }),
      box({ x: 8, y: 8.5, width: 4, height: 11.5, corner: 1.25 }),
    ],
    moving: [line('M13.500 8l3.750-1 3.250 12-3.750 1z')],
    movement: turn(-15, { x: 16.75, y: 20 }),
  },
  'comment-thread': {
    still: [
      box({ x: 3, y: 3.5, width: 13, height: 7.5, corner: 3 }),
      line('M6 11v4a2 2 0 0 0 2 2h2'),
    ],
    moving: [box({ x: 10, y: 13.5, width: 11, height: 7, corner: 2.75 })],
    movement: arriveFrom({ x: 3 }),
  },
  markdown: {
    still: [line('M3.500 17V7l4 5 4-5v10')],
    moving: [line('M17.500 7v10M14.500 14l3 3 3-3')],
    movement: slide({ y: 2 }),
  },
  'streaming-text': {
    moving: [
      line('M3.500 6h17'),
      line('M3.500 12h17'),
      line('M3.500 18h8'),
      dot(15.5, 18),
    ],
    movement: draw,
  },
  'prompt-suggestions': {
    still: [
      box({ x: 3.5, y: 12, width: 17, height: 3.75, corner: 1.875 }),
      box({ x: 3.5, y: 17.5, width: 12, height: 3.75, corner: 1.875 }),
    ],
    moving: [
      line(
        'M12 2.750c.400 2.300 1.450 3.350 3.750 3.750-2.300.400-3.350 1.450-3.750 3.750-.400-2.300-1.450-3.350-3.750-3.750 2.300-.400 3.350-1.450 3.750-3.750z',
      ),
    ],
    movement: growFrom({ x: 12, y: 6.5 }, 0.4),
  },
  'reply-actions': {
    moving: readKitShapes('thumb-up'),
    movement: turn(-15, { x: 8, y: 18 }),
  },
  'typing-dots': {
    still: [
      line('M8.5 5h7a5.5 5.5 0 0 1 0 11h-5L4 20l1-5.6A5.5 5.5 0 0 1 8.5 5z'),
    ],
    moving: [dot(8, 10.5), dot(12, 10.5), dot(16, 10.5)],
    movement: shimmer,
  },
  'reaction-picker': {
    still: [box({ x: 2.75, y: 6.5, width: 18.5, height: 11, corner: 5.5 })],
    moving: [
      line(
        'M8.750 14.750l-2.500-2.500a1.750 1.750 0 0 1 2.500-2.450 1.750 1.750 0 0 1 2.500 2.450z',
      ),
      line('M16 9.750v4.500M13.750 12h4.500'),
    ],
    movement: growFrom({ x: 12, y: 12 }),
  },
  'swipe-reply': {
    moving: [line('M9.500 5L4 10.500 9.500 16M4 10.500h9a7 7 0 0 1 7 7V19')],
    movement: slide({ x: -2.5 }),
  },
  'mention-input': {
    moving: readKitShapes('at'),
    movement: draw,
  },
  'dictation-button': {
    moving: readKitShapes('microphone'),
    movement: growFrom({ x: 12, y: 12 }),
  },
  'link-preview': {
    moving: readKitShapes('link'),
    movement: slide({ x: 2 }),
  },
  'model-selector': {
    still: [box({ x: 6, y: 6, width: 12, height: 12, corner: 2.5 })],
    moving: [
      line('M9.500 3v3M14.500 3v3M9.500 18v3M14.500 18v3'),
      line('M3 9.500h3M3 14.500h3M18 9.500h3M18 14.500h3'),
    ],
    movement: shimmer,
  },

  // Motion
  entrance: {
    still: [line('M8 17v3M12 17v4M16 17v3')],
    moving: [box({ x: 5, y: 3, width: 14, height: 11, corner: 3 })],
    movement: arriveFrom({ y: 5 }),
  },
  'number-ticker': {
    still: [
      box({ x: 3, y: 5, width: 18, height: 14, corner: 3.5 }),
      line('M12 5v14'),
    ],
    moving: [
      line('M6.250 10.250L8 9v6'),
      line(
        'M14.750 10.500c0-2 3.500-2 3.500 0 0 1.500-3.500 3-3.500 4.500h3.500',
      ),
    ],
    movement: arriveFrom({ y: 2.5 }),
  },
  typewriter: {
    still: [
      line('M3.5 20.5V16l2.5-5h12l2.5 5v4.5z'),
      dot(8, 14.75),
      dot(12, 14.75),
      dot(16, 14.75),
      line('M8.5 17.75h7'),
    ],
    moving: [line('M7.5 11V3.5h9V11M10 7h4')],
    movement: slide({ x: -2.5 }),
  },
  'shimmer-text': {
    still: [line('M3.500 8V6h11v2M9 6v13.500M6.500 19.500h5')],
    moving: [
      line(
        'M17.500 10.500c.500 2.500 1.250 3.250 3.750 3.750-2.500.500-3.250 1.250-3.750 3.750-.500-2.500-1.250-3.250-3.750-3.750 2.500-.500 3.250-1.250 3.750-3.750z',
      ),
    ],
    movement: slide({ x: -6, y: -5 }),
  },
  marquee: {
    still: [line('M3 5.500h18M3 18.500h18')],
    moving: [line('M19 12H5.500M9 8.500L5.500 12 9 15.500')],
    movement: slide({ x: -2.5 }),
  },
  'flip-card': {
    moving: [
      line('M5 5.500l9-2.500v18l-9-2.500z'),
      line('M17.500 7.500c3 2.500 3 6.500 0 9M17.250 13.500l.250 3 3-.250'),
    ],
    movement: turn(15, { x: 9.5, y: 12 }),
  },
  'departure-board': {
    still: [line('M3 20.5h18')],
    moving: [
      line(
        'M3.5 10.5l2-1 3 2 3.5-1.75-4-4.5 2.5-1.25 5.25 3 2.75-1.25a2 2 0 0 1 1.5 3.75L8 16z',
      ),
    ],
    movement: slide({ x: 2, y: -2 }),
  },
  'moving-background': {
    still: [box({ x: 3.5, y: 4, width: 17, height: 16, corner: 3.5 })],
    moving: [
      line('M3.500 10c3-2.500 5.500-2.500 8.500 0s5.500 2.500 8.500 0'),
      line('M3.500 15c3-2.500 5.500-2.500 8.500 0s5.500 2.500 8.500 0'),
    ],
    movement: wave,
  },
  'glow-border': {
    still: [box({ x: 3.5, y: 8.25, width: 17, height: 7.5, corner: 3.75 })],
    moving: [
      line('M12 3v2.25M6 3.75l1.25 1.75M18 3.75L16.75 5.5'),
      line('M12 21v-2.25M6 20.25l1.25-1.75M18 20.25l-1.25-1.75'),
    ],
    movement: shimmer,
  },
  'tilt-card': {
    moving: [
      line(
        'M7.500 5h9a1.500 1.500 0 0 1 1.450 1.100L21 19H3L6.050 6.100A1.500 1.500 0 0 1 7.500 5z',
      ),
      line('M9 10h6M8.250 14h7.500'),
    ],
    movement: growFrom({ x: 12, y: 19 }),
  },
  'rotating-words': {
    still: [line('M8.500 12h7')],
    moving: [
      line('M4.750 9.500a7.750 7.750 0 0 1 13.750-2M18.750 3.500v4.250H14.500'),
      line(
        'M19.250 14.500a7.750 7.750 0 0 1-13.750 2M5.250 20.500v-4.250H9.500',
      ),
    ],
    movement: turn(45),
  },
  // The one that was picked grows between the others.
  'bubble-choice': {
    still: [circle(5.5, 7, 2.5), circle(6.5, 17.5, 3.25), circle(19, 18.75, 2)],
    moving: [circle(14.5, 9, 5.5)],
    movement: growFrom({ x: 14.5, y: 9 }, 0.6),
  },
  'compare-changes': {
    still: [line('M12 3.5v17'), line('M4 12h4.5')],
    moving: [line('M15.500 12h4.500M17.750 9.750v4.500')],
    movement: growFrom({ x: 17.75, y: 12 }, 0.4),
  },
  'deep-carousel': {
    still: [
      line(
        'M6.500 7H4.500A1.500 1.500 0 0 0 3 8.500v7A1.500 1.500 0 0 0 4.500 17h2',
      ),
      line(
        'M17.500 7h2A1.500 1.500 0 0 1 21 8.500v7a1.500 1.500 0 0 1-1.500 1.500h-2',
      ),
    ],
    moving: [box({ x: 6.5, y: 4, width: 11, height: 16, corner: 2.5 })],
    movement: growFrom({ x: 12, y: 12 }, 0.8),
  },
  'flying-comments': {
    still: [line('M3 5.500h8M3 19h11')],
    moving: [box({ x: 8, y: 9, width: 13, height: 6.5, corner: 3.25 })],
    movement: arriveFrom({ x: 6 }),
  },
}
