import type { Meta, StoryObj } from '@storybook/react-native'
import { View } from 'react-native'
import { expect, userEvent, within } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/chip-group.json'
import { ChipGroupExamples } from '@/examples/choices/chip-group-examples'
import { ChipGroupShowcase } from '@/examples/choices/chip-group-showcase'

const meta = {
  title: 'Chip group',
  component: ChipGroupExamples,
} satisfies Meta<typeof ChipGroupExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

export const Preview: Story = {
  play: async function reachLimit({ canvasElement }: PlayStep) {
    const group = within(canvasElement).getByRole('group', {
      name: copy.limitLabel,
    })
    const interests = within(group)
    const page = within(canvasElement)

    await userEvent.click(interests.getByRole('checkbox', { name: 'Music' }))
    await expect(
      interests.getByRole('checkbox', { name: 'Music' }),
    ).not.toBeChecked()
    await expect(page.getAllByText('3 at most')[0]).toBeVisible()

    await userEvent.click(interests.getByRole('checkbox', { name: 'Sea' }))
    await userEvent.click(interests.getByRole('checkbox', { name: 'Music' }))
    await expect(
      interests.getByRole('checkbox', { name: 'Music' }),
    ).toBeChecked()
  },
}

export const Showcase: Story = {
  render: function showShowcase() {
    return <ChipGroupShowcase />
  },
  play: async function filterPlaces({ canvasElement }: PlayStep) {
    const page = within(canvasElement)

    await userEvent.click(page.getByRole('button', { name: '4 more' }))
    await userEvent.click(page.getByRole('checkbox', { name: 'Printer, 2' }))
    await userEvent.click(page.getByRole('button', { name: 'Show fewer' }))

    // Folding hides the rest, but not what was chosen.
    await expect(
      page.getByRole('checkbox', { name: 'Printer, 2' }),
    ).toBeChecked()
    await expect(
      page.queryByRole('checkbox', { name: 'Bike rack, 3' }),
    ).toBeNull()
    await expect(page.getByRole('button', { name: copy.showOne })).toBeVisible()

    page.getByRole('radio', { name: 'Any time' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(page.getByRole('radio', { name: 'Before 8' })).toBeChecked()
  },
}

export const RightToLeft: Story = {
  render: function showRightToLeft() {
    return (
      <DirectionProvider direction="rtl">
        <View dir="rtl">
          <ChipGroupShowcase />
        </View>
      </DirectionProvider>
    )
  },
}
