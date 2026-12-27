import { createContext } from 'react'
import type { Direction } from 'touchmade/direction'
import type { ThemeMode } from 'touchmade/theme-toggle'

import type { SettingValues } from '../playground-section/settings'

// Everything the bar at the front of the stage and the settings can change.
export interface StageState {
  themeMode: ThemeMode
  direction: Direction
  // Goes up with every "Play again", so the component starts over.
  playCount: number
  isTryingSettings: boolean
  changedValues: SettingValues
  onChange: (settingId: string, nextValue: unknown) => void
}

export type StageDevice = 'iphone' | 'android' | 'tablet' | 'web'

export interface StageRoom {
  width: number
  height: number
}

// What a whole app screen stands on: a phone of the stage, or a window that is
// already the screen of a device.
export type ScreenGround =
  | { kind: 'phone'; device: 'iphone' | 'android'; room: StageRoom }
  | { kind: 'window' }

export const ScreenGroundContext = createContext<ScreenGround | null>(null)
