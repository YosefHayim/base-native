import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, within } from 'storybook/test'

import copy from '@/copy/code-scanner.json'
import { CodeScannerExamples } from '@/examples/media/code-scanner-examples'
import { CodeScannerShowcase } from '@/examples/media/code-scanner-showcase'

const meta = {
  title: 'Code scanner',
  component: CodeScannerShowcase,
} satisfies Meta<typeof CodeScannerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const LONG_WAIT = { timeout: 5000 }

async function letGuestsIn({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText(copy.showcaseSearching)).toBeVisible()
  await expect(canvas.getByText('128')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseShow }))
  await canvas.findByText(copy.showcaseFound, {}, LONG_WAIT)
  await expect(canvas.getByText('130')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseNext }))
  await expect(canvas.getByText(copy.showcaseSearching)).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseShowUsed }),
  )
  await canvas.findByText(copy.showcaseInvalid, {}, LONG_WAIT)
  await expect(canvas.getByText('130')).toBeVisible()
}

async function useTheButtons({ canvas, userEvent }: PlayStep) {
  const scanner = within(canvas.getByRole('group', { name: copy.torchLabel }))
  const light = scanner.getByRole('switch', { name: 'Light' })

  await expect(light).toHaveAttribute('aria-checked', 'true')
  await userEvent.click(light)
  await expect(light).toHaveAttribute('aria-checked', 'false')

  const typing = within(canvas.getByRole('group', { name: copy.typeLabel }))

  await userEvent.click(typing.getByRole('button', { name: 'Type the code' }))
  await expect(typing.getByText(copy.typePressed)).toBeVisible()
}

function showPreview() {
  return <CodeScannerExamples />
}

export const TicketsAtTheDoor: Story = {
  play: letGuestsIn,
}

export const LightAndTyping: Story = {
  render: showPreview,
  play: useTheButtons,
}
