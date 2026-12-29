import type { InboxConversation } from 'touchmade/inbox-screen'

// Sample conversations. Ask your own server here, and give back the same shape.
export async function loadConversations(): Promise<InboxConversation[]> {
  return [
    {
      id: 'ben',
      name: 'Ben Carter',
      lastMessage: 'Can we meet at ten?',
      time: '09:12',
      unreadCount: 2,
      presence: 'online',
    },
    {
      id: 'maya',
      name: 'Maya Cohen',
      lastMessage: 'The photos are great, thank you!',
      time: 'Mon',
    },
    {
      id: 'omar',
      name: 'Omar Haddad',
      lastMessage: 'See you on Friday.',
      mine: true,
      time: 'Sun',
    },
  ]
}

// Tell your own server what was read here.
export async function saveConversationRead(_id: string, _isRead: boolean) {}
