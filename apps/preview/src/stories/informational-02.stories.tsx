import type { Meta, StoryObj } from '@storybook/react-native'
import {
  type InformationalPage,
  InformationalScreen,
} from 'base-native/informational-02'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/informational-02.json'
import {
  informationalHeader,
  informationalWords,
} from '@/pages/informational-02-preview'

interface InformationalStoryProps {
  page: InformationalPage
}

function InformationalStory({ page }: InformationalStoryProps) {
  return (
    <InformationalScreen
      header={informationalHeader}
      page={page}
      words={informationalWords}
    />
  )
}

const meta = {
  title: 'Header informational',
  component: InformationalStory,
  args: {
    page: 'tradeHistory',
  },
} satisfies Meta<typeof InformationalStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function typeASearch({ canvas, userEvent }: PlayStep) {
  const missingLine = canvas.queryByText(
    informationalWords.propertySearch.confirmation,
  )

  await expect(missingLine).toBeNull()

  const field = canvas.getByRole('textbox', {
    name: informationalWords.propertySearch.label,
  })

  await userEvent.type(field, copy.searchWord)

  const searchButton = canvas.getByRole('button', {
    name: informationalWords.propertySearch.buttonLabel,
  })

  await userEvent.click(searchButton)

  async function showTheConfirmation() {
    const confirmationLine = canvas.getByText(
      informationalWords.propertySearch.confirmation,
    )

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
    page: 'connections',
  },
}

export const PropertySearch: Story = {
  args: {
    page: 'propertySearch',
  },
  play: typeASearch,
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
