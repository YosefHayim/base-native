import type { ComponentType } from 'react'
import { ActionSheetCardPicture } from '../card-pictures/action-sheet-card-picture'
import { AudioPlayerCardPicture } from '../card-pictures/audio-player-card-picture'
import { ConfirmSliderCardPicture } from '../card-pictures/confirm-slider-card-picture'
import { FlipCardCardPicture } from '../card-pictures/flip-card-card-picture'
import { LiveChartCardPicture } from '../card-pictures/live-chart-card-picture'
import { MoodSliderCardPicture } from '../card-pictures/mood-slider-card-picture'
import { PaywallScreenCardPicture } from '../card-pictures/paywall-screen-card-picture'
import { ScratchCardCardPicture } from '../card-pictures/scratch-card-card-picture'
import { SwipeActionCardPicture } from '../card-pictures/swipe-action-card-picture'
import { TabBarCardPicture } from '../card-pictures/tab-bar-card-picture'
import { VoiceOrbCardPicture } from '../card-pictures/voice-orb-card-picture'
import { WaveProgressCardPicture } from '../card-pictures/wave-progress-card-picture'
import type { CatalogueHref } from '../component-groups'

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
