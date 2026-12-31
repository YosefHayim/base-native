import { useImperativeHandle } from 'react'
import { useDesign } from '../design/design-provider'
import type { SceneChoice, ScenePlayerProps } from './scene-choice'
import { SceneButton } from './theme-scene/art'
import { pickSceneColors } from './theme-scene/looks'
import {
  drawScene,
  RESTING_PROMISE,
  type ThemeScene,
} from './theme-scene/theme-scene'
import { useThemeScene } from './use-theme-scene'
import type { ThemeMode } from './use-theme-spread'

// A scene together with everything that plays it.
export interface PlayableScene extends ThemeScene, SceneChoice {
  name: string
}

interface PlayerOfSceneProps extends ScenePlayerProps {
  scene: ThemeScene
}

interface RestingSceneButtonProps {
  scene: ThemeScene
  colorMode: ThemeMode
}

export function makePlayable(scene: ThemeScene): PlayableScene {
  return {
    ...scene,

    showPlayer(settings) {
      return <PlayerOfScene {...settings} scene={scene} />
    },

    showRestingButton(colorMode) {
      return <RestingSceneButton colorMode={colorMode} scene={scene} />
    },
  }
}

function PlayerOfScene({ controlsRef, ...settings }: PlayerOfSceneProps) {
  const controls = useThemeScene(settings)

  useImperativeHandle(controlsRef, function giveControls() {
    return controls
  })

  return null
}

// The first picture of the scene, so the button looks the same before and in it.
function RestingSceneButton({ scene, colorMode }: RestingSceneButtonProps) {
  const design = useDesign()
  const middle = BUTTON_SIZE / 2

  const { art } = drawScene(scene, {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    button: { x: middle, y: middle },
    isGettingDark: colorMode == 'light',
    action: { kind: 'resting' },
    promise: RESTING_PROMISE,
  })

  const shapes = art
    .filter(function isDrawnNow({ theme }) {
      return theme == colorMode
    })
    .flatMap(function readShapes(ownArt) {
      return ownArt.shapes
    })

  return (
    <SceneButton
      colors={pickSceneColors(design)}
      height={BUTTON_SIZE}
      shapes={shapes}
      width={BUTTON_SIZE}
    />
  )
}

const BUTTON_SIZE = 44
