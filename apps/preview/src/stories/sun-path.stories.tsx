import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import { SunPath } from 'base-native/sun-path'
import { expect } from 'storybook/test'

import copy from '@/copy/sun-path.json'
import { SunPathPreview } from '@/pages/sun-path-preview'
import { SunPathShowcase } from '@/pages/sun-path-showcase'

const meta = {
  title: 'Sun path',
  component: SunPathShowcase,
} satisfies Meta<typeof SunPathShowcase>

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

async function dragFromNoonToTheRight({ canvas, userEvent }: PlayStep) {
  await waitForWidth()

  const sky = canvas.getByRole('slider')
  const place = sky.getBoundingClientRect()

  function readSpot(share: number) {
    const across = place.left + place.width * share
    const down = place.top + place.height / 2

    return { clientX: across, pageX: across, clientY: down, pageY: down }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: sky, coords: readSpot(0.5) },
    { target: sky, coords: readSpot(0.6) },
    { target: sky, coords: readSpot(0.75) },
    { keys: '[/MouseLeft]', target: sky, coords: readSpot(0.75) },
  ])
}

async function readMinute({ canvas }: PlayStep) {
  const sky = canvas.getByRole('slider')

  return Number(sky.getAttribute('aria-valuenow'))
}

async function movesToTheEvening(step: PlayStep) {
  const startMinute = await readMinute(step)

  await dragFromNoonToTheRight(step)

  await expect(await readMinute(step)).toBeGreaterThan(startMinute + 300)
}

async function movesToTheMorning(step: PlayStep) {
  const startMinute = await readMinute(step)

  await dragFromNoonToTheRight(step)

  await expect(await readMinute(step)).toBeLessThan(startMinute - 300)
}

async function tellsTheLightLeft({ canvas, userEvent }: PlayStep) {
  const sky = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await expect(canvas.getByText('2 h 40')).toBeVisible()
  await expect(sky).toHaveAttribute('aria-valuetext', '18:25')

  sky.focus()
  await userEvent.keyboard('{ArrowRight}{PageUp}{PageUp}')

  await expect(sky).toHaveAttribute('aria-valuetext', '20:30')
  await expect(canvas.getByText('35 min')).toBeVisible()

  await userEvent.keyboard('{End}')
  await expect(canvas.getByText('6 h 12')).toBeVisible()
  await expect(
    canvas.getByText(copy.showcaseUntil, { exact: false }),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseNow }))
  await expect(canvas.getByText('2 h 40')).toBeVisible()
}

async function isOneImage({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('img', { name: `${copy.stillLabel}, 5:57 pm` }),
  ).toBeVisible()
}

function showPreview() {
  return <SunPathPreview />
}

function showNoon() {
  return <SunPath sunrise={371} sunset={1265} />
}

function showNoonFromRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <SunPath sunrise={371} sunset={1265} />
    </DirectionProvider>
  )
}

export const LightLeft: Story = {
  play: tellsTheLightLeft,
}

export const DraggedToTheEvening: Story = {
  render: showNoon,
  play: movesToTheEvening,
}

export const DraggedFromRightToLeft: Story = {
  render: showNoonFromRightToLeft,
  play: movesToTheMorning,
}

export const StillPicture: Story = {
  render: showPreview,
  play: isOneImage,
}
