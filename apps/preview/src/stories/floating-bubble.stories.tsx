import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/floating-bubble.json'
import { FloatingBubblePreview } from '@/pages/floating-bubble-preview'
import { FloatingBubbleShowcase } from '@/pages/floating-bubble-showcase'

const words = copy.showcase

const meta = {
  title: 'Floating bubble',
  component: FloatingBubbleShowcase,
} satisfies Meta<typeof FloatingBubbleShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function findBubble(canvas: PlayStep['canvas']) {
  return canvas.getByRole('button', { name: startsWithItsName })
}

function startsWithItsName(name: string) {
  return name.startsWith(words.bubble)
}

function readCenter(element: HTMLElement) {
  const { left, top, width, height } = element.getBoundingClientRect()

  return { clientX: left + width / 2, clientY: top + height / 2 }
}

// It appears once the room it may move in is measured, and can be dragged once
// it has been painted.
async function waitForBubble(canvas: PlayStep['canvas']) {
  const bubble = await canvas.findByRole('button', { name: startsWithItsName })

  await new Promise(function waitForPaint(goOn) {
    requestAnimationFrame(function waitForNextFrame() {
      requestAnimationFrame(goOn)
    })
  })

  return bubble
}

async function readTheMessage({ canvas, userEvent }: PlayStep) {
  const bubble = await waitForBubble(canvas)

  await expect(bubble).toHaveAccessibleName('Chat with Ingrid, 1 unread')
  await userEvent.click(bubble)
  await expect(canvas.getByText(words.message)).toBeInTheDocument()
  await expect(bubble).toHaveAccessibleName(words.bubble)
}

async function dragToTheOtherSide({ canvas }: PlayStep) {
  const bubble = await waitForBubble(canvas)
  const start = readCenter(bubble)
  const other = { clientX: start.clientX - 230, clientY: start.clientY - 120 }

  await fireEvent.mouseDown(bubble, { button: 0, buttons: 1, ...start })
  await fireEvent.mouseMove(bubble, {
    buttons: 1,
    clientX: start.clientX - 60,
    clientY: start.clientY - 60,
  })
  await fireEvent.mouseMove(bubble, { buttons: 1, ...other })
  await fireEvent.mouseUp(bubble, { button: 0, ...other })

  await waitFor(function settlesOnTheLeft() {
    expect(readCenter(findBubble(canvas)).clientX).toBeLessThan(
      start.clientX - 200,
    )
  })
  // A drag is never a press.
  await expect(canvas.queryByText(words.message)).toBeNull()
}

async function dropOnTheCross({ canvas }: PlayStep) {
  const bubble = await waitForBubble(canvas)
  const start = readCenter(bubble)
  const target = { clientX: start.clientX - 141, clientY: start.clientY }

  await fireEvent.mouseDown(bubble, { button: 0, buttons: 1, ...start })
  await fireEvent.mouseMove(bubble, {
    buttons: 1,
    clientX: start.clientX - 40,
    clientY: start.clientY - 40,
  })
  await fireEvent.mouseMove(bubble, { buttons: 1, ...target })
  await fireEvent.mouseUp(bubble, { button: 0, ...target })

  await expect(await canvas.findByText(words.removed)).toBeInTheDocument()
  await expect(
    canvas.queryByRole('button', { name: startsWithItsName }),
  ).toBeNull()
}

async function moveWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const bubble = await waitForBubble(canvas)
  const start = readCenter(bubble)

  bubble.focus()
  await userEvent.keyboard('{ArrowLeft}')
  await waitFor(function goesAcross() {
    expect(readCenter(bubble).clientX).toBeLessThan(start.clientX - 200)
  })
  await userEvent.keyboard('{ArrowUp}')
  await waitFor(function goesUp() {
    expect(readCenter(bubble).clientY).toBeLessThan(start.clientY - 10)
  })

  await userEvent.keyboard('{Delete}')
  await expect(await canvas.findByText(words.removed)).toBeInTheDocument()
  await userEvent.click(canvas.getByRole('button', { name: words.bringBack }))
  await expect(await waitForBubble(canvas)).toBeInTheDocument()
}

async function standAtTheLeft({ canvas }: PlayStep) {
  const bubble = await waitForBubble(canvas)
  const seat = canvas.getByText('Seat')

  await waitFor(function mirrors() {
    expect(readCenter(bubble).clientX).toBeLessThan(readCenter(seat).clientX)
  })
}

export const RightToLeft: Story = {
  render: function renderRightToLeft() {
    return (
      <DirectionProvider direction="rtl" entrance="none">
        <FloatingBubbleShowcase />
      </DirectionProvider>
    )
  },
  play: standAtTheLeft,
}

export const Showcase: Story = {}

export const Message: Story = { play: readTheMessage }

export const Dragging: Story = { play: dragToTheOtherSide }

export const Removing: Story = { play: dropOnTheCross }

export const Keyboard: Story = { play: moveWithTheKeyboard }

export const Examples: Story = {
  render: function renderExamples() {
    return <FloatingBubblePreview />
  },
}
