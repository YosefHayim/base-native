import { createContext } from 'react'
import type { Direction } from 'touchmade/direction'
import type { ThemeMode } from 'touchmade/theme-toggle'

import type { PhoneKind } from '../phone-stage'
import type { SettingValues } from '../playground-section/settings'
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
  // One hint stands below both phones, so the stage shows it.
  onHint: (hint: string | undefined) => void
}

// What a whole app screen stands on: a phone of the stage, or a window that is
// already the screen of a device.
type ScreenGround = PhoneGround | { kind: 'window' }

export const ScreenGroundContext = createContext<ScreenGround | null>(null)
