import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/location-picker.json'
import { LocationPickerShowcase } from '@/pages/location-picker-showcase'

const meta = {
  title: 'Location picker',
  component: LocationPickerShowcase,
} satisfies Meta<typeof LocationPickerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const ONE_LOOKUP = { timeout: 3000 }

async function chooseMyPlace({ canvas, userEvent }: PlayStep) {
  const confirm = canvas.getByRole('button', { name: copy.showcaseConfirm })

  await expect(confirm).toHaveAttribute('aria-disabled', 'true')
  await canvas.findByText('Rua dos Barcos 78', undefined, ONE_LOOKUP)

  await userEvent.click(canvas.getByRole('button', { name: 'Go to my place' }))
  await canvas.findByText('Rua Grande 87', undefined, ONE_LOOKUP)
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseConfirm }),
  )

  await expect(await canvas.findByText(copy.showcaseDone)).toBeVisible()
}

async function moveWithTheArrows({ canvas, userEvent }: PlayStep) {
  await canvas.findByText('Rua dos Barcos 78', undefined, ONE_LOOKUP)

  canvas.getByRole('application').focus()
  // Fifty meters each, over the river.
  await userEvent.keyboard('{Shift>}{ArrowDown}{ArrowDown}{ArrowDown}{/Shift}')

  await canvas.findByText(copy.inTheRiver, undefined, ONE_LOOKUP)
  await expect(
    canvas.getByRole('button', { name: copy.showcaseConfirm }),
  ).toHaveAttribute('aria-disabled', 'true')
}

export const DeliveringToMyPlace: Story = {
  play: chooseMyPlace,
}

export const MovingWithTheArrowKeys: Story = {
  play: moveWithTheArrows,
}
