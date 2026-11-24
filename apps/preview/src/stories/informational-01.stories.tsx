import type { Meta, StoryObj } from '@storybook/react-native'
import {
  type InformationalPage,
  InformationalScreen,
} from 'base-native/informational-01'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/informational-01.json'

interface InformationalStoryProps {
  page: InformationalPage
}

function InformationalStory({ page }: InformationalStoryProps) {
  return <InformationalScreen copy={copy} page={page} />
}

const meta = {
  title: 'Sidebar informational',
  component: InformationalStory,
  args: {
    page: 'tradeHistory',
  },
} satisfies Meta<typeof InformationalStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function searchForALot({ canvas, userEvent }: PlayStep) {
  const lotField = canvas.getByLabelText(copy.searchLabel)

  await userEvent.type(lotField, copy.searchWord)

  await expect(lotField).toHaveValue(copy.searchWord)

  const missingLine = canvas.queryByText(copy.searchConfirmation)

  await expect(missingLine).toBeNull()

  const searchButton = canvas.getByRole('button', { name: copy.searchAction })

  await userEvent.click(searchButton)

  async function showTheConfirmation() {
    const confirmationLine = canvas.getByText(copy.searchConfirmation)

    await expect(confirmationLine).toBeVisible()
  }

  await waitFor(showTheConfirmation)
}

export const TradeHistory: Story = {}

export const TradeHistoryWide: Story = {
  args: {
    page: 'tradeHistoryWide',
  },
}

export const ProjectAssets: Story = {
  args: {
    page: 'projectAssets',
  },
}

export const Orders: Story = {
  args: {
    page: 'orders',
  },
}

export const OrdersWide: Story = {
  args: {
    page: 'ordersWide',
  },
}

export const CustomerOverview: Story = {
  args: {
    page: 'customerOverview',
  },
}

export const CustomerDirectory: Story = {
  args: {
    page: 'customerDirectory',
  },
}

export const CalendarMonth: Story = {
  args: {
    page: 'calendarMonth',
  },
}

export const CalendarApplication: Story = {
  args: {
    page: 'calendarApplication',
  },
}

export const PersonalCalendar: Story = {
  args: {
    page: 'personalCalendar',
  },
}

export const Messages: Story = {
  args: {
    page: 'messages',
  },
}

export const Messaging: Story = {
  args: {
    page: 'messaging',
  },
}

export const ProjectOverview: Story = {
  args: {
    page: 'projectOverview',
  },
}

export const ProjectDetails: Story = {
  args: {
    page: 'projectDetails',
  },
}

export const DataSources: Story = {
  args: {
    page: 'dataSources',
  },
}

export const PropertySearch: Story = {
  args: {
    page: 'propertySearch',
  },
  play: searchForALot,
}

export const Profile: Story = {
  args: {
    page: 'profile',
  },
}

export const ProfileWide: Story = {
  args: {
    page: 'profileWide',
  },
}

export const ContentEditor: Story = {
  args: {
    page: 'contentEditor',
  },
}
