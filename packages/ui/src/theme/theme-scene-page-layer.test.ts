import { isValidElement, type ReactNode } from 'react'
import type { ViewStyle } from 'react-native'
import { expect, test } from 'vitest'

import { PageLayer } from './theme-scene-page-layer'

interface DrawnView {
  children?: ReactNode
  style: ViewStyle[]
}

function readStyle(view: ReactNode): ViewStyle {
  if (isValidElement<DrawnView>(view) == false) {
    return {}
  }

  return Object.assign({}, ...view.props.style)
}

test('a page that falls over never cuts into the page behind it', function staysAbove() {
  const fallingPage = PageLayer({
    children: 'My page',
    color: 'white',
    size: { width: 390, height: 800 },
    placed: {
      copy: 0,
      place: 2,
      piece: {
        page: 'old',
        board: {
          kind: 'board',
          pin: { x: 350, y: 60 },
          x: 0,
          y: 200,
          angle: -40,
          lean: -20,
        },
      },
    },
  })

  const flatView = readStyle(fallingPage)
  const leaningView = readStyle(fallingPage.props.children)

  // An iPhone only keeps pages apart when the views side by side are flat.
  expect(flatView.zIndex).toBe(2)
  expect(flatView.transform).toBeUndefined()
  expect(leaningView.transform).toContainEqual({ rotateX: '-20deg' })
})
