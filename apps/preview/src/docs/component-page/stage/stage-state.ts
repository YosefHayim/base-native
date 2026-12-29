import { createContext } from 'react'
import type { Direction } from 'touchmade/direction'
import type { ThemeMode } from 'touchmade/theme-toggle'
import type { SettingValues } from '@/docs/playground-section/settings'
import type { PhoneKind } from '@/docs/stages/phone-stage'
import type { WalkNoteWords } from '@/docs/stages/walk-note'
import type { ShownControl } from './first-control'

// Everything the bar at the front of the stage and the settings can change.
export interface StageState {
  themeMode: ThemeMode
  direction: Direction
  // Goes up with every "Play again", so the component starts over.
  playCount: number
  changedValues: SettingValues
  // Learns what the example gives its control, for the settings and the code.
  shownControl: ShownControl
  onChange: (settingId: string, nextValue: unknown) => void
  // The tablet is a window of its own, so this reaches it with the state.
  onNoteChange?: (note: WalkNoteWords | null) => void
}

export type StageDevice = 'phone' | 'tablet' | 'web'

export interface StageRoom {
  width: number
  height: number
}

export interface PhoneGround {
  kind: 'phone'
  device: PhoneKind
  phoneWidth: number
  // The room of this phone, with the free space on both sides of it.
  slotWidth: number
  // One hint stands below both phones, so the stage shows it.
  onHint: (device: PhoneKind, hint: string | undefined) => void
}

export interface WindowGround {
  kind: 'window'
  device: 'tablet' | 'web'
  // The browser around the app has a back button of its own.
  onBackChange?: (goBack: (() => void) | null) => void
  // What a walk says below the window.
  onNoteChange: StageState['onNoteChange']
}

// What a whole app screen stands on: a phone of the stage, or a window that is
// already the screen of a device.
type ScreenGround = PhoneGround | WindowGround

export const ScreenGroundContext = createContext<ScreenGround | null>(null)
