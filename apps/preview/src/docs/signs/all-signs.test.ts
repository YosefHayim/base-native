import { expect, test } from 'vitest'

import { docsGroups } from '@/docs/shell/docs-groups'
import { readSign, signLists } from './all-signs'
import type { ListSign } from './list-sign'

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
  return signLists.flatMap(function readList(signs) {
    return Object.entries(signs).map(function nameDrawing([name, sign]) {
      return { name, drawing: writeDrawing(sign) }
    })
  })
}

test('every page of the list has a sign', () => {
  const links = docsGroups.flatMap(function readLinks(group) {
    return group.links
  })

  const linksWithoutSign = links.filter(function hasNoSign({ href }) {
    try {
      return readSign(href) == null
    } catch {
      return true
    }
  })

  expect(links.length).toBeGreaterThan(300)
  expect(linksWithoutSign).toEqual([])
})

test('no two pages share one drawing', () => {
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
  const signs = signLists.flatMap(function readSigns(list) {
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
