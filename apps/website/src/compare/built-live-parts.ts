import type { ComponentType } from 'react'
import { ChartShowcase } from '@/components/charts/chart/showcase'
import { LiveChartShowcase } from '@/components/charts/live-chart/showcase'
import { RatingShowcase } from '@/components/choices/rating/showcase'
import { SelectShowcase } from '@/components/choices/select/showcase'
import { CalendarShowcase } from '@/components/dates-and-times/calendar/showcase'
import { ToastShowcase } from '@/components/feedback/toast/showcase'
import { InputOTPShowcase } from '@/components/fields/input-otp/showcase'
import { SignaturePadShowcase } from '@/components/fields/signature-pad/showcase'
import { CarouselShowcase } from '@/components/layout/carousel/showcase'
import { ReorderListShowcase } from '@/components/lists-and-tables/reorder-list/showcase'
import { QrCodeShowcase } from '@/components/media/qr-code/showcase'
import { DepartureBoardShowcase } from '@/components/motion/departure-board/showcase'
import { SheetShowcase } from '@/components/overlays/sheet/showcase'
import { CardWalletShowcase } from '@/components/play/card-wallet/showcase'
import { TurningMedalShowcase } from '@/components/play/turning-medal/showcase'
import { SliderShowcase } from '@/components/sliders/slider/showcase'
import { ProfileExample } from '@/docs/example-apps/profile-example'
import { ExampleCheckout } from '@/docs/example-apps/shop-example'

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
