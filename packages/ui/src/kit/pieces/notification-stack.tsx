import { NotificationStack } from 'touchmade/notification-stack'

const notifications = [
  {
    name: 'ben',
    title: 'Ben',
    description: 'Can we meet at ten?',
    time: '09:12',
  },
  {
    name: 'plants',
    title: 'Water the plants',
    description: 'The ones on the balcony too.',
    time: '08:00',
  },
  {
    name: 'maya',
    title: 'Maya',
    description: 'Sent you three photos.',
    time: '07:45',
  },
]

export function NotificationStackPiece() {
  return <NotificationStack label="New today" notifications={notifications} />
}
