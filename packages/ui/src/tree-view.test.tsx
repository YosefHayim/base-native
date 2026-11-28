import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { type TreeBranch, TreeView } from './tree-view'

const branches: readonly TreeBranch[] = [
  {
    label: 'Sources',
    mark: 'S',
    children: [{ label: 'index.ts', mark: null, children: [] }],
  },
]

function renderTree(startsOpen: boolean) {
  return render(
    <TreeView
      branches={branches}
      density="simple"
      entrance="none"
      showsConnectors={false}
      showsMarks
      startsOpen={startsOpen}
    />,
  )
}

async function opensABranchOnPress() {
  const view = await renderTree(false)

  expect(view.queryByText('index.ts')).toBeNull()

  await fireEvent.press(view.getByRole('button', { name: 'Sources' }))

  expect(view.getByText('index.ts')).toBeTruthy()
}

async function startsWithTheBranchOpen() {
  const view = await renderTree(true)

  expect(view.getByText('index.ts')).toBeTruthy()
}

describe('TreeView', function describeTreeView() {
  test('opens a branch on press', opensABranchOnPress)
  test('starts with the branch open', startsWithTheBranchOpen)
})
