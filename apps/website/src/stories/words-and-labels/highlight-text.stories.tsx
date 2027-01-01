import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/highlight-text.json'
import { HighlightTextShowcase } from '@/examples/words-and-labels/highlight-text-showcase'

const meta = {
  title: 'Highlight text',
  component: HighlightTextShowcase,
} satisfies Meta<typeof HighlightTextShowcase>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function followTheSearch({ canvas, userEvent }: PlayStep) {
  const search = canvas.getByRole('textbox', { name: copy.searchLabel })

  await expect(canvas.getAllByText('Crème')).toHaveLength(1)
  await expect(canvas.getByText('CRÈME')).toBeVisible()

  await userEvent.clear(search)
  await userEvent.type(search, 'apples warm')

  await expect(canvas.getByText('Warm apples')).toBeVisible()
  await expect(canvas.queryByText('CRÈME')).toBeNull()
}

export const TheMarksFollowTheSearch: Story = { play: followTheSearch }
