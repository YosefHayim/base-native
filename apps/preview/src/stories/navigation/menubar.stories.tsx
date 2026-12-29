import type { Meta, StoryObj } from '@storybook/react-native'

import { MenubarExamples } from '@/examples/navigation/menubar-examples'

const meta = {
  title: 'Menubar',
  component: MenubarExamples,
} satisfies Meta<typeof MenubarExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Bar: Story = {}
