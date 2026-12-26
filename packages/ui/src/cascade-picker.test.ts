import { describe, expect, it } from 'vitest'

import {
  type CascadeTree,
  findOpenStep,
  findPath,
  searchTree,
} from './cascade-picker-tree'

const tree: CascadeTree = {
  options: [
    {
      id: 'evora',
      label: 'Évora',
      children: [{ id: 'malagueira', label: 'Malagueira' }],
    },
    { id: 'porto', label: 'Porto', hasChildren: true },
  ],
  loaded: {},
}

function readLabels(ids: string[]) {
  return findPath(tree, ids).map(function toLabel(option) {
    return option.label
  })
}

describe('cascade picker', () => {
  it('stops the path at a choice that is no longer there', () => {
    expect(readLabels(['evora', 'gone', 'malagueira'])).toEqual(['Évora'])
  })

  it('stays on the last step after the final choice', () => {
    const path = findPath(tree, ['evora', 'malagueira'])

    expect(findOpenStep(path)).toBe(1)
  })

  it('opens the next step for choices that are still to be loaded', () => {
    const path = findPath(tree, ['porto'])

    expect(findOpenStep(path)).toBe(1)
  })

  it('follows the path into choices that were loaded later', function check() {
    const loaded = { porto: [{ id: 'foz', label: 'Foz' }] }
    const path = findPath({ ...tree, loaded }, ['porto', 'foz'])

    expect(path.length).toBe(2)
  })

  it('finds a place at any level, with or without accents', () => {
    expect(searchTree(tree, 'evora')[0]?.length).toBe(1)
    expect(searchTree(tree, 'malag')[0]?.length).toBe(2)
  })

  it('finds nothing for an empty search', () => {
    expect(searchTree(tree, '  ')).toEqual([])
  })
})
