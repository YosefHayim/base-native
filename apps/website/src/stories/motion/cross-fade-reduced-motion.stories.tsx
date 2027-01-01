import type { Meta, StoryObj } from '@storybook/react-native'
import { AccessibilityInfo } from 'react-native'
import { expect, spyOn } from 'storybook/test'
import { ChartShowcase } from '@/components/charts/chart/showcase'
import copy from '@/components/charts/chart/words.json'
import { holdMovements } from '@/stories/steps/held-movements'
import { wait } from '@/stories/steps/wait'
import { FormAndThanks } from './cross-fade-examples'

const settingArrivesWithin = 100

const meta = {
  title: 'Cross fade with reduced motion',
  component: FormAndThanks,
  // The controls ask the phone only once, so these stories have their own file.
  beforeEach() {
    spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  },
} satisfies Meta<typeof FormAndThanks>

export default meta

type Story = StoryObj<typeof meta>

export const ContentChangesAtOnce: Story = {
  async play({ canvas, userEvent }) {
    await wait(settingArrivesWithin)
    holdMovements()

    const send = canvas.getByRole('button', { name: 'Send' })

    await userEvent.click(send)

    await expect(send).not.toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'Change' })).toHaveFocus()
    await expect(canvas.getByText('Thank you')).toBeVisible()
  },
}

function ChartStory() {
  return <ChartShowcase />
}

export const ChartChangesAtOnce: Story = {
  render: ChartStory,
  async play({ canvas, userEvent }) {
    await wait(settingArrivesWithin)
    holdMovements()

    const chart = canvas.getByRole('slider')

    await userEvent.click(canvas.getByRole('tab', { name: copy.showcaseMay }))
    await userEvent.click(
      canvas.getByRole('tab', { name: copy.showcaseStacked }),
    )

    await expect(chart.querySelectorAll('svg')).toHaveLength(1)
    await expect(chart.querySelectorAll('rect')).toHaveLength(10)
    await expect(chart.querySelectorAll('path')).toHaveLength(0)
  },
}
