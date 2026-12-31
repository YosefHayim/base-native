// What touchmade.dev/design offers. Every component here has an example in
// kit/pieces, and every screen has a page in kit/screens and its data in
// kit/data.

/**
 * @typedef {'number' | 'choice' | 'typing' | 'content' | 'action'} KitRole
 */

/**
 * @typedef {'money' | 'health' | 'shop' | 'chat' | 'plans'} KitTopic
 */

/**
 * @typedef {object} KitListScreen
 * @property {string} name The name of the component, such as cart-screen.
 * @property {string} title
 */

/**
 * @typedef {object} ComponentPlace
 * @property {KitRole} role
 * @property {readonly KitTopic[]} topics Where it fits, so a mix from Random
 *   belongs together.
 */

/**
 * @typedef {KitListScreen & ComponentPlace} KitListComponent
 */

// A mix from Random takes one component of every role, from top to bottom.
/** @type {readonly KitRole[]} */
export const kitRoles = ['number', 'choice', 'typing', 'content', 'action']

/** @type {readonly KitTopic[]} */
export const kitTopics = ['money', 'health', 'shop', 'chat', 'plans']

/** @type {readonly KitListComponent[]} */
export const kitComponents = [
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
/** @type {readonly KitListScreen[]} */
export const kitScreens = [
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

/**
 * @param {string} name
 * @param {string} title
 * @param {KitTopic[]} topics
 * @returns {KitListComponent}
 */
function number(name, title, topics) {
  return { name, title, topics, role: 'number' }
}

/**
 * @param {string} name
 * @param {string} title
 * @param {KitTopic[]} topics
 * @returns {KitListComponent}
 */
function choice(name, title, topics) {
  return { name, title, topics, role: 'choice' }
}

/**
 * @param {string} name
 * @param {string} title
 * @param {KitTopic[]} topics
 * @returns {KitListComponent}
 */
function typing(name, title, topics) {
  return { name, title, topics, role: 'typing' }
}

/**
 * @param {string} name
 * @param {string} title
 * @param {KitTopic[]} topics
 * @returns {KitListComponent}
 */
function content(name, title, topics) {
  return { name, title, topics, role: 'content' }
}

/**
 * @param {string} name
 * @param {string} title
 * @param {KitTopic[]} topics
 * @returns {KitListComponent}
 */
function action(name, title, topics) {
  return { name, title, topics, role: 'action' }
}
