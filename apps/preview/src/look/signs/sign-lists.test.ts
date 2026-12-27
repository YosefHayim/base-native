import { expect, test } from 'vitest'

import type { ListSign } from '../list/signs'
import { signLists } from './sign-lists'

interface NamedDrawing {
  name: string
  drawing: string
}

// The same shapes in another order are still the same picture.
function writeDrawing({ still = [], moving }: ListSign): string {
  const shapes = [...still, ...moving].map(function writeShape(shape) {
    return JSON.stringify(shape)
  })

  return shapes.sort().join(' ')
}

function listDrawings(): NamedDrawing[] {
  return Object.values(signLists).flatMap(function readList(signs) {
    return Object.entries(signs).map(function nameDrawing([name, sign]) {
      return { name, drawing: writeDrawing(sign) }
    })
  })
}

test('no two components share one drawing', () => {
  const drawings = listDrawings()

  const repeatedNames = drawings.filter(function isRepeated(sign) {
    const firstSign = drawings.find(function hasSameDrawing({ drawing }) {
      return drawing == sign.drawing
    })

    return firstSign != sign
  })

  expect(repeatedNames).toEqual([])
})

test('a component is drawn in one list only', () => {
  const names = listDrawings().map(function readName({ name }) {
    return name
  })

  expect(names).toHaveLength(new Set(names).size)
})

test('the parts of a sign can be told apart', () => {
  const signs = Object.values(signLists).flatMap(function readSigns(list) {
    return Object.entries(list)
  })

  const unclearNames = signs.filter(function hasTwins([, sign]) {
    const { still = [], moving } = sign

    return [still, moving].some(function repeatsPart(shapes) {
      const ids = shapes.map(function readId({ id }) {
        return id
      })

      return new Set(ids).size != ids.length
    })
  })

  expect(unclearNames).toEqual([])
})
