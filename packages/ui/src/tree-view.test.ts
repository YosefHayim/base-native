import { describe, expect, test } from 'vitest'

import { TreeView } from './tree-view'

function stylesTheElementThatHoldsTheBranches() {
  const spacing = { marginTop: 12, gap: 8 }
  const contracts = { children: [], label: 'Contracts', mark: null }

  const tree = TreeView({
    branches: [contracts],
    density: 'simple',
    showsConnectors: false,
    showsMarks: false,
    style: spacing,
  })

  expect(tree.props).toMatchObject({
    style: [expect.anything(), spacing],
    children: [{ key: 'Contracts' }],
  })
}

describe('TreeView', function describeTreeView() {
  test(
    'applies the given style once, around the branches themselves',
    stylesTheElementThatHoldsTheBranches,
  )
})
