import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn } from 'storybook/test'
import { Tag } from 'touchmade/tag'

import copy from '@/copy/tag.json'
import { TagExamples } from '@/examples/words-and-labels/tag-examples'

const meta = {
  title: 'Tag',
  component: TagExamples,
} satisfies Meta<typeof TagExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const handleRemove = fn()

function showRemovableTag() {
  return <Tag entrance="none" label={copy.design} onRemove={handleRemove} />
}

async function pressTheCross({ canvas, userEvent }: PlayStep) {
  handleRemove.mockClear()

  const cross = canvas.getByRole('button', { name: `Remove ${copy.design}` })

  await userEvent.click(cross)
  await expect(handleRemove).toHaveBeenCalledOnce()
}

export const Default: Story = {}

export const CrossTellsTheApp: Story = {
  render: showRemovableTag,
  play: pressTheCross,
}
