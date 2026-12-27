import type { ComponentType } from 'react'

import type { PlayStep } from './play-steps'
import type { SignName } from './signs'

interface Piece {
  // Every component loads when somebody points at it or next to it.
  load: () => Promise<ComponentType>
  // What it does by itself. Then it starts from the beginning.
  steps: readonly PlayStep[]
}

export const pieces: Record<SignName, Piece> = {
  button: {
    async load() {
      const { ButtonShowcase } = await import('@/pages/button-showcase')

      return ButtonShowcase
    },
    steps: [{ wait: 700 }, { press: 'Delete album' }, { wait: 4600 }],
  },
  switch: {
    async load() {
      const { SwitchShowcase } = await import('@/pages/switch-showcase')

      return SwitchShowcase
    },
    steps: [
      { wait: 600 },
      { press: 'Trip reminders' },
      { wait: 1100 },
      { press: 'Messages' },
      { wait: 1100 },
      { press: 'Trip reminders' },
      { wait: 1100 },
      { press: 'Messages' },
      { wait: 900 },
    ],
  },
  slider: {
    async load() {
      const { SliderShowcase } = await import('@/pages/slider-showcase')

      return SliderShowcase
    },
    steps: [
      { wait: 500 },
      { pushSlider: 0, key: 'ArrowRight', times: 14 },
      { wait: 900 },
      { pushSlider: 0, key: 'ArrowLeft', times: 14 },
      { wait: 700 },
    ],
  },
  dial: {
    async load() {
      const { DialShowcase } = await import('@/pages/dial-showcase')

      return DialShowcase
    },
    steps: [
      { wait: 500 },
      { pushSlider: 0, key: 'ArrowRight', times: 9 },
      { wait: 900 },
      { pushSlider: 0, key: 'ArrowLeft', times: 9 },
      { wait: 700 },
    ],
  },
  'tape-measure': {
    async load() {
      const { TapeMeasureShowcase } = await import(
        '@/pages/tape-measure-showcase'
      )

      return TapeMeasureShowcase
    },
    steps: [
      { wait: 500 },
      { pushSlider: 0, key: 'ArrowRight', times: 12 },
      { wait: 900 },
      { pushSlider: 0, key: 'ArrowLeft', times: 12 },
      { wait: 700 },
    ],
  },
  calendar: {
    async load() {
      const { CalendarPiece } = await import('./calendar-piece')

      return CalendarPiece
    },
    steps: [
      { wait: 700 },
      { press: '18' },
      { wait: 800 },
      { press: '22' },
      { wait: 1500 },
    ],
  },
  'date-picker': {
    async load() {
      const { DatePickerShowcase } = await import(
        '@/pages/date-picker-showcase'
      )

      return DatePickerShowcase
    },
    steps: [{ wait: 800 }, { press: 'Choose a day' }, { wait: 3600 }],
  },
  'day-ring': {
    async load() {
      const { DayRingShowcase } = await import('@/pages/day-ring-showcase')

      return DayRingShowcase
    },
    steps: [
      { wait: 500 },
      { pushSlider: 1, key: 'ArrowRight', times: 7 },
      { wait: 700 },
      { pushSlider: 0, key: 'ArrowLeft', times: 5 },
      { wait: 700 },
      { pushSlider: 1, key: 'ArrowLeft', times: 7 },
      { pushSlider: 0, key: 'ArrowRight', times: 5 },
      { wait: 700 },
    ],
  },
  tabs: {
    async load() {
      const { TabsShowcase } = await import('@/pages/tabs-showcase')

      return TabsShowcase
    },
    steps: [
      { wait: 900 },
      { press: 'Method' },
      { wait: 1300 },
      { press: 'Ingredients' },
      { wait: 900 },
    ],
  },
  dialog: {
    async load() {
      const { DialogShowcase } = await import('@/pages/dialog-showcase')

      return DialogShowcase
    },
    steps: [
      { wait: 700 },
      { press: 'Publish' },
      { wait: 2600 },
      { press: 'Not now' },
      { wait: 900 },
    ],
  },
  sheet: {
    async load() {
      const { SheetShowcase } = await import('@/pages/sheet-showcase')

      return SheetShowcase
    },
    steps: [
      { wait: 700 },
      { press: 'Choose a café' },
      { wait: 2600 },
      { press: 'Close' },
      { wait: 900 },
    ],
  },
  tooltip: {
    async load() {
      const { TooltipShowcase } = await import('@/pages/tooltip-showcase')

      return TooltipShowcase
    },
    steps: [
      { wait: 500 },
      { pointAt: 'MRR' },
      { wait: 1400 },
      { leave: 'MRR' },
      { wait: 150 },
      { pointAt: 'Churn' },
      { wait: 1400 },
      { leave: 'Churn' },
      { wait: 150 },
      { pointAt: 'ARPU' },
      { wait: 1400 },
      { leave: 'ARPU' },
      { wait: 600 },
    ],
  },
  toast: {
    async load() {
      const { ToastShowcase } = await import('@/pages/toast-showcase')

      return ToastShowcase
    },
    steps: [{ wait: 700 }, { press: 'Archive' }, { wait: 4200 }],
  },
  'tear-ticket': {
    async load() {
      const { TearTicketShowcase } = await import(
        '@/pages/tear-ticket-showcase'
      )

      return TearTicketShowcase
    },
    steps: [
      { wait: 700 },
      {
        pull: 'Tear off the stub for seat F7',
        through: [
          { x: 0.1, y: 0.3 },
          { x: 0.3, y: 0.6 },
          { x: 0.5, y: 1.3 },
          { x: 0.6, y: 2 },
        ],
      },
      { wait: 2600 },
    ],
  },
  'scratch-card': {
    async load() {
      const { ScratchCardShowcase } = await import(
        '@/pages/scratch-card-showcase'
      )

      return ScratchCardShowcase
    },
    steps: [
      { wait: 600 },
      {
        pull: 'Scratch here',
        through: [
          { x: 0.1, y: 0.25 },
          { x: 0.9, y: 0.3 },
          { x: 0.1, y: 0.5 },
          { x: 0.9, y: 0.55 },
          { x: 0.1, y: 0.75 },
          { x: 0.9, y: 0.8 },
        ],
      },
      { wait: 2400 },
    ],
  },
  confetti: {
    async load() {
      const { ConfettiShowcase } = await import('@/pages/confetti-showcase')

      return ConfettiShowcase
    },
    steps: [{ wait: 700 }, { press: 'Save the last $40' }, { wait: 3600 }],
  },
  'seat-map': {
    async load() {
      const { SeatMapShowcase } = await import('@/pages/seat-map-showcase')

      return SeatMapShowcase
    },
    steps: [{ wait: 1200 }, { press: 'Book F7 and F8' }, { wait: 2400 }],
  },
  message: {
    async load() {
      const { MessageShowcase } = await import('@/pages/message-showcase')

      return MessageShowcase
    },
    steps: [
      { wait: 600 },
      { typeInto: 'Reply to Nora', words: 'Signed off. They look great' },
      { wait: 500 },
      { press: 'Send' },
      { wait: 2600 },
    ],
  },
  'voice-orb': {
    async load() {
      const { VoiceOrbShowcase } = await import('@/pages/voice-orb-showcase')

      return VoiceOrbShowcase
    },
    steps: [{ wait: 300 }, { press: 'Play the note' }, { wait: 11000 }],
  },
  avatar: {
    async load() {
      const { AvatarShowcase } = await import('@/pages/avatar-showcase')

      return AvatarShowcase
    },
    steps: [
      { wait: 1100 },
      { press: 'Animals' },
      { wait: 1300 },
      { press: 'Worlds' },
      { wait: 1300 },
      { press: 'Signals' },
      { wait: 1300 },
      { press: 'Characters' },
    ],
  },
  chart: {
    async load() {
      const { ChartShowcase } = await import('@/pages/chart-showcase')

      return ChartShowcase
    },
    steps: [
      { wait: 1000 },
      { press: 'April' },
      { wait: 1200 },
      { press: 'Bars' },
      { wait: 1300 },
      { press: 'May' },
      { wait: 1200 },
    ],
  },
  table: {
    async load() {
      const { TableShowcase } = await import('@/pages/table-showcase')

      return TableShowcase
    },
    steps: [
      { wait: 700 },
      { press: 'Add one, Dark rye' },
      { wait: 700 },
      { press: 'Add one, Dark rye' },
      { wait: 700 },
      { press: 'Add one, Spelt' },
      { wait: 1400 },
      { press: 'Remove one, Spelt' },
      { wait: 500 },
      { press: 'Remove one, Dark rye' },
      { wait: 500 },
      { press: 'Remove one, Dark rye' },
      { wait: 900 },
    ],
  },
  skeleton: {
    async load() {
      const { SkeletonShowcase } = await import('@/pages/skeleton-showcase')

      return SkeletonShowcase
    },
    steps: [{ wait: 4600 }, { press: 'Load again' }],
  },
  'sign-in-screen': {
    async load() {
      const { SignInPiece } = await import('./sign-in-piece')

      return SignInPiece
    },
    steps: [
      { wait: 600 },
      { typeInto: 'Email', words: 'maya@harbourbooks.com' },
      { wait: 200 },
      { typeInto: 'Password', words: 'lighthouse' },
      { wait: 400 },
      { press: 'Sign in' },
      { wait: 2200 },
    ],
  },
}
