import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import { OfflineOutboxShowcase } from '@/pages/offline-outbox-showcase'

const meta = {
  title: 'Offline outbox',
  component: OfflineOutboxShowcase,
} satisfies Meta<typeof OfflineOutboxShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function sendTheVisit({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('Offline')).toBeVisible()
  await expect(canvas.getByText('4 waiting')).toBeVisible()

  await userEvent.click(canvas.getByRole('switch', { name: 'Connection' }))

  const retry = await canvas.findByRole(
    'button',
    { name: 'Try again, Photo of the gas meter' },
    { timeout: 6000 },
  )
  await canvas.findByText('1 not sent', {}, { timeout: 6000 })

  await userEvent.click(retry)

  await expect(
    await canvas.findByText('All 4 sent', {}, { timeout: 6000 }),
  ).toBeVisible()
}

async function removeAWaitingChange({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Remove, Boiler pressure' }),
  )

  await expect(canvas.queryByText('Boiler pressure')).toBeNull()
  await expect(canvas.getByText('3 waiting')).toBeVisible()
}

async function loseTheConnectionMidSend({ canvas, userEvent }: PlayStep) {
  const connection = canvas.getByRole('switch', { name: 'Connection' })

  await userEvent.click(connection)
  await expect(canvas.getByText('Sending', { selector: '[aria-live]' }))
  await userEvent.click(connection)

  await new Promise(function outlastTheSend(resolve) {
    setTimeout(resolve, 1600)
  })

  await expect(canvas.getByText('Offline')).toBeVisible()
  await expect(canvas.getByText('4 waiting')).toBeVisible()
  await expect(canvas.queryByRole('img', { name: 'Sent' })).toBeNull()
  await expect(canvas.queryByRole('img', { name: 'Sending' })).toBeNull()
  await expect(canvas.getAllByRole('img', { name: 'Waiting' })).toHaveLength(4)
}

export const LosingTheConnection: Story = {
  play: loseTheConnectionMidSend,
}

export const SendingTheVisit: Story = {
  play: sendTheVisit,
}

export const RemovingAChange: Story = {
  play: removeAWaitingChange,
}
