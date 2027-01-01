import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, spyOn, waitFor } from 'storybook/test'

import copy from '@/copy/copy-button.json'
import { CopyButtonExamples } from '@/examples/buttons/copy-button-examples'
import { CopyButtonShowcase } from '@/examples/buttons/copy-button-showcase'

const meta = {
  title: 'Copy button',
  component: CopyButtonExamples,
} satisfies Meta<typeof CopyButtonExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const BACK_TO_COPY_WAIT = { timeout: 3500 }

function showWelcomePage() {
  return <CopyButtonShowcase />
}

async function copyThePassword({ canvas, userEvent }: PlayStep) {
  const copiedTexts: string[] = []

  // The test browser refuses real clipboard writes.
  spyOn(navigator.clipboard, 'writeText').mockImplementation(
    async function keepText(text) {
      copiedTexts.push(text)
    },
  )

  const copyButton = canvas.getByRole('button', { name: copy.wifiCopy })
  const widthBefore = copyButton.getBoundingClientRect().width

  await userEvent.click(copyButton)

  await waitFor(function saysCopied() {
    expect(copyButton).toHaveAccessibleName('Copied')
  })
  await expect(copiedTexts).toEqual([copy.wifiPassword])
  await expect(copyButton.getBoundingClientRect().width).toBe(widthBefore)

  await waitFor(function offersToCopyAgain() {
    expect(copyButton).toHaveAccessibleName(copy.wifiCopy)
  }, BACK_TO_COPY_WAIT)
}

async function tellWhenItFails({ canvas, userEvent }: PlayStep) {
  spyOn(console, 'error').mockImplementation(function ignore() {})
  spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
    new Error('The browser refused to copy'),
  )

  const copyButton = canvas.getByRole('button', { name: copy.wifiCopy })

  await userEvent.click(copyButton)

  await expect(await canvas.findByText(copy.failed)).toBeVisible()
  await expect(copyButton).toHaveAccessibleName(copy.wifiCopy)
}

export const Examples: Story = {}

export const CopyPassword: Story = {
  render: showWelcomePage,
  play: copyThePassword,
}

export const RefusedByTheBrowser: Story = {
  render: showWelcomePage,
  play: tellWhenItFails,
}
