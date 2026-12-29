import type { Meta, StoryObj } from '@storybook/react-native'
import { View } from 'react-native'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/stacked-meter.json'
import { StackedMeterExamples } from '@/examples/charts/stacked-meter-examples'
import { StackedMeterShowcase } from '@/examples/charts/stacked-meter-showcase'

const meta = {
  title: 'Stacked meter',
  component: StackedMeterExamples,
} satisfies Meta<typeof StackedMeterExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

export const Preview: Story = {
  play: async function findOverspending({ canvasElement }: PlayStep) {
    const page = within(canvasElement)

    await expect(
      page.getByRole('img', {
        name: 'Trip budget, $150 too much, $1,950 of $1,800',
      }),
    ).toBeVisible()
  },
}

export const Showcase: Story = {
  render: function showShowcase() {
    return <StackedMeterShowcase />
  },
  play: async function lookAtTrash({ canvasElement }: PlayStep) {
    const page = within(canvasElement)
    const trash = page.getByRole('button', { name: 'Trash, 14.6 GB, 6%' })

    await userEvent.click(trash)
    await expect(trash).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getAllByText('91.5 GB free without it')[0]).toBeVisible()

    // What was promised is what comes true.
    await userEvent.click(page.getByRole('button', { name: copy.emptyTrash }))
    await waitFor(function checkFreeRoom() {
      expect(
        page.getByRole('img', {
          name: 'Storage, 91.5 GB free, 164.5 GB of 256 GB',
        }),
      ).toBeVisible()
    })
    await expect(
      page.getByRole('button', { name: 'Trash, 0 GB, 0%' }),
    ).toHaveAttribute('aria-pressed', 'false')
  },
}

export const RightToLeft: Story = {
  render: function showRightToLeft() {
    return (
      <DirectionProvider direction="rtl">
        <View dir="rtl">
          <StackedMeterShowcase />
        </View>
      </DirectionProvider>
    )
  },
}
