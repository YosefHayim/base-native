import type { AppNotification } from 'touchmade/notifications-screen'

interface NotificationThatOpens extends AppNotification {
  // The screen it leads to.
  opens: string
}

const MINUTE = 60_000

// Sample news. Ask your own server here, and give back the same shape.
export async function loadNotifications(): Promise<NotificationThatOpens[]> {
  const now = Date.now()

  return [
    {
      id: 'parcel',
      title: 'Your parcel is on its way',
      line: 'It arrives on Thursday.',
      at: new Date(now - 12 * MINUTE),
      read: false,
      opens: 'order-tracking-screen',
    },
    {
      id: 'message',
      title: 'Ben sent you a message',
      line: 'Can we meet at ten?',
      at: new Date(now - 95 * MINUTE),
      read: false,
      person: { name: 'Ben' },
      opens: 'conversation-screen',
    },
    {
      id: 'week',
      title: 'Your week in numbers',
      line: 'Sales went up by 12%.',
      at: new Date(now - 1500 * MINUTE),
      read: true,
      opens: 'dashboard-screen',
    },
  ]
}

// Tell your own server what was read and removed here.
export async function saveRead(_ids: readonly string[], _isRead: boolean) {}
export async function removeNotification(_id: string) {}
