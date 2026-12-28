import type { ComponentType } from 'react'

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
import type { RowPartName } from './row-part-loaders'
import { CallPhone } from './row-phones/call-phone'
import { CheckoutPhone } from './row-phones/checkout-phone'
import { DashboardPhone } from './row-phones/dashboard-phone'
import { InboxPhone } from './row-phones/inbox-phone'
import { OrderTrackingPhone } from './row-phones/order-tracking-phone'
import { PaywallPhone } from './row-phones/paywall-phone'
import { ProfilePhone } from './row-phones/profile-phone'
import { SettingsPhone } from './row-phones/settings-phone'
import { UnlockPhone } from './row-phones/unlock-phone'
import { StayCalendar } from './stay-calendar'
import { WideChart } from './wide-chart'

// Only the build reads this file, to draw the first pictures of the rows.
export const builtRowParts: Readonly<Record<RowPartName, ComponentType>> = {
  Dial: DialShowcase,
  'Checkout screen': CheckoutPhone,
  Chart: WideChart,
  Avatar: People,
  Switch: LargeSwitch,
  Rating: Stars,
  'Call screen': CallPhone,
  Calendar: StayCalendar,
  'Inbox screen': InboxPhone,
  'Audio player': AudioPlayerShowcase,
  'Confirm slider': SlideToPay,
  'Profile screen': ProfilePhone,
  'Seat map': SeatMapShowcase,
  'Dashboard screen': DashboardPhone,
  'Candlestick chart': CandlestickChartShowcase,
  'Unlock screen': UnlockPhone,
  'Day ring': DayRingShowcase,
  'Kanban board': KanbanBoardShowcase,
  'Paywall screen': PaywallPhone,
  Slider: LargeSlider,
  'Credit card': BareCard,
  'Voice orb': VoiceOrbShowcase,
  'Settings screen': SettingsPhone,
  'Map stops': MapStopsShowcase,
  'Order tracking screen': OrderTrackingPhone,
  Item: TeamPiece,
  'One-time code': SixDigits,
  'Savings jar': SavingsJarShowcase,
}
