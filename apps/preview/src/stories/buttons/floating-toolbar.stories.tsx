import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/floating-toolbar.json'
import { FloatingToolbarExamples } from '@/examples/buttons/floating-toolbar-examples'
import { FloatingToolbarShowcase } from '@/examples/buttons/floating-toolbar-showcase'

const words = copy.showcase

const meta = {
  title: 'Floating toolbar',
  component: FloatingToolbarShowcase,
} satisfies Meta<typeof FloatingToolbarShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function isFirstSentence(name: string) {
  return name.startsWith('The keeper climbed')
}

function isShowTools(name: string) {
  return name.startsWith('Show tools')
}

async function markASentence({ canvas, userEvent }: PlayStep) {
  const sentence = canvas.getByRole('checkbox', { name: isFirstSentence })
  const undo = canvas.getByRole('button', { name: words.undo })

  await expect(undo).toBeDisabled()
  await userEvent.click(sentence)
  await expect(sentence).toBeChecked()
  await userEvent.click(undo)
  await expect(sentence).not.toBeChecked()

  await userEvent.click(canvas.getByRole('button', { name: words.redo }))
  await userEvent.click(canvas.getByRole('button', { name: words.erase }))
  await expect(
    canvas.getByRole('button', { name: words.erase }),
  ).toHaveAttribute('aria-pressed', 'true')
  await userEvent.click(sentence)
  await expect(sentence).not.toBeChecked()
}

async function chooseFromMore({ canvas, userEvent }: PlayStep) {
  const more = canvas.getByRole('button', { name: 'More tools' })

  more.focus()
  await userEvent.keyboard('{Enter}')
  await expect(more).toHaveAttribute('aria-expanded', 'true')

  // On from the last button of the row, the arrow goes into the tools above.
  await userEvent.keyboard('{ArrowRight}')
  await expect(canvas.getByRole('button', { name: words.key })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect(more).toHaveAttribute('aria-expanded', 'false')
  await expect(more).toHaveFocus()

  await waitFor(function closes() {
    expect(canvas.queryByRole('button', { name: words.key })).toBeNull()
  })
}

async function readOn({ canvas, userEvent }: PlayStep) {
  const heading = canvas.getByText(words.heading)
  let page = heading.parentElement

  while (page != null && page.scrollHeight <= page.clientHeight) {
    page = page.parentElement
  }

  if (page == null) {
    throw new Error('Nothing scrolls')
  }

  const toolbar = canvas.getByRole('toolbar')
  const openWidth = toolbar.getBoundingClientRect().width

  page.scrollTop = 120
  await fireEvent.scroll(page)

  const showTools = await canvas.findByRole('button', { name: isShowTools })

  await waitFor(function foldsToACircle() {
    expect(toolbar.getBoundingClientRect().width).toBeLessThan(60)
  })
  await userEvent.click(showTools)
  await waitFor(function opensAgain() {
    expect(toolbar.getBoundingClientRect().width).toBeCloseTo(openWidth, 0)
  })
}

async function walkToTheLeft({ canvas, userEvent }: PlayStep) {
  const highlight = canvas.getByRole('button', { name: words.highlight })
  const undo = canvas.getByRole('button', { name: words.undo })

  await expect(highlight.getBoundingClientRect().left).toBeGreaterThan(
    undo.getBoundingClientRect().left,
  )

  // To the left is on, where reading starts at the right.
  highlight.focus()
  await userEvent.keyboard('{ArrowLeft}')
  await expect(
    canvas.getByRole('button', { name: words.question }),
  ).toHaveFocus()
}

export const RightToLeft: Story = {
  render: function renderRightToLeft() {
    return (
      <DirectionProvider direction="rtl" entrance="none">
        <FloatingToolbarShowcase />
      </DirectionProvider>
    )
  },
  play: walkToTheLeft,
}

export const Showcase: Story = {}

export const Marking: Story = { play: markASentence }

export const MoreTools: Story = { play: chooseFromMore }

export const Folding: Story = { play: readOn }

export const Examples: Story = {
  render: function renderExamples() {
    return <FloatingToolbarExamples />
  },
}
