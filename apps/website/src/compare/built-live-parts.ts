import type { ComponentType } from 'react'

import { ProfileExample } from '@/docs/example-apps/profile-example'
import { ExampleCheckout } from '@/docs/example-apps/shop-example'
import { ChartShowcase } from '@/examples/charts/chart-showcase'
import { LiveChartShowcase } from '@/examples/charts/live-chart-showcase'
import { RatingShowcase } from '@/examples/choices/rating-showcase'
import { SelectShowcase } from '@/examples/choices/select-showcase'
import { CalendarShowcase } from '@/examples/dates-and-times/calendar-showcase'
import { ToastShowcase } from '@/examples/feedback/toast-showcase'
import { InputOTPShowcase } from '@/examples/fields/input-otp-showcase'
import { SignaturePadShowcase } from '@/examples/fields/signature-pad-showcase'
import { CarouselShowcase } from '@/examples/layout/carousel-showcase'
import { ReorderListShowcase } from '@/examples/lists-and-tables/reorder-list-showcase'
import { QrCodeShowcase } from '@/examples/media/qr-code-showcase'
import { DepartureBoardShowcase } from '@/examples/motion/departure-board-showcase'
import { SheetShowcase } from '@/examples/overlays/sheet-showcase'
import { CardWalletShowcase } from '@/examples/play/card-wallet-showcase'
import { TurningMedalShowcase } from '@/examples/play/turning-medal-showcase'
import { SliderShowcase } from '@/examples/sliders/slider-showcase'

import { CartOnDevices } from './cart-on-devices'
import type { LivePartName } from './live-parts'
import { MessagesScreen } from './messages-screen'
import { OwnButton } from './own-button'
import { TodayScreen } from './today-screen'

// Only the build may import this file: it holds every live part of the page, so
// all of them can be seen before their scripts are there.
export const builtLiveParts: Record<LivePartName, ComponentType> = {
  today: TodayScreen,
  messages: MessagesScreen,
  checkout: ExampleCheckout,
  profile: ProfileExample,
  'card-wallet': CardWalletShowcase,
  'departure-board': DepartureBoardShowcase,
  'turning-medal': TurningMedalShowcase,
  'live-chart': LiveChartShowcase,
  calendar: CalendarShowcase,
  'qr-code': QrCodeShowcase,
  slider: SliderShowcase,
  select: SelectShowcase,
  'reorder-list': ReorderListShowcase,
  'signature-pad': SignaturePadShowcase,
  rating: RatingShowcase,
  sheet: SheetShowcase,
  chart: ChartShowcase,
  toast: ToastShowcase,
  carousel: CarouselShowcase,
  'input-otp': InputOTPShowcase,
  'own-button': OwnButton,
  'cart-on-devices': CartOnDevices,
}
