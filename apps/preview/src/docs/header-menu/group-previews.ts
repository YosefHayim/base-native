import type { ComponentType } from 'react'
import { VoiceOrbCardPicture } from '@/docs/card-pictures/ai/voice-orb-card-picture'
import { ConfirmSliderCardPicture } from '@/docs/card-pictures/buttons/confirm-slider-card-picture'
import { LiveChartCardPicture } from '@/docs/card-pictures/charts/live-chart-card-picture'
import { WaveProgressCardPicture } from '@/docs/card-pictures/feedback/wave-progress-card-picture'
import { SwipeActionCardPicture } from '@/docs/card-pictures/lists-and-tables/swipe-action-card-picture'
import { AudioPlayerCardPicture } from '@/docs/card-pictures/media/audio-player-card-picture'
import { FlipCardCardPicture } from '@/docs/card-pictures/motion/flip-card-card-picture'
import { TabBarCardPicture } from '@/docs/card-pictures/navigation/tab-bar-card-picture'
import { ActionSheetCardPicture } from '@/docs/card-pictures/overlays/action-sheet-card-picture'
import { ScratchCardCardPicture } from '@/docs/card-pictures/play/scratch-card-card-picture'
import { PaywallScreenCardPicture } from '@/docs/card-pictures/screens/paywall-screen-card-picture'
import { MoodSliderCardPicture } from '@/docs/card-pictures/sliders/mood-slider-card-picture'
import type { CatalogueHref } from '@/docs/catalogue/component-groups'

interface GroupPreview {
  href: CatalogueHref
  Sample: ComponentType
}

// One component of every group, to try in the menu without leaving the page.
export const groupPreviews: Readonly<Record<string, GroupPreview>> = {
  screens: {
    href: '/components/paywall-screen',
    Sample: PaywallScreenCardPicture,
  },
  actions: {
    href: '/components/confirm-slider',
    Sample: ConfirmSliderCardPicture,
  },
  forms: { href: '/components/mood-slider', Sample: MoodSliderCardPicture },
  navigation: { href: '/components/tab-bar', Sample: TabBarCardPicture },
  overlays: {
    href: '/components/action-sheet',
    Sample: ActionSheetCardPicture,
  },
  feedback: {
    href: '/components/wave-progress',
    Sample: WaveProgressCardPicture,
  },
  play: { href: '/components/scratch-card', Sample: ScratchCardCardPicture },
  motion: { href: '/components/flip-card', Sample: FlipCardCardPicture },
  data: { href: '/components/live-chart', Sample: LiveChartCardPicture },
  layout: { href: '/components/swipe-action', Sample: SwipeActionCardPicture },
  chat: { href: '/components/voice-orb', Sample: VoiceOrbCardPicture },
  'icons-and-media': {
    href: '/components/audio-player',
    Sample: AudioPlayerCardPicture,
  },
}
