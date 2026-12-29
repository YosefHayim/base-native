import type { ComponentType } from 'react'

import type { CatalogueHref } from '../component-groups'
import { ActionSheetSample } from '../samples/action-sheet-sample'
import { AudioPlayerSample } from '../samples/audio-player-sample'
import { ConfirmSliderSample } from '../samples/confirm-slider-sample'
import { FlipCardSample } from '../samples/flip-card-sample'
import { LiveChartSample } from '../samples/live-chart-sample'
import { MoodSliderSample } from '../samples/mood-slider-sample'
import { PaywallScreenSample } from '../samples/paywall-screen-sample'
import { ScratchCardSample } from '../samples/scratch-card-sample'
import { SwipeActionSample } from '../samples/swipe-action-sample'
import { TabBarSample } from '../samples/tab-bar-sample'
import { VoiceOrbSample } from '../samples/voice-orb-sample'
import { WaveProgressSample } from '../samples/wave-progress-sample'

interface GroupPreview {
  href: CatalogueHref
  Sample: ComponentType
}

// One component of every group, to try in the menu without leaving the page.
export const groupPreviews: Readonly<Record<string, GroupPreview>> = {
  screens: {
    href: '/components/paywall-screen',
    Sample: PaywallScreenSample,
  },
  actions: {
    href: '/components/confirm-slider',
    Sample: ConfirmSliderSample,
  },
  forms: { href: '/components/mood-slider', Sample: MoodSliderSample },
  navigation: { href: '/components/tab-bar', Sample: TabBarSample },
  overlays: { href: '/components/action-sheet', Sample: ActionSheetSample },
  feedback: { href: '/components/wave-progress', Sample: WaveProgressSample },
  play: { href: '/components/scratch-card', Sample: ScratchCardSample },
  motion: { href: '/components/flip-card', Sample: FlipCardSample },
  data: { href: '/components/live-chart', Sample: LiveChartSample },
  layout: { href: '/components/swipe-action', Sample: SwipeActionSample },
  chat: { href: '/components/voice-orb', Sample: VoiceOrbSample },
  'icons-and-media': {
    href: '/components/audio-player',
    Sample: AudioPlayerSample,
  },
}
