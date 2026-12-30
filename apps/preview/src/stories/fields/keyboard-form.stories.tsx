import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { KeyboardForm } from 'touchmade/keyboard-form'
import { MoneyField } from 'touchmade/money-field'
import { NumberField } from 'touchmade/number-field'
import { PhoneField } from 'touchmade/phone-field'

import copy from '@/copy/keyboard-form.json'
import { KeyboardFormShowcase } from '@/examples/fields/keyboard-form-showcase'

const meta = {
  title: 'Keyboard form',
  component: KeyboardFormShowcase,
} satisfies Meta<typeof KeyboardFormShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function goThroughTheForm({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('textbox', { name: copy.nameLabel }))
  await expect(canvas.getByText('1 / 6')).toBeVisible()

  const next = canvas.getByRole('button', { name: 'Next field' })

  await userEvent.click(next)
  await expect(
    canvas.getByRole('textbox', { name: copy.phoneLabel }),
  ).toHaveFocus()

  await userEvent.click(next)
  await userEvent.click(next)
  await expect(
    canvas.getByRole('textbox', { name: copy.postcodeLabel }),
  ).toHaveFocus()
  await expect(canvas.getByText('4 / 6')).toBeVisible()
}

async function seeTheErrorAboveTheBar(step: PlayStep) {
  const { canvas } = step

  await goThroughTheForm(step)

  await waitFor(async function showsWholeError() {
    const error = canvas.getByText(copy.postcodeError).getBoundingClientRect()
    const bar = canvas.getByRole('toolbar').getBoundingClientRect()

    await expect(error.bottom).toBeLessThanOrEqual(bar.top)
  })
}

async function finishTyping({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('textbox', { name: copy.nameLabel }))
  await userEvent.click(canvas.getByRole('button', { name: 'Done' }))

  await waitFor(async function hidesBar() {
    await expect(canvas.queryByRole('toolbar')).toBeNull()
  })
}

export const NextFields: Story = {
  play: goThroughTheForm,
}

export const ErrorInView: Story = {
  play: seeTheErrorAboveTheBar,
}

export const Finished: Story = {
  play: finishTyping,
}

function renderRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none" style={styles.form}>
      <KeyboardForm bar="while-typing" entrance="none">
        <NumberField defaultValue={2} error="שני אורחים לפחות" label="אורחים" />
        <MoneyField
          currency="ILS"
          defaultValue={19900}
          disabled
          label="סכום"
          locale="he"
        />
        <PhoneField
          defaultValue="+972501234567"
          error="חסרה ספרה"
          label="טלפון"
        />
      </KeyboardForm>
    </DirectionProvider>
  )
}

async function readRightToLeft({ canvas, userEvent }: PlayStep) {
  const guests = canvas.getByRole('spinbutton', { name: 'אורחים' })
  const amount = canvas.getByRole('textbox', { name: 'סכום, ILS' })
  const phone = canvas.getByRole('textbox', { name: 'טלפון' })
  const country = canvas.getByRole('button', { name: 'Country: Israel, +972' })
  const increase = canvas.getByRole('button', { name: 'Increase' })

  await expect(guests).toHaveAttribute('aria-valuenow', '2')
  await expect(guests).toBeInvalid()
  await expect(guests).toHaveAccessibleDescription('שני אורחים לפחות')
  await expect(amount).toHaveAttribute('aria-disabled', 'true')
  await expect(amount).toBeValid()
  await expect(phone).toHaveValue('50-123-4567')
  await expect(phone).toBeInvalid()
  await expect(phone).toHaveAccessibleDescription('חסרה ספרה')

  for (const field of [guests, amount, phone]) {
    await expect(field).toHaveStyle({ direction: 'ltr', textAlign: 'right' })
  }

  await expect(readLeft(country)).toBeGreaterThan(readLeft(phone))
  await expect(readLeft(increase)).toBeLessThan(readLeft(guests))

  const symbolSlot = canvas.getByText('₪').parentElement
  const increaseSlot = increase.parentElement

  // Hebrew writes the sign behind the amount, so it stands at the left edge.
  await expect(symbolSlot).toHaveStyle({ paddingLeft: '12px' })
  await expect(symbolSlot).toHaveStyle({ paddingRight: '0px' })
  await expect(increaseSlot).toHaveStyle({ borderRightWidth: '1px' })
  await expect(increaseSlot).toHaveStyle({ borderLeftWidth: '0px' })

  // The disabled amount between them is skipped.
  await userEvent.click(guests)

  const previous = await canvas.findByRole('button', { name: 'Previous field' })
  const next = canvas.getByRole('button', { name: 'Next field' })
  const done = canvas.getByRole('button', { name: 'Done' })

  await expect(canvas.getByText('1 / 2')).toBeVisible()
  await expect(readLeft(previous)).toBeGreaterThan(readLeft(next))
  await expect(readLeft(next)).toBeGreaterThan(readLeft(done))

  await userEvent.click(next)
  await expect(phone).toHaveFocus()
}

function readLeft(element: HTMLElement): number {
  return element.getBoundingClientRect().left
}

const styles = StyleSheet.create({
  form: {
    height: 480,
  },
})

export const RightToLeft: Story = {
  render: renderRightToLeft,
  play: readRightToLeft,
}
