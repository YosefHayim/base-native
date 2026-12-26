import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import { MoodSlider } from 'base-native/mood-slider'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/mood-slider.json'
import { MoodSliderShowcase } from '@/pages/mood-slider-showcase'

const meta = {
  title: 'Mood slider',
  component: MoodSliderShowcase,
} satisfies Meta<typeof MoodSliderShowcase>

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

// Takes the face in the middle and drags it past the right end.
async function dragToTheRight({ canvas, userEvent }: PlayStep) {
  await waitForWidth()

  const slider = canvas.getByRole('slider')
  const place = slider.getBoundingClientRect()

  function readSpot(share: number) {
    const across = place.left + place.width * share
    const down = place.top + place.height / 2

    return { clientX: across, pageX: across, clientY: down, pageY: down }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: slider, coords: readSpot(0.5) },
    { target: slider, coords: readSpot(0.7) },
    { target: slider, coords: readSpot(0.98) },
    { keys: '[/MouseLeft]', target: slider, coords: readSpot(0.98) },
  ])
}

async function rateTheRide(step: PlayStep) {
  const { canvas, userEvent } = step

  await dragToTheRight(step)

  const slider = canvas.getByRole('slider', { name: copy.showcaseTitle })

  await expect(slider).toHaveAttribute('aria-valuenow', '100')
  await expect(slider).toHaveAttribute('aria-valuetext', 'Great')
  await expect(
    canvas.getByText('Lovely. Tomás gets this at the end of his shift.'),
  ).toBeVisible()

  await waitFor(function seeTheWord() {
    return expect(canvas.getByText('Great')).toBeVisible()
  })

  await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
  await expect(
    canvas.getByRole('button', { name: copy.showcaseSent }),
  ).toBeVisible()
}

async function rateWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const slider = canvas.getByRole('slider')

  await userEvent.tab()
  await expect(slider).toHaveFocus()

  await userEvent.keyboard('{ArrowRight}{ArrowRight}')
  await expect(slider).toHaveAttribute('aria-valuenow', '60')

  await userEvent.keyboard('{Home}')
  await expect(slider).toHaveAttribute('aria-valuetext', 'Awful')
}

async function worstIsOnTheRight(step: PlayStep) {
  await dragToTheRight(step)

  await expect(step.canvas.getByRole('slider')).toHaveAttribute(
    'aria-valuetext',
    copy.rtlWords[0],
  )
}

async function staysWhereItIs(step: PlayStep) {
  await dragToTheRight(step)

  await expect(step.canvas.getByRole('slider')).toHaveAttribute(
    'aria-valuenow',
    '50',
  )
}

// A finger that lands beside the face and moves up wants to scroll the page.
async function scrollingIsNoAnswer({ canvas, userEvent }: PlayStep) {
  await waitForWidth()

  const slider = canvas.getByRole('slider')
  const place = slider.getBoundingClientRect()
  const across = place.left + place.width * 0.2
  const down = place.top + place.height / 2

  await userEvent.pointer([
    {
      keys: '[MouseLeft>]',
      target: slider,
      coords: { clientX: across, pageX: across, clientY: down, pageY: down },
    },
    {
      target: slider,
      coords: {
        clientX: across,
        pageX: across,
        clientY: down - 30,
        pageY: down - 30,
      },
    },
    { keys: '[/MouseLeft]', target: slider },
  ])

  await expect(slider).toHaveAttribute('aria-valuenow', '50')
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <MoodSlider label={copy.rtlLabel} words={copy.rtlWords} />
    </DirectionProvider>
  )
}

function showDisabled() {
  return <MoodSlider disabled label={copy.freeLabel} />
}

export const RatingARide: Story = {
  play: rateTheRide,
}

export const Keyboard: Story = {
  play: rateWithTheKeyboard,
}

export const ScrollingPast: Story = {
  play: scrollingIsNoAnswer,
}

export const RightToLeft: Story = {
  render: showRightToLeft,
  play: worstIsOnTheRight,
}

export const Disabled: Story = {
  render: showDisabled,
  play: staysWhereItIs,
}
