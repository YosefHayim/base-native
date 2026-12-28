import {
  type RefObject,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react'
import type { ViewInstance } from 'react-native'
import { sharedScenePages } from './theme-scene-pages'
import type {
  ScenePlayer,
  SceneStage,
  ThemeOfScene,
} from './theme-scene-player'

export interface SceneStageSettings {
  buttonRef: RefObject<ViewInstance | null>
  readAppTheme: () => ThemeOfScene
  // Ends when the new theme is on the screen.
  changeAppTheme: (theme: ThemeOfScene, isOnlyShown: boolean) => Promise<void>
}

export interface SceneTheatre extends SceneStage {
  // Follows mouse and finger as long as the button is there.
  connect: (player: ScenePlayer, wakeUp: () => void) => () => void
  open: () => void
  close: () => void
  // The second page of a phone only shows. Its button stays empty.
  isSecondPage: boolean
}

// A phone needs ThemeScenePages around its page to show both themes at once.
export function useSceneTheatre(
  settings: SceneStageSettings,
): SceneTheatre | null {
  const pages = useContext(sharedScenePages)
  const latestSettings = useRef(settings)

  useLayoutEffect(function rememberSettings() {
    latestSettings.current = settings
  })

  return useMemo(
    function buildTheatre() {
      if (pages == null) {
        return null
      }

      // eslint-disable-next-line react-hooks/refs -- only read while a scene plays
      return pages.createTheatre(latestSettings)
    },
    [pages],
  )
}
