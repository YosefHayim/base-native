import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/split-button.json'
import { SplitButtonShowcase } from '@/examples/buttons/split-button-showcase'

const meta = {
  title: 'Split button',
  component: SplitButtonShowcase,
} satisfies Meta<typeof SplitButtonShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function chooseAnotherWay({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.menuLabel }))

  const monday = await screen.findByText('Monday, 15 March, 07:00')

  await userEvent.click(monday)
  await waitFor(async function menuIsGone() {
    await expect(screen.queryByRole('menu')).toBeNull()
  })

  await expect(canvas.getByText(copy.showcaseNothing)).toBeVisible()
  await userEvent.click(
    canvas.getByRole('button', { name: 'Publish on Monday' }),
  )
  await expect(canvas.getByText('Goes out on Monday at 07:00')).toBeVisible()
}

async function walkWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: copy.menuLabel }).focus()
  await userEvent.keyboard('{Enter}')

  const rows = await screen.findAllByRole('menuitemradio')

  await waitFor(async function firstRowHasFocus() {
    await expect(rows[0]).toHaveFocus()
  })

  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  await expect(rows[2]).toHaveFocus()

  await userEvent.keyboard('{Escape}')
  await waitFor(async function menuIsGone() {
    await expect(screen.queryByRole('menu')).toBeNull()
  })
  await expect(
    canvas.getByRole('button', { name: 'Publish now' }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: copy.menuLabel }),
  ).toHaveFocus()
}

export const ChoiceBecomesTheMainAction: Story = {
  play: chooseAnotherWay,
}

export const ByKeyboard: Story = {
  play: walkWithTheKeyboard,
}
