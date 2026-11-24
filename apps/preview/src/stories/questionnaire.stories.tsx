import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/questionnaire.json'
import { QuestionnairePreview } from '@/pages/questionnaire-preview'

const meta = {
  title: 'Questionnaire',
  component: QuestionnairePreview,
} satisfies Meta<typeof QuestionnairePreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheFirstStep({ canvas }: PlayStep) {
  await expect(canvas.getByText('Question 1 of 2')).toBeVisible()

  await expect(canvas.getByRole('button', { name: copy.next })).toBeVisible()
}

export const Steps: Story = {
  play: showTheFirstStep,
}
