import { Children, isValidElement, type ReactNode } from 'react'
import { expect, test } from 'vitest'

import { design } from '../design/design'
import { drawScene, RESTING_PROMISE, type SceneShape } from './theme-scene'
import { SceneArtLayer, SceneButton } from './theme-scene-art'
import { pickSceneColors } from './theme-scene-looks'
import { THEME_SCENES } from './theme-scenes'

interface DrawnProps {
  children?: ReactNode
  d?: string
  transform?: string
}

// Runs each part of the drawing, until only the paths are left.
function listDrawnPaths(node: ReactNode): DrawnProps[] {
  return Children.toArray(node).flatMap(function readPart(part) {
    if (isValidElement<DrawnProps>(part) == false) {
      return []
    }

    if (part.props.d != null) {
      return [part.props]
    }

    if (typeof part.type == 'function' && part.props.children == null) {
      const draw = part.type as (props: DrawnProps) => ReactNode

      return listDrawnPaths(draw(part.props))
    }

    return listDrawnPaths(part.props.children)
  })
}

function readKey(part: ReactNode): string | null {
  if (isValidElement(part)) {
    return part.key
  }

  return null
}

// Two parts of one list with the same key: a phone may leave one of them out.
function listRepeatedKeys(node: ReactNode): string[] {
  if (Array.isArray(node)) {
    const keys = node.map(readKey)

    const repeatedKeys = keys.filter(function isRepeated(key, place) {
      return key != null && keys.indexOf(key) != place
    })

    return [...repeatedKeys, ...node.flatMap(listRepeatedKeys)].map(String)
  }

  if (isValidElement<DrawnProps>(node) == false) {
    return []
  }

  if (typeof node.type == 'function' && node.props.children == null) {
    const draw = node.type as (props: DrawnProps) => ReactNode

    return listRepeatedKeys(draw(node.props))
  }

  return listRepeatedKeys(node.props.children)
}

const MOMENTS_OF_SCENE = 60

test.each(THEME_SCENES)(
  'a phone draws every part of the $name scene',
  function drawsEveryPart(scene) {
    const colors = pickSceneColors(design)
    const screen = { width: 390, height: 844, button: { x: 354, y: 36 } }

    for (const isGettingDark of [true, false]) {
      for (const step of Array(MOMENTS_OF_SCENE + 1).keys()) {
        const picture = drawScene(scene, {
          ...screen,
          isGettingDark,
          promise: RESTING_PROMISE,
          action: { kind: 'pressed', time: step / MOMENTS_OF_SCENE },
        })

        const drawing = SceneArtLayer({
          frame: {
            screen,
            isGettingDark,
            isPlaying: true,
            picture,
            ropeEnd: null,
          },
          colors: { light: colors, dark: colors },
          hasBothPages: true,
        })

        expect(listRepeatedKeys(drawing), `step ${step}`).toEqual([])
      }
    }
  },
)

test('a rope that takes the place of a moved shape is drawn where it hangs', function staysInPlace() {
  const rope: SceneShape = { path: 'M10 0L10 90', stroke: 'ink' }

  const drawing = SceneButton({
    shapes: [rope],
    colors: pickSceneColors(design),
    width: 44,
    height: 44,
  })

  const [drawnRope] = listDrawnPaths(drawing)

  // An iPhone only forgets the last transform when it gets a new one.
  expect(drawnRope?.transform).toBe('translate(0 0)')
})
