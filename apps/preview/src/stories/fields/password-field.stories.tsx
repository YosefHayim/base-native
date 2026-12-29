import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/password-field.json'
import { PasswordFieldShowcase } from '@/examples/fields/password-field-showcase'

const meta = {
  title: 'Password field',
  component: PasswordFieldShowcase,
} satisfies Meta<typeof PasswordFieldShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const CAPS_LOCK = 'Caps Lock is on'

async function createAnAccount({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByLabelText(copy.passwordLabel)
  const createButton = canvas.getByRole('button', { name: copy.create })

  await expect(createButton).toBeDisabled()
  await userEvent.type(field, 'Kiln-fire-27')
  await expect(
    canvas.getByLabelText(`${copy.ruleLength}, done`),
  ).toBeInTheDocument()

  await userEvent.click(createButton)
  await expect(canvas.getByText(copy.welcome)).toBeVisible()
}

async function lookAtThePassword({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByLabelText(copy.passwordLabel)

  await userEvent.type(field, 'clay')
  await expect(field).toHaveAttribute('type', 'password')

  await userEvent.click(canvas.getByRole('button', { name: 'Show password' }))
  await expect(field).not.toHaveAttribute('type', 'password')
  await expect(field).toHaveFocus()
  await expect(field).toHaveValue('clay')
  await expect(
    canvas.getByRole('button', { name: 'Hide password' }),
  ).toBeInTheDocument()
}

async function warnAboutCapsLock({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByLabelText(copy.passwordLabel)

  await userEvent.click(field)
  await userEvent.keyboard('{CapsLock}K')
  await expect(canvas.getByText(CAPS_LOCK)).toBeVisible()

  await userEvent.keyboard('{CapsLock}k')
  await expect(canvas.queryByText(CAPS_LOCK)).toBeNull()
}

// A missed rule is written in heavier words, beside its red ring.
async function missRulesOnlyAfterLeaving({ canvas, userEvent }: PlayStep) {
  const missedRule = canvas.getByText(copy.ruleNumber)

  await userEvent.type(canvas.getByLabelText(copy.passwordLabel), 'clay')
  await userEvent.tab()
  await expect(
    canvas.getByRole('button', { name: 'Show password' }),
  ).toHaveFocus()
  await expect(missedRule).toHaveStyle({ fontWeight: '400' })

  await userEvent.click(canvas.getByText(copy.showcaseTitle))
  await expect(missedRule).toHaveStyle({ fontWeight: '500' })
}

export const CapsLockIsNoticed: Story = {
  play: warnAboutCapsLock,
}

export const TheEyeStillBelongsToTheField: Story = {
  play: missRulesOnlyAfterLeaving,
}

export const CreatingAnAccount: Story = {
  play: createAnAccount,
}

export const ShowingKeepsTheCursor: Story = {
  play: lookAtThePassword,
}
