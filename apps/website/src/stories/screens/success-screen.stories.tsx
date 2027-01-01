import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn } from 'storybook/test'
import { copyText } from 'touchmade/parts/copy-text'
import { SuccessScreen } from 'touchmade/success-screen'

import copy from '@/copy/success-screen.json'

const meta = {
  title: 'Success screen',
  component: SuccessScreen,
  args: {
    title: copy.booked.title,
    line: copy.booked.line,
    onDone: fn(),
  },
} satisfies Meta<typeof SuccessScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function readTheFactsAndGoOn({ canvas, userEvent, args }: PlayStep) {
  for (const fact of copy.booked.facts) {
    await expect(canvas.getByText(fact.label)).toBeVisible()
    await expect(canvas.getByText(fact.value)).toBeVisible()
  }

  await userEvent.click(canvas.getByRole('button', { name: 'See the details' }))
  await expect(args.onMore).toHaveBeenCalledTimes(1)

  await userEvent.click(canvas.getByRole('button', { name: 'Done' }))
  await expect(args.onDone).toHaveBeenCalledTimes(1)
}

async function findOneCopyButton({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: 'Copy: Booking number' }),
  ).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Copy: Paid' })).toBeNull()
  await expect(canvas.queryByRole('button', { name: 'Copy: When' })).toBeNull()
}

async function hearTheNews({ canvas }: PlayStep) {
  const spokenNews = await canvas.findByText(
    `${copy.booked.title}. ${copy.booked.line}`,
  )

  await expect(spokenNews).toHaveAttribute('aria-live', 'polite')
}

async function findOnlyTheMainButton({ canvas }: PlayStep) {
  await expect(canvas.getAllByRole('button')).toHaveLength(1)
}

async function readTheWholeAddress({ canvas }: PlayStep) {
  const doneButton = canvas.getByRole('button', { name: 'Done' })
  const buttonEnd = doneButton.getBoundingClientRect().right

  for (const fact of copy.long.facts) {
    const value = canvas.getByText(fact.value)
    const valueEnd = value.getBoundingClientRect().right

    await expect(valueEnd).toBeLessThanOrEqual(buttonEnd)
  }
}

// A low window, such as a browser on a laptop or a phone on its side.
async function readTheNewsWithoutScrolling({ canvas }: PlayStep) {
  const line = canvas.getByText(copy.booked.line, { ignore: '[aria-live]' })
  const doneButton = canvas.getByRole('button', { name: 'Done' })
  const lineEnd = line.getBoundingClientRect().bottom
  const buttonStart = doneButton.getBoundingClientRect().top

  await expect(lineEnd).toBeLessThanOrEqual(buttonStart)
}

export const LowWindow: Story = {
  args: {
    facts: copy.booked.facts,
    onMore: fn(),
    style: { height: 320, flexGrow: 0, flexShrink: 0, flexBasis: 'auto' },
  },
  play: readTheNewsWithoutScrolling,
}

// The kit's own copyText fits as it is.
export const CopiesWithCopyText: Story = {
  args: { facts: copy.booked.facts, onCopy: copyText },
  play: findOneCopyButton,
}

export const Booked: Story = {
  args: { facts: copy.booked.facts, onDone: fn(), onMore: fn() },
  play: readTheFactsAndGoOn,
}

export const OnlyANumberCanBeCopied: Story = {
  args: { facts: copy.booked.facts },
  play: findOneCopyButton,
}

export const LongAddress: Story = {
  args: { facts: copy.long.facts, style: { width: 320 } },
  play: readTheWholeAddress,
}

export const SaidAloud: Story = {
  play: hearTheNews,
}

export const OnlyTheNews: Story = {
  play: findOnlyTheMainButton,
}
