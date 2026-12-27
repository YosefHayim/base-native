import type { Meta, StoryObj } from '@storybook/react-native'
import { AccessibilityInfo } from 'react-native'
import { expect, spyOn } from 'storybook/test'

import copy from '@/copy/chart.json'
import { ChartShowcase } from '@/pages/chart-showcase'
import { FormAndThanks } from '@/pages/cross-fade-preview'

import { holdMovements } from './held-movements'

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

async function waitForSetting() {
  await new Promise(function waitForAnswer(resolve) {
    setTimeout(resolve, settingArrivesWithin)
  })
}

export const ContentChangesAtOnce: Story = {
  async play({ canvas, userEvent }) {
    await waitForSetting()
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
    await waitForSetting()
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
