import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import {
  PieChart,
  type PieChartLayout,
  type PieSlice,
} from 'touchmade/pie-chart'

import copy from '@/copy/pie-chart.json'

import { holdMovements } from '@/stories/steps/held-movements'

const designHours = 42
const researchHours = 28
const buildHours = 18
const launchHours = 12

const sampleSlices: readonly PieSlice[] = [
  { amount: designHours, name: copy.designName },
  { amount: researchHours, name: copy.researchName },
  { amount: buildHours, name: copy.buildName },
  { amount: launchHours, name: copy.launchName },
]

interface PieStoryProps {
  layout: PieChartLayout
}

function PieStory({ layout }: PieStoryProps) {
  return <PieChart layout={layout} slices={sampleSlices} />
}

function ShrinkingPie({ layout }: PieStoryProps) {
  const [slices, setSlices] = useState(sampleSlices)

  function removeLast() {
    setSlices(sampleSlices.slice(0, 3))
  }

  return (
    <View>
      <PieChart entrance="none" layout={layout} slices={slices} />
      <Button entrance="none" label="Remove the last" onPress={removeLast} />
    </View>
  )
}

const meta = {
  title: 'Pie chart',
  component: PieStory,
} satisfies Meta<typeof PieStory>

export default meta

type Story = StoryObj<typeof meta>

export const Pie: Story = {
  args: {
    layout: 'pie',
  },
}

export const Donut: Story = {
  args: {
    layout: 'donut',
  },
}

export const WithLegend: Story = {
  args: {
    layout: 'legend',
  },
}

export const RemovedSliceClosesWithoutAName: Story = {
  args: {
    layout: 'legend',
  },
  render: function showShrinkingPie(settings) {
    return <ShrinkingPie {...settings} />
  },
  async play({ canvas, canvasElement, userEvent }) {
    await waitFor(function checkDrawn() {
      expect(canvasElement.querySelectorAll('path')).toHaveLength(4)
    })

    const { endMovements } = holdMovements()

    await userEvent.click(
      canvas.getByRole('button', { name: 'Remove the last' }),
    )

    // Its slice is still closing, but the list is right at once.
    await expect(canvasElement.querySelectorAll('path')).toHaveLength(4)
    await expect(canvas.queryByText(copy.launchName)).toBeNull()
    await expect(canvas.queryByText('gone', { exact: false })).toBeNull()

    await endMovements()
    await expect(canvasElement.querySelectorAll('path')).toHaveLength(3)
  },
}

export const Labeled: Story = {
  args: {
    layout: 'labeled',
  },
}
