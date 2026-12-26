import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen } from 'storybook/test'

import copy from '@/copy/theme-board.json'
import { ThemeBoard } from '@/pages/theme-board'

const meta = {
  title: 'Theme provider',
  component: ThemeBoard,
} satisfies Meta<typeof ThemeBoard>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const driver = 'Noa Friedman'

async function changesEveryControlAtOnce({ canvas, userEvent }: PlayStep) {
  const save = canvas.getByRole('button', { name: copy.save })

  await userEvent.click(canvas.getByRole('button', { name: copy.blueBrand }))
  await userEvent.click(
    canvas.getByRole('button', { name: copy.squareCorners }),
  )
  await userEvent.click(canvas.getByRole('button', { name: copy.roomyDensity }))

  await expect(save).toHaveStyle({
    backgroundColor: 'rgb(37, 99, 235)',
    borderTopLeftRadius: '0px',
    height: '44px',
  })
}

async function keepsWhatWasTyped({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByPlaceholderText(copy.driverHint)

  await userEvent.type(field, driver)
  await userEvent.click(canvas.getByRole('button', { name: copy.wineBrand }))
  await userEvent.click(canvas.getByRole('button', { name: copy.darkMode }))

  await expect(field).toHaveValue(driver)
}

async function reachesWindowsOutsideThePage({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.blueBrand }))
  await userEvent.click(canvas.getByRole('button', { name: copy.darkMode }))
  await userEvent.click(canvas.getByRole('button', { name: copy.delete }))

  const keep = await screen.findByRole('button', { name: copy.dialogKeep })
  const title = await screen.findByText(copy.dialogTitle)

  await expect(keep).toHaveStyle({ backgroundColor: 'rgb(37, 99, 235)' })
  await expect(title).toHaveStyle({ color: 'rgb(250, 250, 250)' })
}

export const ChangesAtOnce: Story = {
  play: changesEveryControlAtOnce,
}

export const KeepsTypedText: Story = {
  play: keepsWhatWasTyped,
}

export const ReachesOverlays: Story = {
  play: reachesWindowsOutsideThePage,
}
