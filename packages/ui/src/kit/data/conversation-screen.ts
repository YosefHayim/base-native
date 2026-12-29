import type { ConversationMessage } from 'touchmade/conversation-screen'

interface Conversation {
  personName: string
  messages: ConversationMessage[]
}

const benConversation: Conversation = {
  personName: 'Ben Carter',
  messages: [
    { id: 'ben-1', text: 'Good morning!', day: 'Today', time: '09:10' },
    { id: 'ben-2', text: 'Can we meet at ten?', day: 'Today', time: '09:12' },
  ],
}

const mayaConversation: Conversation = {
  personName: 'Maya Cohen',
  messages: [
    {
      id: 'maya-1',
      text: 'Here are the photos of the mugs.',
      day: 'Monday',
      time: '14:02',
      mine: true,
      status: 'read',
    },
    {
      id: 'maya-2',
      text: 'The photos are great, thank you!',
      day: 'Monday',
      time: '14:30',
    },
  ],
}

const omarConversation: Conversation = {
  personName: 'Omar Haddad',
  messages: [
    { id: 'omar-1', text: 'Is Friday good?', day: 'Sunday', time: '18:20' },
    {
      id: 'omar-2',
      text: 'See you on Friday.',
      day: 'Sunday',
      time: '18:24',
      mine: true,
      status: 'read',
    },
  ],
}

// Sample messages. Ask your own server for the ones of this id here, and give
// back the same shape. Without an id, it is the newest conversation.
export async function loadConversation(
  id: string | undefined,
): Promise<Conversation> {
  switch (id) {
    case 'maya':
      return mayaConversation

    case 'omar':
      return omarConversation

    default:
      return benConversation
  }
}

// Send the message to your own server here.
export async function sendMessage(_text: string) {}
