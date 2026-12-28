import type { ReactNode, RefObject } from 'react'
import type { GestureResponderEvent, ViewInstance } from 'react-native'

import type { ThemeMode } from './use-theme-spread'

// All that a button knows about a scene. The scene brings what plays it, so an
// app without scenes never gets any of it.
export interface SceneChoice {
  name: string
  showPlayer: (settings: ScenePlayerProps) => ReactNode
  // The round button of the scene while nothing plays.
  showRestingButton: (colorMode: ThemeMode) => ReactNode
}

// With isOnlyShown, a hand still holds the rope: show the theme, but don't save
// it yet.
export interface ThemeChange {
  isOnlyShown: boolean
}

export interface ScenePlayerProps {
  buttonRef: RefObject<ViewInstance | null>
  controlsRef: RefObject<SceneControls | null>
  colorMode: ThemeMode
  onColorModeChange: (themeMode: ThemeMode, change?: ThemeChange) => void
  // In milliseconds. Without it every scene takes its own time.
  duration: number | undefined
  // While the scene draws the button, the button itself stays empty.
  isOnStage: boolean
  onStageChange: (isOnStage: boolean) => void
}

export interface SceneControls {
  // False on a phone without ThemeScenePages.
  canPlay: boolean
  play: () => void
  startTouch: (event: GestureResponderEvent) => void
  moveTouch: (event: GestureResponderEvent) => void
  endTouch: () => void
}
