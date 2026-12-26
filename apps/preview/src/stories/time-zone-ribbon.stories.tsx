import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import { TimeZoneRibbon } from 'base-native/time-zone-ribbon'
import { expect } from 'storybook/test'

import copy from '@/copy/time-zone-ribbon.json'
import { TimeZoneRibbonShowcase } from '@/pages/time-zone-ribbon-showcase'

const meta = {
  title: 'Time zone ribbon',
  component: TimeZoneRibbonShowcase,
} satisfies Meta<typeof TimeZoneRibbonShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// The browser tells a control its width one frame after it is drawn.
function waitForWidth() {
  return new Promise(function waitTwoFrames(finish) {
    requestAnimationFrame(function waitForNextFrame() {
      requestAnimationFrame(finish)
    })
  })
}

function wait(milliseconds: number) {
  return new Promise(function waitForClock(finish) {
    setTimeout(finish, milliseconds)
  })
}

// Four hours on a ribbon where a day is 336 wide. It rests before it lets go, so
// the ribbon is not thrown.
async function dragFourHoursLeft({ canvas, userEvent }: PlayStep) {
  await waitForWidth()

  const ribbon = canvas.getByRole('slider')
  const place = ribbon.getBoundingClientRect()
  const middle = place.left + place.width / 2

  function readSpot(movedX: number) {
    const across = middle + movedX
    const down = place.top + place.height / 2

    return { clientX: across, pageX: across, clientY: down, pageY: down }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: ribbon, coords: readSpot(0) },
    { target: ribbon, coords: readSpot(-20) },
    { target: ribbon, coords: readSpot(-56) },
  ])
  await wait(100)
  await userEvent.pointer([
    { keys: '[/MouseLeft]', target: ribbon, coords: readSpot(-56) },
  ])
}

async function planCallWithKeyboard({ canvas, userEvent }: PlayStep) {
  const ribbon = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await expect(canvas.getByText('14:30 suits all four')).toBeVisible()

  await userEvent.tab()
  await expect(ribbon).toHaveFocus()

  await userEvent.keyboard('{ArrowRight}{ArrowRight}')
  await expect(
    canvas.getByText('Outside working hours in Mumbai'),
  ).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: copy.showcaseSend }),
  ).toBeDisabled()

  await userEvent.keyboard('{ArrowLeft}')
  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseSend }))
  await expect(canvas.getByText('Invited all four for 15:00')).toBeVisible()
}

async function crossMidnightByDragging(step: PlayStep) {
  await dragFourHoursLeft(step)

  const ribbon = step.canvas.getByRole('slider')

  await expect(ribbon).toHaveAttribute('aria-valuenow', '1110')
  await expect(ribbon).toHaveAttribute(
    'aria-valuetext',
    'Tel Aviv 18:30, Lisbon 16:30, Mumbai 22:00, São Paulo 13:30',
  )

  await step.userEvent.keyboard('{End}')
  await expect(ribbon).toHaveAttribute(
    'aria-valuetext',
    'Tel Aviv 23:30, Lisbon 21:30, Mumbai Fri 03:00, São Paulo 18:30',
  )
}

async function goBackByDraggingLeft(step: PlayStep) {
  await dragFourHoursLeft(step)

  await expect(step.canvas.getByRole('slider')).toHaveAttribute(
    'aria-valuenow',
    '480',
  )
}

async function stayWhereItIs(step: PlayStep) {
  await dragFourHoursLeft(step)

  await expect(step.canvas.getByRole('slider')).toHaveAttribute(
    'aria-valuenow',
    '720',
  )
}

const ribbonWidth = { width: 320 }

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <TimeZoneRibbon cities={copy.showcaseCities} style={ribbonWidth} />
    </DirectionProvider>
  )
}

function showDisabled() {
  return (
    <TimeZoneRibbon cities={copy.showcaseCities} disabled style={ribbonWidth} />
  )
}

export const Planned: Story = {
  play: planCallWithKeyboard,
}

export const Dragged: Story = {
  play: crossMidnightByDragging,
}

export const RightToLeft: Story = {
  render: showRightToLeft,
  play: goBackByDraggingLeft,
}

export const Disabled: Story = {
  render: showDisabled,
  play: stayWhereItIs,
}
