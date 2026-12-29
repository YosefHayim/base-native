import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/permission-preview.json'
import { PermissionPreviewExamples } from '@/examples/feedback/permission-preview-examples'
import { PermissionPreviewShowcase } from '@/examples/feedback/permission-preview-showcase'

const meta = {
  title: 'Permission preview',
  component: PermissionPreviewShowcase,
} satisfies Meta<typeof PermissionPreviewShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function switchToExact({ canvas, userEvent }: PlayStep) {
  const approximate = canvas.getByRole('radio', { name: 'Approximate' })
  await expect(approximate).toHaveAttribute('aria-checked', 'true')
  await expect(canvas.getByText('Your town')).toBeVisible()

  await userEvent.click(canvas.getByRole('radio', { name: 'Exact' }))

  await expect(canvas.getByText(copy.showcaseExactCaption)).toBeVisible()
  await expect(canvas.getByText('Your building')).toBeVisible()
  await expect(canvas.queryByText('Your town')).toBeNull()
}

async function switchByKeyboard({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('radio', { name: 'Approximate' }).focus()
  await userEvent.keyboard('{ArrowRight}')

  await expect(canvas.getByRole('radio', { name: 'Exact' })).toHaveFocus()
  await expect(canvas.getByRole('radio', { name: 'Exact' })).toHaveAttribute(
    'aria-checked',
    'true',
  )
}

async function continueAndStartAgain({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))
  await expect(canvas.getByText(copy.showcaseContinued)).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseAgain }),
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Not now' }))
  await expect(canvas.getByText(copy.showcaseDeclined)).toBeVisible()
}

async function keepOtherNamesHidden({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('Noa Levi')).toBeVisible()
  await expect(canvas.queryByText('Sam Ortiz')).toBeNull()
  await expect(canvas.getByText('3 others stay hidden')).toBeVisible()

  for (const button of canvas.getAllByRole('button', { name: 'Continue' })) {
    await userEvent.click(button)
    await expect(button).toHaveAttribute('aria-disabled', 'true')
    await expect(button).toHaveAttribute('aria-pressed', 'true')
  }
}

function showPreview() {
  return <PermissionPreviewExamples />
}

export const ExactShowsMore: Story = {
  play: switchToExact,
}

export const ArrowKeysChoose: Story = {
  play: switchByKeyboard,
}

export const EitherAnswer: Story = {
  play: continueAndStartAgain,
}

export const UnusedNamesStayHidden: Story = {
  render: showPreview,
  play: keepOtherNamesHidden,
}
