import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import { SectionListShowcase } from '@/examples/lists-and-tables/section-list-showcase'

const meta = {
  title: 'Section list',
  component: SectionListShowcase,
} satisfies Meta<typeof SectionListShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function jumpWithTheLetters({ canvas, userEvent }: PlayStep) {
  const letters = canvas.getByRole('slider', { name: 'Letters' })

  await expect(letters).toHaveAttribute('aria-valuetext', 'A')

  letters.focus()
  await userEvent.keyboard('{ArrowDown}{ArrowDown}')

  await waitFor(async function seesTheThirdSection() {
    await expect(letters).toHaveAttribute('aria-valuetext', 'C')
  })
}

async function pressSomeone({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText('Anton Weiss'))

  await expect(canvas.getByText('Anton Weiss, Bass')).toBeVisible()
}

export const JumpsToALetter: Story = {
  play: jumpWithTheLetters,
}

export const PressesARow: Story = {
  play: pressSomeone,
}
