import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/passport-stamps.json'
import { PassportStampsPreview } from '@/pages/passport-stamps-preview'
import { PassportStampsShowcase } from '@/pages/passport-stamps-showcase'

const meta = {
  title: 'Passport stamps',
  component: PassportStampsShowcase,
} satisfies Meta<typeof PassportStampsShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function readsAStampAndGetsANewOne({ canvas, userEvent }: PlayStep) {
  const lisbon = canvas.getByRole('button', {
    name: 'Lisbon, Portugal, 12 Jun 2026',
  })

  await userEvent.click(lisbon)
  await expect(lisbon).toHaveAttribute('aria-expanded', 'true')
  await expect(canvas.getAllByText('Tram 28 to the last stop')[0]).toBeVisible()

  await userEvent.click(lisbon)
  await expect(canvas.getByText('4 stamps')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseAdd }))
  await expect(canvas.getByText('5 stamps')).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Zürich, Schweiz, 26 Jun 2026' }),
  ).toBeVisible()
}

async function turnsToANewPage({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.turnAdd }))

  await expect(canvas.getAllByText('Page 2 of 2')[0]).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Dramático, 1 May' }),
  ).toBeVisible()

  const previousPage = canvas.getByRole('button', { name: 'Previous page' })

  previousPage.focus()
  await userEvent.keyboard('{Enter}')

  await expect(canvas.getAllByText('Page 1 of 2')[0]).toBeVisible()
  await expect(
    await canvas.findByRole('button', { name: 'Fábrica, 3 Mar' }),
  ).toBeVisible()
}

function showPreview() {
  return <PassportStampsPreview />
}

export const ReadsAStampAndGetsANewOne: Story = {
  play: readsAStampAndGetsANewOne,
}

export const TurnsToANewPage: Story = {
  render: showPreview,
  play: turnsToANewPage,
}
