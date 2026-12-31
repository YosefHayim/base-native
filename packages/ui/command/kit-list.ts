// What touchmade.dev/design offers. Every component here has an example in
// kit/pieces, and every screen has a page in kit/screens and its data in
// kit/data.

type KitRole = 'number' | 'choice' | 'typing' | 'content' | 'action'

type KitTopic = 'money' | 'health' | 'shop' | 'chat' | 'plans'

interface KitListScreen {
  // The name of the component, such as cart-screen.
  name: string
  title: string
}

export interface KitListComponent extends KitListScreen {
  role: KitRole
  // Where it fits, so a mix from Random belongs together.
  topics: readonly KitTopic[]
}

// A mix from Random takes one component of every role, from top to bottom.
export const kitRoles: readonly KitRole[] = [
  'number',
  'choice',
  'typing',
  'content',
  'action',
]

export const kitTopics: readonly KitTopic[] = [
  'money',
  'health',
  'shop',
  'chat',
  'plans',
]

export const kitComponents: readonly KitListComponent[] = [
  number('metric', 'Metric', ['money', 'shop']),
  number('chart', 'Chart', ['money', 'health']),
  number('pie-chart', 'Pie chart', ['money']),
  number('credit-card', 'Credit card', ['money', 'shop']),
  number('savings-jar', 'Savings jar', ['money']),
  number('activity-gauge', 'Activity gauge', ['health']),
  number('streak-map', 'Streak map', ['health']),
  number('countdown', 'Countdown', ['shop', 'plans']),
  number('calendar', 'Calendar', ['plans']),
  number('avatar', 'Avatar', ['chat', 'plans']),
  number('notification-stack', 'Notification stack', ['chat']),

  choice('switch', 'Switch', ['money', 'health', 'chat', 'plans']),
  choice('toggle-group', 'Toggle group', ['money', 'health']),
  choice('slider', 'Slider', ['health']),
  choice('mood-slider', 'Mood slider', ['health', 'chat']),
  choice('dial', 'Dial', ['health']),
  choice('stepper', 'Stepper', ['shop', 'plans']),
  choice('checkbox', 'Checkbox', ['shop']),
  choice('radio-group', 'Radio group', ['shop']),
  choice('price-range', 'Price range', ['shop']),
  choice('chip-group', 'Chip group', ['shop', 'chat', 'plans']),
  choice('select', 'Select', ['money', 'plans']),
  choice('week-strip', 'Week strip', ['plans', 'health']),
  choice('time-slots', 'Time slots', ['plans']),

  typing('text-field', 'Text field', ['money', 'health', 'shop', 'plans']),
  typing('search-bar', 'Search bar', ['money', 'shop', 'chat', 'plans']),
  typing('textarea', 'Textarea', ['health', 'chat', 'plans']),
  typing('password-field', 'Password field', ['money']),
  typing('phone-field', 'Phone field', ['shop', 'plans', 'chat']),
  typing('money-field', 'Money field', ['money']),
  typing('coupon-field', 'Coupon field', ['shop']),
  typing('chat-input', 'Chat input', ['chat']),

  content('card', 'Card', ['health', 'plans']),
  content('item', 'Item', ['chat', 'plans']),
  content('detail-list', 'Detail list', ['money', 'shop']),
  content('order-summary', 'Order summary', ['money', 'shop']),
  content('review-summary', 'Review summary', ['shop']),
  content('journey-line', 'Journey line', ['shop']),
  content('timeline', 'Timeline', ['plans', 'health']),
  content('accordion', 'Accordion', ['money', 'plans']),
  content('leaderboard', 'Leaderboard', ['health', 'chat']),
  content('poll', 'Poll', ['chat', 'plans']),
  content('activity-feed', 'Activity feed', ['chat', 'plans']),
  content('alert', 'Alert', ['money', 'shop']),

  action('button', 'Button', ['money', 'health', 'shop', 'plans']),
  action('button-group', 'Button group', ['chat']),
  action('split-button', 'Split button', ['money', 'health']),
  action('confirm-slider', 'Confirm slider', ['money', 'shop', 'plans']),
  action('copy-button', 'Copy button', ['chat', 'shop']),
  action('social-button', 'Social button', ['chat']),
  action('dialog', 'Dialog', ['chat', 'plans']),
  action('action-sheet', 'Action sheet', ['chat', 'health']),
  action('scratch-card', 'Scratch card', ['shop']),
]

// In the order people meet them: first days, every day, buying, talking.
export const kitScreens: readonly KitListScreen[] = [
  { name: 'welcome-screen', title: 'Welcome' },
  { name: 'sign-in-screen', title: 'Sign in' },
  { name: 'sign-up-screen', title: 'Sign up' },
  { name: 'forgot-password-screen', title: 'Forgot password' },
  { name: 'email-code-screen', title: 'Email code' },
  { name: 'questions-screen', title: 'First questions' },
  { name: 'dashboard-screen', title: 'Dashboard' },
  { name: 'notifications-screen', title: 'Notifications' },
  { name: 'profile-screen', title: 'Profile' },
  { name: 'edit-profile-screen', title: 'Edit profile' },
  { name: 'settings-screen', title: 'Settings' },
  { name: 'help-screen', title: 'Help' },
  { name: 'feedback-screen', title: 'Feedback' },
  { name: 'invite-screen', title: 'Invite' },
  { name: 'legal-screen', title: 'Privacy' },
  { name: 'delete-account-screen', title: 'Delete account' },
  { name: 'search-screen', title: 'Search' },
  { name: 'cart-screen', title: 'Cart' },
  { name: 'checkout-screen', title: 'Checkout' },
  { name: 'order-tracking-screen', title: 'Order tracking' },
  { name: 'paywall-screen', title: 'Paywall' },
  { name: 'success-screen', title: 'Success' },
  { name: 'inbox-screen', title: 'Inbox' },
  { name: 'conversation-screen', title: 'Conversation' },
]

function number(
  name: string,
  title: string,
  topics: KitTopic[],
): KitListComponent {
  return { name, title, topics, role: 'number' }
}

function choice(
  name: string,
  title: string,
  topics: KitTopic[],
): KitListComponent {
  return { name, title, topics, role: 'choice' }
}

function typing(
  name: string,
  title: string,
  topics: KitTopic[],
): KitListComponent {
  return { name, title, topics, role: 'typing' }
}

function content(
  name: string,
  title: string,
  topics: KitTopic[],
): KitListComponent {
  return { name, title, topics, role: 'content' }
}

function action(
  name: string,
  title: string,
  topics: KitTopic[],
): KitListComponent {
  return { name, title, topics, role: 'action' }
}
