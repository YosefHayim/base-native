import type { Meta, StoryObj } from '@storybook/react-native'
import {
  TreeView,
  type TreeBranch,
  type TreeDensity,
} from 'base-native/tree-view'
import { theme } from 'base-native/theme'
import { StyleSheet } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/tree-view.json'

const workshopBranches = [
  {
    label: copy.workshop,
    mark: copy.workshopMark,
    children: [
      {
        label: copy.clay,
        mark: copy.clayMark,
        children: [],
      },
      {
        label: copy.glaze,
        mark: copy.glazeMark,
        children: [],
      },
    ],
  },
] satisfies readonly TreeBranch[]

const looks = StyleSheet.create({
  tree: {
    maxWidth: theme.dialogMaxWidth,
    width: '100%',
  },
})

interface TreeViewStoryProps {
  density: TreeDensity
  showsConnectors: boolean
  showsMarks: boolean
  startsOpen: boolean
}

function TreeViewStory({
  density,
  showsConnectors,
  showsMarks,
  startsOpen,
}: TreeViewStoryProps) {
  return (
    <TreeView
      branches={workshopBranches}
      density={density}
      showsConnectors={showsConnectors}
      showsMarks={showsMarks}
      startsOpen={startsOpen}
      style={looks.tree}
    />
  )
}

const meta = {
  title: 'Tree view',
  component: TreeViewStory,
  args: {
    density: 'simple',
    showsConnectors: false,
    showsMarks: false,
    startsOpen: false,
  },
} satisfies Meta<typeof TreeViewStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openTheWorkshop({ canvas, userEvent }: PlayStep) {
  const hiddenClay = canvas.queryByText(copy.clay)

  await expect(hiddenClay).toBeNull()

  const workshopBranch = canvas.getByRole('button', { name: copy.workshop })

  await userEvent.click(workshopBranch)

  const shownClay = canvas.getByText(copy.clay)

  await expect(shownClay).toBeVisible()
}

export const Simple: Story = {
  play: openTheWorkshop,
}

export const Medium: Story = {
  args: {
    density: 'medium',
  },
}

export const Icons: Story = {
  args: {
    showsMarks: true,
    startsOpen: true,
  },
}

export const Connectors: Story = {
  args: {
    showsConnectors: true,
    startsOpen: true,
  },
}
