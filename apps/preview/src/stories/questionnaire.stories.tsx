import type { Meta, StoryObj } from '@storybook/react-native'

import { QuestionnairePreview } from '@/pages/questionnaire-preview'

const meta = {
  title: 'Questionnaire',
  component: QuestionnairePreview,
} satisfies Meta<typeof QuestionnairePreview>

export default meta

type Story = StoryObj<typeof meta>

export const Steps: Story = {}
