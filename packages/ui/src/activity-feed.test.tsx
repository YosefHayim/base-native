import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { ActivityFeed, ActivityFeedItem } from './activity-feed'

async function showsTheActivityWords() {
  const view = await render(
    <ActivityFeed layout="divided">
      <ActivityFeedItem
        action="commented on"
        personName="Maya"
        timeLabel="2h"
        unreadLabel="Unread"
        message="Looks good"
      />
    </ActivityFeed>,
  )

  expect(view.getByText('Maya')).toBeTruthy()
  expect(view.getByText('Looks good')).toBeTruthy()
}

async function marksAnUnreadActivityAsRead() {
  const view = await render(
    <ActivityFeedItem
      action="assigned"
      isUnread
      personName="Noah"
      timeLabel="1h"
      unreadLabel="Unread"
    />,
  )

  expect(view.getByLabelText('Unread')).toBeTruthy()

  await fireEvent.press(view.getByRole('button'))

  expect(view.queryByLabelText('Unread')).toBeNull()
}

describe('ActivityFeed', function describeActivityFeed() {
  test('shows the activity words', showsTheActivityWords)
  test('marks an unread activity as read', marksAnUnreadActivityAsRead)
})
