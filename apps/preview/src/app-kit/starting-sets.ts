import copy from '@/copy/app-kit.json'

interface StartingSet {
  title: string
  picks: readonly string[]
}

// The page opens with these.
export const basicPicks: readonly string[] = [
  'switch',
  'text-field',
  'card',
  'button',
  'welcome-screen',
  'sign-in-screen',
  'sign-up-screen',
  'forgot-password-screen',
  'email-code-screen',
  'dashboard-screen',
  'profile-screen',
  'settings-screen',
]

export const startingSets: readonly StartingSet[] = [
  {
    title: copy.sets.basics,
    picks: basicPicks,
  },
  {
    title: copy.sets.shop,
    picks: [
      'chip-group',
      'search-bar',
      'order-summary',
      'button',
      'search-screen',
      'cart-screen',
      'checkout-screen',
      'success-screen',
      'order-tracking-screen',
    ],
  },
  {
    title: copy.sets.chat,
    picks: [
      'avatar',
      'chat-input',
      'activity-feed',
      'button-group',
      'inbox-screen',
      'conversation-screen',
      'notifications-screen',
      'profile-screen',
    ],
  },
]
