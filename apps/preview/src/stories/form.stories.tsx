import type { Meta, StoryObj } from '@storybook/react-native'

import { FormPreview } from '@/pages/form-preview'

const meta = {
  title: 'Form',
  component: FormPreview,
} satisfies Meta<typeof FormPreview>

export default meta

type Story = StoryObj<typeof meta>

export const WithError: Story = {}
