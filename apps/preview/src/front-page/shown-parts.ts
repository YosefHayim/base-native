import { TeamPiece } from '@/home/team-piece'
import { AudioPlayerShowcase } from '@/pages/audio-player-showcase'
import { CandlestickChartShowcase } from '@/pages/candlestick-chart-showcase'
import { DayRingShowcase } from '@/pages/day-ring-showcase'
import { DialShowcase } from '@/pages/dial-showcase'
import { KanbanBoardShowcase } from '@/pages/kanban-board-showcase'
import { MapStopsShowcase } from '@/pages/map-stops-showcase'
import { SavingsJarShowcase } from '@/pages/savings-jar-showcase'
import { SeatMapShowcase } from '@/pages/seat-map-showcase'
import { VoiceOrbShowcase } from '@/pages/voice-orb-showcase'

import {
  BareCard,
  LargeSlider,
  LargeSwitch,
  People,
  SixDigits,
  SlideToPay,
  Stars,
} from './brand-parts'
import type { RowColumn, RowPart, RowSide } from './row-part'
import {
  CallPhone,
  CheckoutPhone,
  DashboardPhone,
  InboxPhone,
  OrderTrackingPhone,
  PaywallPhone,
  ProfilePhone,
  ROW_PHONE_HEIGHT,
  ROW_PHONE_WIDTH,
  SettingsPhone,
  UnlockPhone,
} from './row-screens'
import { StayCalendar } from './stay-calendar'
import { WideChart } from './wide-chart'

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
      Part: DialShowcase,
    },
  ],
  [
    {
      name: 'Checkout screen',
      href: '/components/checkout-screen',
      command: 'npx touchmade add checkout-screen',
      ...phoneSize,
      Part: CheckoutPhone,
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
      Part: WideChart,
    },
    {
      name: 'Avatar',
      href: '/components/avatar',
      command: 'npx touchmade add avatar',
      look: 'free',
      width: 500,
      height: 84,
      Part: People,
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
      Part: LargeSwitch,
    },
    {
      name: 'Rating',
      href: '/components/rating',
      command: 'npx touchmade add rating-stars',
      look: 'free',
      width: 250,
      height: 80,
      Part: Stars,
    },
  ],
  [
    {
      name: 'Call screen',
      href: '/components/call-screen',
      command: 'npx touchmade add call-screen',
      ...phoneSize,
      Part: CallPhone,
    },
  ],
  [
    {
      name: 'Calendar',
      href: '/components/calendar',
      command: 'npx touchmade add calendar',
      look: 'free',
      width: 316,
      height: 570,
      scale: 0.86,
      Part: StayCalendar,
    },
  ],
  [
    {
      name: 'Inbox screen',
      href: '/components/inbox-screen',
      command: 'npx touchmade add inbox-screen',
      ...phoneSize,
      Part: InboxPhone,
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
      Part: AudioPlayerShowcase,
    },
    {
      name: 'Confirm slider',
      href: '/components/confirm-slider',
      command: 'npx touchmade add confirm-slider',
      look: 'free',
      width: 460,
      height: 56,
      Part: SlideToPay,
    },
  ],
  [
    {
      name: 'Profile screen',
      href: '/components/profile-screen',
      command: 'npx touchmade add profile-screen',
      ...phoneSize,
      Part: ProfilePhone,
    },
  ],
  [
    {
      name: 'Seat map',
      href: '/components/seat-map',
      command: 'npx touchmade add seat-map',
      look: 'sheet',
      width: 350,
      height: 609,
      scale: 0.8,
      Part: SeatMapShowcase,
    },
  ],
  [
    {
      name: 'Dashboard screen',
      href: '/components/dashboard-screen',
      command: 'npx touchmade add dashboard-screen',
      ...phoneSize,
      Part: DashboardPhone,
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
      height: 518,
      scale: 0.92,
      Part: CandlestickChartShowcase,
    },
  ],
  [
    {
      name: 'Unlock screen',
      href: '/components/unlock-screen',
      command: 'npx touchmade add unlock-screen',
      ...phoneSize,
      Part: UnlockPhone,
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
      Part: DayRingShowcase,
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
      Part: KanbanBoardShowcase,
    },
  ],
  [
    {
      name: 'Paywall screen',
      href: '/components/paywall-screen',
      command: 'npx touchmade add paywall-screen',
      ...phoneSize,
      Part: PaywallPhone,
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
      Part: LargeSlider,
    },
    {
      name: 'Credit card',
      href: '/components/credit-card',
      command: 'npx touchmade add credit-card',
      look: 'free',
      width: 390,
      height: 246,
      Part: BareCard,
    },
  ],
  [
    {
      name: 'Voice orb',
      href: '/components/voice-orb',
      command: 'npx touchmade add voice-orb',
      look: 'free',
      width: 290,
      height: 484,
      Part: VoiceOrbShowcase,
    },
  ],
  [
    {
      name: 'Settings screen',
      href: '/components/settings-screen',
      command: 'npx touchmade add settings-screen',
      ...phoneSize,
      Part: SettingsPhone,
    },
  ],
  [
    {
      name: 'Map stops',
      href: '/components/map-stops',
      command: 'npx touchmade add map-stops',
      look: 'sheet',
      width: 440,
      height: 787,
      scale: 0.72,
      Part: MapStopsShowcase,
    },
  ],
  [
    {
      name: 'Order tracking screen',
      href: '/components/order-tracking-screen',
      command: 'npx touchmade add order-tracking-screen',
      ...phoneSize,
      Part: OrderTrackingPhone,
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
      Part: TeamPiece,
    },
    {
      name: 'One-time code',
      href: '/components/input-otp',
      command: 'npx touchmade add input-otp',
      look: 'free',
      width: 236,
      height: 36,
      scale: 1.4,
      Part: SixDigits,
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
      Part: SavingsJarShowcase,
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
