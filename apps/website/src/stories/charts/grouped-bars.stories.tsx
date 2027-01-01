import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'
import { GroupedBars } from 'touchmade/grouped-bars'

import copy from '@/copy/grouped-bars.json'
import { GroupedBarsExamples } from '@/examples/charts/grouped-bars-examples'
import { GroupedBarsShowcase } from '@/examples/charts/grouped-bars-showcase'
import { waitForTwoFrames } from '@/stories/steps/wait'

const meta = {
  title: 'Grouped bars',
  component: GroupedBarsExamples,
} satisfies Meta<typeof GroupedBarsExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ShowcaseStory() {
  return <GroupedBarsShowcase />
}

function NothingStory() {
  return <GroupedBars entrance="none" label={copy.oneLabel} series={[]} />
}

const gainsAndLosses = [
  { name: 'Sales', readings: [{ label: 'Jan', amount: 110 }] },
  { name: 'Costs', readings: [{ label: 'Jan', amount: -80 }] },
]

function GainsAndLossesStory() {
  return (
    <GroupedBars
      entrance="none"
      label={copy.oneLabel}
      layout="stacked"
      series={gainsAndLosses}
    />
  )
}

async function readBothSums({ canvas }: PlayStep) {
  // Each amount stands in the line above the chart and at its end of the stack.
  await waitFor(async function hasBothSums() {
    await expect(canvas.getAllByText('110')).toHaveLength(2)
    await expect(canvas.getAllByText('-80')).toHaveLength(2)
  })
  await expect(canvas.queryByText('30')).toBeNull()
}

async function zoomByArrowKeys({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider', { name: copy.showcaseLabel })
  const spanStart = await canvas.findByRole('slider', {
    name: 'Start of the shown part',
  })

  await expect(chart).toHaveAttribute('aria-valuemax', '8')

  spanStart.focus()
  await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}')

  await expect(chart).toHaveAttribute('aria-valuemax', '5')
  await expect(spanStart).toHaveAttribute('aria-valuetext', '3 May')

  // Five weeks have room for a number on every bar when they are stacked.
  await userEvent.click(canvas.getByRole('tab', { name: copy.showcaseStacked }))
  await waitFor(function checkSum() {
    expect(canvas.getByText('904')).toBeVisible()
  })
}

async function dragTheFrame({ canvas }: PlayStep) {
  const frame = await canvas.findByRole('slider', { name: 'Shown part' })

  await expect(frame).toHaveAttribute('aria-valuetext', '12 Apr - 31 May')

  // The strip finds its place in the first two pictures.
  await waitForTwoFrames()

  const place = frame.getBoundingClientRect()
  const clientX = place.left + place.width / 2
  const clientY = place.top + place.height / 2
  const strip = document.elementFromPoint(clientX, clientY)

  if (strip == null) {
    throw new Error('Nothing can be held.')
  }

  await fireEvent.mouseDown(strip, { clientX, clientY, button: 0, buttons: 1 })
  await fireEvent.mouseMove(strip, {
    clientX: clientX - 400,
    clientY,
    buttons: 1,
  })
  await fireEvent.mouseUp(strip, { clientX: clientX - 400, clientY })

  // It stops at the first week and still shows eight of them.
  await waitFor(function checkFirstWeeks() {
    expect(frame).toHaveAttribute('aria-valuetext', '4 Jan - 22 Feb')
  })
}

async function readWhatIsShown({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider', { name: copy.showcaseLabel })

  chart.focus()
  await userEvent.keyboard('{Home}')
  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    '12 Apr: Adults 507, Children 174',
  )

  await userEvent.click(canvas.getByRole('tab', { name: copy.showcaseCity }))
  chart.focus()
  await userEvent.keyboard('{Home}')
  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    '12 Apr: Adults 811, Children 170',
  )
}

async function readEmptyChart({ canvas }: PlayStep) {
  await expect(canvas.getByText('Nothing to show yet')).toBeVisible()
}

export const Examples: Story = {}

export const ZoomByArrowKeys: Story = {
  render: ShowcaseStory,
  play: zoomByArrowKeys,
}

export const TheFrameIsCarriedAlong: Story = {
  render: ShowcaseStory,
  play: dragTheFrame,
}

export const ReadsWhatIsShown: Story = {
  render: ShowcaseStory,
  play: readWhatIsShown,
}

export const GainsAndLossesHaveTheirOwnSum: Story = {
  render: GainsAndLossesStory,
  play: readBothSums,
}

export const NothingYet: Story = {
  render: NothingStory,
  play: readEmptyChart,
}
