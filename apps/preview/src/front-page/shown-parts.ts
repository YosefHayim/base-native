import type { RowColumn, RowPart, RowSide } from './row-part'
import { ROW_PHONE_HEIGHT, ROW_PHONE_WIDTH } from './row-phones/row-phone'

const phoneSize = {
  look: 'phone',
  width: ROW_PHONE_WIDTH,
  height: ROW_PHONE_HEIGHT,
} as const

// Phones and single parts take turns, and no two neighbors are equally wide.
const dayColumns: readonly RowColumn[] = [
  [
    {
      name: 'Dial',
      href: '/components/dial',
      command: 'npx touchmade add dial',
      look: 'free',
      width: 270,
      height: 378,
    },
  ],
  [
    {
      name: 'Checkout screen',
      href: '/components/checkout-screen',
      command: 'npx touchmade add checkout-screen',
      ...phoneSize,
    },
  ],
  [
    {
      name: 'Chart',
      href: '/components/chart',
      command: 'npx touchmade add chart',
      look: 'sheet',
      width: 500,
      height: 323,
    },
    {
      name: 'Avatar',
      href: '/components/avatar',
      command: 'npx touchmade add avatar',
      look: 'free',
      width: 500,
      height: 84,
    },
  ],
  [
    {
      name: 'Switch',
      href: '/components/switch',
      command: 'npx touchmade add switch',
      look: 'brand',
      width: 250,
      height: 250,
    },
    {
      name: 'Rating',
      href: '/components/rating',
      command: 'npx touchmade add rating-stars',
      look: 'free',
      width: 250,
      height: 80,
    },
  ],
  [
    {
      name: 'Call screen',
      href: '/components/call-screen',
      command: 'npx touchmade add call-screen',
      ...phoneSize,
    },
  ],
  [
    {
      name: 'Calendar',
      href: '/components/calendar',
      command: 'npx touchmade add calendar',
      look: 'free',
      width: 316,
      height: 569,
      scale: 0.86,
    },
  ],
  [
    {
      name: 'Inbox screen',
      href: '/components/inbox-screen',
      command: 'npx touchmade add inbox-screen',
      ...phoneSize,
    },
  ],
  [
    {
      name: 'Audio player',
      href: '/components/audio-player',
      command: 'npx touchmade add audio-player',
      look: 'sheet',
      width: 460,
      height: 362,
    },
    {
      name: 'Confirm slider',
      href: '/components/confirm-slider',
      command: 'npx touchmade add confirm-slider',
      look: 'free',
      width: 460,
      height: 56,
    },
  ],
  [
    {
      name: 'Profile screen',
      href: '/components/profile-screen',
      command: 'npx touchmade add profile-screen',
      ...phoneSize,
    },
  ],
  [
    {
      name: 'Seat map',
      href: '/components/seat-map',
      command: 'npx touchmade add seat-map',
      look: 'sheet',
      width: 350,
      height: 608,
      scale: 0.8,
    },
  ],
  [
    {
      name: 'Dashboard screen',
      href: '/components/dashboard-screen',
      command: 'npx touchmade add dashboard-screen',
      ...phoneSize,
    },
  ],
]

const nightColumns: readonly RowColumn[] = [
  [
    {
      name: 'Candlestick chart',
      href: '/components/candlestick-chart',
      command: 'npx touchmade add candlestick-chart',
      look: 'sheet',
      width: 500,
      height: 515,
      scale: 0.92,
    },
  ],
  [
    {
      name: 'Unlock screen',
      href: '/components/unlock-screen',
      command: 'npx touchmade add unlock-screen',
      ...phoneSize,
    },
  ],
  [
    {
      name: 'Day ring',
      href: '/components/day-ring',
      command: 'npx touchmade add day-ring',
      look: 'free',
      width: 300,
      height: 405,
    },
  ],
  [
    {
      name: 'Kanban board',
      href: '/components/kanban-board',
      command: 'npx touchmade add kanban-board',
      look: 'sheet',
      width: 520,
      height: 481,
    },
  ],
  [
    {
      name: 'Paywall screen',
      href: '/components/paywall-screen',
      command: 'npx touchmade add paywall-screen',
      ...phoneSize,
    },
  ],
  [
    {
      name: 'Slider',
      href: '/components/slider',
      command: 'npx touchmade add slider',
      look: 'brand',
      width: 390,
      height: 170,
    },
    {
      name: 'Credit card',
      href: '/components/credit-card',
      command: 'npx touchmade add credit-card',
      look: 'free',
      width: 390,
      height: 246,
    },
  ],
  [
    {
      name: 'Voice orb',
      href: '/components/voice-orb',
      command: 'npx touchmade add voice-orb',
      look: 'free',
      width: 290,
      height: 485,
    },
  ],
  [
    {
      name: 'Settings screen',
      href: '/components/settings-screen',
      command: 'npx touchmade add settings-screen',
      ...phoneSize,
    },
  ],
  [
    {
      name: 'Map stops',
      href: '/components/map-stops',
      command: 'npx touchmade add map-stops',
      look: 'sheet',
      width: 440,
      height: 788,
      scale: 0.72,
    },
  ],
  [
    {
      name: 'Order tracking screen',
      href: '/components/order-tracking-screen',
      command: 'npx touchmade add order-tracking-screen',
      ...phoneSize,
    },
  ],
  [
    {
      name: 'Item',
      href: '/components/item',
      command: 'npx touchmade add item',
      look: 'sheet',
      width: 330,
      height: 300,
    },
    {
      name: 'One-time code',
      href: '/components/input-otp',
      command: 'npx touchmade add input-otp',
      look: 'free',
      width: 236,
      height: 36,
      scale: 1.4,
    },
  ],
  [
    {
      name: 'Savings jar',
      href: '/components/savings-jar',
      command: 'npx touchmade add savings-jar',
      look: 'free',
      width: 280,
      height: 536,
      scale: 0.88,
    },
  ],
]

export const shownColumns: Record<RowSide, readonly RowColumn[]> = {
  day: dayColumns,
  night: nightColumns,
}

// In the order in which a keyboard walks through a row.
export const shownParts: Record<RowSide, readonly RowPart[]> = {
  day: dayColumns.flat(),
  night: nightColumns.flat(),
}
