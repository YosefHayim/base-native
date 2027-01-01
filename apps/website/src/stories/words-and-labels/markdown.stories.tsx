import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/markdown.json'
import { MarkdownExamples } from '@/examples/words-and-labels/markdown-examples'
import { MarkdownShowcase } from '@/examples/words-and-labels/markdown-showcase'

const meta = {
  title: 'Markdown',
  component: MarkdownShowcase,
} satisfies Meta<typeof MarkdownShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function tickTask({ canvas, userEvent }: PlayStep) {
  const torches = canvas.getByRole('checkbox', { name: 'Two head torches' })

  await expect(torches).toHaveAttribute('aria-checked', 'false')
  await userEvent.click(torches)
  await expect(torches).toHaveAttribute('aria-checked', 'true')

  await expect(
    canvas.getByRole('checkbox', { name: 'Cash for the huts' }),
  ).toHaveAttribute('aria-checked', 'false')
}

async function writeAgain({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseAgain }),
  )
  await expect(canvas.queryByRole('table')).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseSkip }))

  await waitFor(async function hasWholeAnswer() {
    await expect(canvas.getByRole('table')).toBeVisible()
  })
}

async function readParts({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('heading', { name: 'Sourdough, day two' }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('link', { name: 'the office' }),
  ).toHaveAttribute('href', 'mailto:office@example.com')
}

function showPreview() {
  return <MarkdownExamples />
}

export const TickedTask: Story = {
  play: tickTask,
}

export const WrittenAgain: Story = {
  play: writeAgain,
}

export const Parts: Story = {
  render: showPreview,
  play: readParts,
}
