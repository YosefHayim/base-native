import type { Meta, StoryObj } from '@storybook/react-native'
import {
  ActivityFeed,
  ActivityFeedItem,
  type ActivityFeedLayout,
} from 'base-native/activity-feed'
import { theme } from 'base-native/theme'
import { StyleSheet } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/activity-feed.json'

interface ActivitySample {
  personName: string
  action: string
  timeLabel: string
  message: string
  fileName: string | null
  fileKind: string
  isUnread: boolean
}

const activitySamples: readonly ActivitySample[] = [
  {
    personName: copy.firstPersonName,
    action: copy.firstAction,
    timeLabel: copy.firstTimeLabel,
    message: copy.firstMessage,
    fileName: copy.firstFileName,
    fileKind: 'pdf',
    isUnread: true,
  },
  {
    personName: copy.secondPersonName,
    action: copy.secondAction,
    timeLabel: copy.secondTimeLabel,
    message: copy.secondMessage,
    fileName: null,
    fileKind: 'document',
    isUnread: false,
  },
  {
    personName: copy.thirdPersonName,
    action: copy.thirdAction,
    timeLabel: copy.thirdTimeLabel,
    message: copy.thirdMessage,
    fileName: null,
    fileKind: 'document',
    isUnread: false,
  },
]

function readShownMessage(
  showsMessages: boolean,
  message: string,
): string | null {
  const isMessageHidden = showsMessages == false

  if (isMessageHidden) {
    return null
  }

  return message
}

interface ActivitySampleViewProps {
  sample: ActivitySample
  showsMessages: boolean
}

function ActivitySampleView({
  sample,
  showsMessages,
}: ActivitySampleViewProps) {
  const message = readShownMessage(showsMessages, sample.message)

  return (
    <ActivityFeedItem
      action={sample.action}
      fileKind={sample.fileKind}
      fileName={sample.fileName}
      isUnread={sample.isUnread}
      message={message}
      personName={sample.personName}
      timeLabel={sample.timeLabel}
      unreadLabel={copy.unreadLabel}
    />
  )
}

interface ActivityFeedStoryProps {
  layout: ActivityFeedLayout
  showsMessages: boolean
}

function ActivityFeedStory({
  layout,
  showsMessages,
}: ActivityFeedStoryProps) {
  function showActivitySample(sample: ActivitySample) {
    return (
      <ActivitySampleView
        key={sample.personName}
        sample={sample}
        showsMessages={showsMessages}
      />
    )
  }

  const activities = activitySamples.map(showActivitySample)

  return (
    <ActivityFeed layout={layout} style={looks.feed}>
      {activities}
    </ActivityFeed>
  )
}

const looks = StyleSheet.create({
  feed: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
  },
})

const meta = {
  title: 'Activity feed',
  component: ActivityFeedStory,
  args: {
    layout: 'divided',
    showsMessages: false,
  },
} satisfies Meta<typeof ActivityFeedStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function markTheFirstActivityRead({ canvas, userEvent }: PlayStep) {
  const unreadDot = canvas.getByLabelText(copy.unreadLabel)

  await expect(unreadDot).toBeVisible()

  const firstActivity = canvas.getByRole('button', {
    name: copy.firstPersonName,
  })

  await userEvent.click(firstActivity)

  const clearedDot = canvas.queryByLabelText(copy.unreadLabel)

  await expect(clearedDot).toBeNull()
}

export const Divided: Story = {}

export const Connected: Story = {
  args: {
    layout: 'connected',
  },
  play: markTheFirstActivityRead,
}

export const Spaced: Story = {
  args: {
    layout: 'spaced',
  },
}

export const MessagesDivided: Story = {
  args: {
    layout: 'divided',
    showsMessages: true,
  },
}

export const MessagesConnected: Story = {
  args: {
    layout: 'connected',
    showsMessages: true,
  },
}

export const MessagesSpaced: Story = {
  args: {
    layout: 'spaced',
    showsMessages: true,
  },
}
