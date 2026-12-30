import { describe, expect, test } from 'vitest'

import { listStrokes } from './line-sign-strokes'

const look = { color: 'black', size: 16, thickness: 2 }

describe('A sign made of lines', () => {
  test('draws one line between each corner and the next one', () => {
    const corners = [
      { x: 2, y: 8 },
      { x: 6, y: 12 },
      { x: 14, y: 4 },
    ]

    expect(listStrokes(corners, look)).toHaveLength(2)
  })

  test('puts the line on its two corners, with a round end past each', () => {
    const corners = [
      { x: 3, y: 8 },
      { x: 13, y: 8 },
    ]
    const [stroke] = listStrokes(corners, look)

    expect(stroke?.look).toMatchObject({
      left: 2,
      top: 7,
      width: 12,
      height: 2,
    })
  })

  test('turns the line towards the next corner', () => {
    const corners = [
      { x: 0, y: 0 },
      { x: 8, y: 8 },
    ]
    const [stroke] = listStrokes(corners, look)

    expect(stroke?.look.transform).toEqual([{ rotate: `${Math.PI / 4}rad` }])
  })

  test('grows with the size of the sign', () => {
    const corners = [
      { x: 3, y: 8 },
      { x: 13, y: 8 },
    ]
    const [stroke] = listStrokes(corners, { ...look, size: 32 })

    expect(stroke?.look.width).toBe(22)
  })
})
