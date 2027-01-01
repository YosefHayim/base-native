import type { ComponentType } from 'react'
import { VoiceOrbCardPicture } from '@/components/ai/voice-orb/card-picture'
import { ConfirmSliderCardPicture } from '@/components/buttons/confirm-slider/card-picture'
import { LiveChartCardPicture } from '@/components/charts/live-chart/card-picture'
import { WaveProgressCardPicture } from '@/components/feedback/wave-progress/card-picture'
import { SwipeActionCardPicture } from '@/components/lists-and-tables/swipe-action/card-picture'
import { AudioPlayerCardPicture } from '@/components/media/audio-player/card-picture'
import { FlipCardCardPicture } from '@/components/motion/flip-card/card-picture'
import { TabBarCardPicture } from '@/components/navigation/tab-bar/card-picture'
import { ActionSheetCardPicture } from '@/components/overlays/action-sheet/card-picture'
import { ScratchCardCardPicture } from '@/components/play/scratch-card/card-picture'
import { PaywallScreenCardPicture } from '@/components/screens/paywall-screen/card-picture'
import { MoodSliderCardPicture } from '@/components/sliders/mood-slider/card-picture'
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
