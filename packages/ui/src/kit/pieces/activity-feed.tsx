import { ActivityFeed } from 'touchmade/activity-feed'

const activities = [
  {
    id: 'list',
    title: 'Shopping list',
    changes: [
      {
        id: 'milk',
        personName: 'Maya',
        action: 'added oat milk',
        timeLabel: '17:40',
        unread: true,
      },
    ],
  },
  {
    id: 'trip',
    title: 'Summer trip',
    changes: [
      {
        id: 'train',
        personName: 'Ben',
        action: 'booked the train',
        timeLabel: '14:05',
      },
    ],
  },
]

export function ActivityFeedPiece() {
  return <ActivityFeed items={activities} />
}
