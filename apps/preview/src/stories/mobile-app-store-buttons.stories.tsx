import type { Meta, StoryObj } from '@storybook/react-native'

import { MobileAppStoreButtonsPreview } from '@/pages/mobile-app-store-buttons-preview'

const meta = {
  title: 'Mobile app store buttons',
  component: MobileAppStoreButtonsPreview,
} satisfies Meta<typeof MobileAppStoreButtonsPreview>

export default meta

type Story = StoryObj<typeof meta>

export const AllStores: Story = {}
