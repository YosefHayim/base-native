import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/dial.json'
import { DialExamples } from '@/examples/sliders/dial-examples'
import { DialShowcase } from '@/examples/sliders/dial-showcase'

const meta = {
  title: 'Dial',
  component: DialShowcase,
} satisfies Meta<typeof DialShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

interface DialSpot {
  dial: HTMLElement
  degrees: number
  reach: number
}

// A place on the dial: degrees clockwise from the top, reach from its middle.
function readSpot({ dial, degrees, reach }: DialSpot) {
  const place = dial.getBoundingClientRect()
  const radians = (degrees * Math.PI) / 180
  const distance = (place.width / 2) * reach
  const across = place.left + place.width / 2 + Math.sin(radians) * distance
  const down = place.top + place.height / 2 - Math.cos(radians) * distance

  return { clientX: across, pageX: across, clientY: down, pageY: down }
}

// A quarter of a turn is a third of the scale, whatever part of the knob is
// held: from 21.5 that is 8 and a third more.
async function turnsWithTheFinger({ canvas, userEvent }: PlayStep) {
  const dial = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await userEvent.pointer([
    {
      keys: '[MouseLeft>]',
      target: dial,
      coords: readSpot({ dial, degrees: 120, reach: 0.5 }),
    },
    { target: dial, coords: readSpot({ dial, degrees: 165, reach: 0.5 }) },
    { target: dial, coords: readSpot({ dial, degrees: 210, reach: 0.9 }) },
  ])

  await expect(dial).toHaveAttribute('aria-valuetext', '30.0°')
  await expect(canvas.getByText('Reaches 30.0° at 21:30')).toBeVisible()

  await userEvent.pointer([
    { target: dial, coords: readSpot({ dial, degrees: 120, reach: 0.5 }) },
    {
      keys: '[/MouseLeft]',
      target: dial,
      coords: readSpot({ dial, degrees: 120, reach: 0.5 }),
    },
  ])

  await expect(dial).toHaveAttribute('aria-valuetext', '21.5°')
}

async function goesToAPressOnTheRing({ canvas, userEvent }: PlayStep) {
  const dial = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await userEvent.pointer({
    keys: '[MouseLeft]',
    target: dial,
    coords: readSpot({ dial, degrees: 0, reach: 0.9 }),
  })

  await expect(dial).toHaveAttribute('aria-valuetext', '17.5°')
  await expect(canvas.getByText(copy.showcaseOff)).toBeVisible()
}

async function turnsWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const dial = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await userEvent.tab()
  await expect(dial).toHaveFocus()

  await userEvent.keyboard('{ArrowUp}')
  await expect(canvas.getByText('Reaches 22.0° at 18:50')).toBeVisible()

  await userEvent.keyboard('{End}{ArrowRight}')
  await expect(dial).toHaveAttribute('aria-valuetext', '30.0°')

  await userEvent.keyboard('{Home}')
  await expect(dial).toHaveAttribute('aria-valuetext', '5.0°')
}

async function followsTheApp({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Night' }))

  await expect(
    canvas.getByRole('slider', { name: copy.showcaseLabel }),
  ).toHaveAttribute('aria-valuetext', '19.0°')
}

async function staysWhenDisabled({ canvas, userEvent }: PlayStep) {
  const dial = canvas.getByRole('slider', { name: copy.lockedLabel })

  await userEvent.pointer({
    keys: '[MouseLeft]',
    target: dial,
    coords: readSpot({ dial, degrees: 90, reach: 0.9 }),
  })

  await expect(dial).toHaveAttribute('aria-disabled', 'true')
  await expect(dial).toHaveAttribute('aria-valuetext', '4°')
}

async function saysTheAppsWords({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('slider', { name: copy.alarmLabel }),
  ).toHaveAttribute('aria-valuetext', '7:15')
}

function showPreview() {
  return <DialExamples />
}

// The finger goes round the knob, so the page must not scroll in any direction.
async function keepsThePageStill({ canvas }: PlayStep) {
  const dial = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await expect(getComputedStyle(dial).touchAction).toBe('none')
}

export const FingerOnTheDialKeepsThePageStill: Story = {
  play: keepsThePageStill,
}

export const TurnedByFinger: Story = {
  play: turnsWithTheFinger,
}

export const PressedOnTheRing: Story = {
  play: goesToAPressOnTheRing,
}

export const Keyboard: Story = {
  play: turnsWithTheKeyboard,
}

export const TurnedByTheApp: Story = {
  play: followsTheApp,
}

export const Disabled: Story = {
  render: showPreview,
  play: staysWhenDisabled,
}

export const OwnWords: Story = {
  render: showPreview,
  play: saysTheAppsWords,
}
