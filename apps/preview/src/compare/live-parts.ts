import type { ComponentType } from 'react'

import { createLateParts } from '@/docs/window/late-parts'

// Each of them is a script of its own, so a visitor loads only what comes near.
const partLoaders = {
  async today() {
    return (await import('./today-screen')).TodayScreen
  },
  async messages() {
    return (await import('./messages-screen')).MessagesScreen
  },
  async checkout() {
    return (await import('@/docs/example-apps/shop-example')).ExampleCheckout
  },
  async profile() {
    return (await import('@/docs/example-apps/profile-example')).ProfileExample
  },
  async 'card-wallet'() {
    return (await import('@/examples/play/card-wallet-showcase'))
      .CardWalletShowcase
  },
  async 'departure-board'() {
    return (await import('@/examples/motion/departure-board-showcase'))
      .DepartureBoardShowcase
  },
  async 'turning-medal'() {
    return (await import('@/examples/play/turning-medal-showcase'))
      .TurningMedalShowcase
  },
  async 'live-chart'() {
    return (await import('@/examples/charts/live-chart-showcase'))
      .LiveChartShowcase
  },
  async calendar() {
    return (await import('@/examples/dates-and-times/calendar-showcase'))
      .CalendarShowcase
  },
  async 'qr-code'() {
    return (await import('@/examples/media/qr-code-showcase')).QrCodeShowcase
  },
  async slider() {
    return (await import('@/examples/sliders/slider-showcase')).SliderShowcase
  },
  async select() {
    return (await import('@/examples/choices/select-showcase')).SelectShowcase
  },
  async 'reorder-list'() {
    return (await import('@/examples/lists-and-tables/reorder-list-showcase'))
      .ReorderListShowcase
  },
  async 'signature-pad'() {
    return (await import('@/examples/fields/signature-pad-showcase'))
      .SignaturePadShowcase
  },
  async rating() {
    return (await import('@/examples/choices/rating-showcase')).RatingShowcase
  },
  async sheet() {
    return (await import('@/examples/overlays/sheet-showcase')).SheetShowcase
  },
  async chart() {
    return (await import('@/examples/charts/chart-showcase')).ChartShowcase
  },
  async toast() {
    return (await import('@/examples/feedback/toast-showcase')).ToastShowcase
  },
  async carousel() {
    return (await import('@/examples/layout/carousel-showcase'))
      .CarouselShowcase
  },
  async 'input-otp'() {
    return (await import('@/examples/fields/input-otp-showcase'))
      .InputOTPShowcase
  },
  async 'own-button'() {
    return (await import('./own-button')).OwnButton
  },
  async 'cart-on-devices'() {
    return (await import('./cart-on-devices')).CartOnDevices
  },
}

export type LivePartName = keyof typeof partLoaders

export const liveParts = createLateParts<LivePartName>(
  function loadLivePart(name): Promise<ComponentType> {
    return partLoaders[name]()
  },
)
