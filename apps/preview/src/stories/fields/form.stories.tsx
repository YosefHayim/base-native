import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/form.json'
import { FormExamples } from '@/examples/fields/form-examples'

const meta = {
  title: 'Form',
  component: FormExamples,
} satisfies Meta<typeof FormExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheErrorBesideTheLabel({ canvas }: PlayStep) {
  const label = canvas.getByText(copy.fieldLabel)
  const error = canvas.getByRole('alert')
  const labelBox = label.getBoundingClientRect()
  const errorBox = error.getBoundingClientRect()
  const verticalGap = Math.abs(labelBox.top - errorBox.top)
  const sitsBeside = verticalGap < labelBox.height

  await expect(sitsBeside).toBe(true)
}

export const WithError: Story = {
  play: showTheErrorBesideTheLabel,
}
