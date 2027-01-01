import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/input-otp.json'
import { InputOTPExamples } from '@/examples/fields/input-otp-examples'
import { InputOTPShowcase } from '@/examples/fields/input-otp-showcase'
import { holdMovements } from '@/stories/steps/held-movements'

const meta = {
  title: 'Input OTP',
  component: InputOTPExamples,
} satisfies Meta<typeof InputOTPExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function typeTheFirstDigit({ canvas, userEvent }: PlayStep) {
  const fields = canvas.getAllByRole('textbox')
  const field = fields[0]
  const typedDigit = '4'

  const isFieldMissing = field == null

  if (isFieldMissing) {
    throw new Error('The code field is missing')
  }

  await userEvent.click(field)
  await userEvent.type(field, typedDigit)

  const digits = canvas.getAllByText(typedDigit)

  await expect(digits).toHaveLength(1)
  await expect(field).toHaveFocus()
}

export const Default: Story = {
  play: typeTheFirstDigit,
}

// The last box, with what stands on it besides the digit.
function readLastBox({ canvas }: PlayStep, lastDigit: string) {
  const digit = canvas.getByText(lastDigit)
  const box = digit.parentElement?.parentElement

  if (box == null) {
    throw new Error('The last box is missing')
  }

  return box
}

async function typeCode({ canvas, userEvent }: PlayStep, code: string) {
  const field = canvas.getByRole('textbox')

  await userEvent.clear(field)
  await userEvent.type(field, code)

  return field
}

export const RightAndWrongDifferByMoreThanColor: Story = {
  render: InputOTPShowcase,
  async play(step) {
    const field = await typeCode(step, '48291')
    const partsWithoutSign = readLastBox(step, '1').childElementCount

    await typeCode(step, '482917')
    await expect(field).toBeInvalid()
    // Once to read, and once for a screen reader.
    await expect(step.canvas.getAllByText(copy.showcaseWrong)).toHaveLength(2)

    const wrongBox = readLastBox(step, '7')

    await expect(wrongBox.childElementCount).toBe(partsWithoutSign + 1)

    const cross = wrongBox.lastElementChild?.innerHTML

    await typeCode(step, '482913')
    await expect(field).toBeValid()
    await expect(step.canvas.getAllByText(copy.showcaseSent)).toHaveLength(2)

    const rightBox = readLastBox(step, '3')
    const check = rightBox.lastElementChild?.innerHTML

    await expect(rightBox.childElementCount).toBe(partsWithoutSign + 1)
    await expect(check).not.toBe(cross)
  },
}

function CodeFromTheRight() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <InputOTPShowcase />
    </DirectionProvider>
  )
}

export const FromRightToLeftTheSignIsOnTheOuterCorner: Story = {
  render: CodeFromTheRight,
  async play(step) {
    await typeCode(step, '482913')

    const lastBox = readLastBox(step, '3')
    const signFrame = lastBox.lastElementChild?.getBoundingClientRect()
    const boxFrame = lastBox.getBoundingClientRect()
    const firstBoxFrame = readLastBox(step, '4').getBoundingClientRect()

    await expect(boxFrame.left).toBeLessThan(firstBoxFrame.left)
    await expect(signFrame?.left).toBeLessThan(boxFrame.left)
  },
}

export const TheSignGoesAwayWithTheNextDigit: Story = {
  render: InputOTPShowcase,
  async play(step) {
    const field = await typeCode(step, '482917')

    await expect(field).toBeInvalid()

    await step.userEvent.type(field, '{Backspace}')
    await expect(field).toBeValid()
    await expect(step.canvas.queryByText(copy.showcaseWrong)).toBeNull()
  },
}

export const ASecondWrongCodeIsAnsweredAgain: Story = {
  render: InputOTPShowcase,
  async play(step) {
    const field = await typeCode(step, '482917')
    const firstCross = readLastBox(step, '7').lastElementChild

    await expect(firstCross).toHaveStyle({ opacity: '1' })

    const movements = holdMovements()

    await step.userEvent.tripleClick(field)
    await step.userEvent.paste('111115')
    await expect(field).toHaveValue('111115')

    // The code is wrong all the time, so only the movement tells it again.
    const nextCross = readLastBox(step, '5').lastElementChild

    await expect(nextCross).toHaveStyle({ opacity: '0' })
    await movements.endMovements()
    await expect(nextCross).toHaveStyle({ opacity: '1' })
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}
