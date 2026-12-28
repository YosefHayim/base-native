import { Children, isValidElement, type ReactNode } from 'react'
import { expect, test } from 'vitest'

import { design } from './design'
import type { SceneShape } from './theme-scene'
import { SceneButton } from './theme-scene-art'
import { pickSceneColors } from './theme-scene-looks'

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
