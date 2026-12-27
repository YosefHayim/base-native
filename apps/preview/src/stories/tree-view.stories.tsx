import type { Meta, StoryObj } from '@storybook/react-native'
import { design } from 'base-native/design'
import { type TreeBranch, type TreeSize, TreeView } from 'base-native/tree-view'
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
    maxWidth: design.dialogMaxWidth,
    width: '100%',
  },
})

interface TreeViewStoryProps {
  density: TreeSize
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
      size={density}
      showConnectors={showsConnectors}
      showMarks={showsMarks}
      defaultOpen={startsOpen}
      style={looks.tree}
    />
  )
}

const meta = {
  title: 'Tree view',
  component: TreeViewStory,
  args: {
    density: 'sm',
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
    density: 'md',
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
