import { componentGroups } from './component-groups'

export type CatalogueHref =
  | '/components/accordion'
  | '/components/action-sheet'
  | '/components/alert'
  | '/components/alert-dialog'
  | '/components/app-bar'
  | '/components/aspect-ratio'
  | '/components/attachment'
  | '/components/avatar'
  | '/components/background-pattern'
  | '/components/badge'
  | '/components/badge-group'
  | '/components/brand-icon'
  | '/components/breadcrumb'
  | '/components/text-link'
  | '/components/bubble'
  | '/components/button'
  | '/components/button-group'
  | '/components/calendar'
  | '/components/card'
  | '/components/carousel'
  | '/components/deep-carousel'
  | '/components/chart'
  | '/components/chat-input'
  | '/components/checkbox'
  | '/components/code-block'
  | '/components/collapsible'
  | '/components/combobox'
  | '/components/command'
  | '/components/confetti'
  | '/components/confirm-slider'
  | '/components/context-menu'
  | '/components/copy-button'
  | '/components/countdown'
  | '/components/credit-card'
  | '/components/dialog'
  | '/components/direction'
  | '/components/dot'
  | '/components/dropdown-menu'
  | '/components/empty'
  | '/components/entrance'
  | '/components/feature-tour'
  | '/components/featured-icon'
  | '/components/field'
  | '/components/file-icon'
  | '/components/file-upload'
  | '/components/flag'
  | '/components/flip-card'
  | '/components/markdown'
  | '/components/streaming-text'
  | '/components/prompt-suggestions'
  | '/components/reply-actions'
  | '/components/typing-dots'
  | '/components/reaction-picker'
  | '/components/swipe-reply'
  | '/components/mention-input'
  | '/components/dictation-button'
  | '/components/link-preview'
  | '/components/mini-player'
  | '/components/audio-player'
  | '/components/lyrics'
  | '/components/video-feed'
  | '/components/flying-comments'
  | '/components/double-tap-like'
  | '/components/photo-grid'
  | '/components/code-scanner'
  | '/components/camera-capture'
  | '/components/map-stops'
  | '/components/run-splits'
  | '/components/poll'
  | '/components/leaderboard'
  | '/components/kanban-board'
  | '/components/lesson-path'
  | '/components/price-range'
  | '/components/trend-line'
  | '/components/funnel-chart'
  | '/components/money-flow'
  | '/components/hundred-squares'
  | '/components/ranked-list'
  | '/components/plan-comparison'
  | '/components/notification-stack'
  | '/components/glass'
  | '/components/parallax-header'
  | '/components/moving-background'
  | '/components/wave-progress'
  | '/components/shape-loader'
  | '/components/split-button'
  | '/components/keyboard-form'
  | '/components/number-field'
  | '/components/money-field'
  | '/components/phone-field'
  | '/components/multi-select'
  | '/components/time-picker'
  | '/components/editable-text'
  | '/components/highlight-text'
  | '/components/loading-cover'
  | '/components/detail-list'
  | '/components/compare-changes'
  | '/components/event-calendar'
  | '/components/project-timeline'
  | '/components/address-search'
  | '/components/coupon-field'
  | '/components/saved-cards'
  | '/components/buy-bar'
  | '/components/address-book'
  | '/components/coupon-wallet'
  | '/components/gift-card'
  | '/components/order-summary'
  | '/components/heat-map'
  | '/components/candlestick-chart'
  | '/components/grouped-bars'
  | '/components/file-browser'
  | '/components/comment-thread'
  | '/components/document-viewer'
  | '/components/chip-group'
  | '/components/bubble-choice'
  | '/components/stacked-meter'
  | '/components/picture'
  | '/components/sortable-grid'
  | '/components/video-trimmer'
  | '/components/time-slots'
  | '/components/weekly-hours'
  | '/components/month-picker'
  | '/components/language-picker'
  | '/components/floating-toolbar'
  | '/components/morph-button'
  | '/components/floating-bubble'
  | '/components/glow-border'
  | '/components/tilt-card'
  | '/components/rotating-words'
  | '/components/scroll-fade'
  | '/components/scroll-progress'
  | '/components/split-view'
  | '/components/notifications-screen'
  | '/components/privacy-choices-screen'
  | '/components/two-factor-screen'
  | '/components/gauge'
  | '/components/live-chart'
  | '/components/scatter-chart'
  | '/components/bars-with-line'
  | '/components/waterfall-chart'
  | '/components/goal-bar'
  | '/components/treemap'
  | '/components/product-options'
  | '/components/review-summary'
  | '/components/model-selector'
  | '/components/flashcards'
  | '/components/interval-timer'
  | '/components/location-picker'
  | '/components/section-list'
  | '/components/pill-pack'
  | '/components/body-map'
  | '/components/radio-tuner'
  | '/components/floor-plan'
  | '/components/breath-pacer'
  | '/components/candle-timer'
  | '/components/developing-photo'
  | '/components/sticker-peel'
  | '/components/choice-card'
  | '/components/password-field'
  | '/components/cascade-picker'
  | '/components/category-tree'
  | '/components/emoji-picker'
  | '/components/week-strip'
  | '/components/image-cropper'
  | '/components/story-viewer'
  | '/components/masonry'
  | '/components/expanding-card'
  | '/components/share-sheet'
  | '/components/selection-bar'
  | '/components/reorder-list'
  | '/components/streak-map'
  | '/components/day-agenda'
  | '/components/tape-measure'
  | '/components/day-ring'
  | '/components/seat-map'
  | '/components/thumb-menu'
  | '/components/offline-outbox'
  | '/components/permission-preview'
  | '/components/sort-deck'
  | '/components/receipt-printer'
  | '/components/photo-pile'
  | '/components/journey-line'
  | '/components/voice-note'
  | '/components/memory-shelf'
  | '/components/dial'
  | '/components/mood-slider'
  | '/components/bill-splitter'
  | '/components/time-zone-ribbon'
  | '/components/price-tug'
  | '/components/undo-button'
  | '/components/live-pill'
  | '/components/card-wallet'
  | '/components/tear-ticket'
  | '/components/scratch-card'
  | '/components/envelope'
  | '/components/habit-garden'
  | '/components/peek'
  | '/components/savings-jar'
  | '/components/sun-path'
  | '/components/departure-board'
  | '/components/approval-card'
  | '/components/thinking-trail'
  | '/components/voice-orb'
  | '/components/one-line'
  | '/components/sand-plate'
  | '/components/compass-field'
  | '/components/flock'
  | '/components/mercury'
  | '/components/eclipse'
  | '/components/folded-paper'
  | '/components/listener'
  | '/components/source-peek'
  | '/components/confidence-text'
  | '/components/floating-button'
  | '/components/form'
  | '/components/hint'
  | '/components/hover-card'
  | '/components/icon'
  | '/components/image-comparison'
  | '/components/image-viewer'
  | '/components/index-bar'
  | '/components/input-group'
  | '/components/input-otp'
  | '/components/item'
  | '/components/kbd'
  | '/components/label'
  | '/components/list-footer'
  | '/components/marker'
  | '/components/marquee'
  | '/components/masked-field'
  | '/components/menu-button'
  | '/components/menubar'
  | '/components/message'
  | '/components/message-scroller'
  | '/components/native-select'
  | '/components/nav-bar'
  | '/components/navigation-menu'
  | '/components/notice-bar'
  | '/components/number-keypad'
  | '/components/number-ticker'
  | '/components/pagination'
  | '/components/play-button'
  | '/components/popover'
  | '/components/progress'
  | '/components/pull-to-refresh'
  | '/components/questionnaire'
  | '/components/qr-code'
  | '/components/radio-group'
  | '/components/rating'
  | '/components/resizable'
  | '/components/scroll-area'
  | '/components/search-bar'
  | '/components/select'
  | '/components/separator'
  | '/components/sheet'
  | '/components/show-more'
  | '/components/shimmer-text'
  | '/components/sidebar'
  | '/components/signature-pad'
  | '/components/skeleton'
  | '/components/slider'
  | '/components/social-button'
  | '/components/data-table'
  | '/components/speed-dial'
  | '/components/stepper'
  | '/components/spinner'
  | '/components/swipe-action'
  | '/components/switch'
  | '/components/tab-bar'
  | '/components/table'
  | '/components/tabs'
  | '/components/tag'
  | '/components/tags-input'
  | '/components/text-field'
  | '/components/textarea'
  | '/components/theme-toggle'
  | '/components/timeline'
  | '/components/toast'
  | '/components/toggle'
  | '/components/toggle-group'
  | '/components/tooltip'
  | '/components/trace'
  | '/components/video-player'
  | '/components/wheel-picker'
  | '/components/card-header'
  | '/components/image-picker'
  | '/components/activity-gauge'
  | '/components/filter-bar'
  | '/components/activity-feed'
  | '/components/header-navigation'
  | '/components/radar-chart'
  | '/components/section-footer'
  | '/components/metric'
  | '/components/inline-cta'
  | '/components/page-header'
  | '/components/progress-steps'
  | '/components/pie-chart'
  | '/components/section-header'
  | '/components/tree-view'
  | '/components/typewriter'
  | '/components/gradient-picker'
  | '/components/date-picker'
  | '/components/color-picker'
  | '/components/illustrations'
  | '/components/mobile-app-store-buttons'
  | '/components/text-editors'
  | '/components/utility-buttons'
  | '/components/sign-in-screen'
  | '/components/sign-up-screen'
  | '/components/forgot-password-screen'
  | '/components/email-code-screen'
  | '/components/new-password-screen'
  | '/components/check-email-screen'
  | '/components/unlock-screen'
  | '/components/delete-account-screen'
  | '/components/welcome-screen'
  | '/components/questions-screen'
  | '/components/ask-permission-screen'
  | '/components/paywall-screen'
  | '/components/whats-new-screen'
  | '/components/settings-screen'
  | '/components/profile-screen'
  | '/components/edit-profile-screen'
  | '/components/article-screen'
  | '/components/invite-screen'
  | '/components/feedback-screen'
  | '/components/help-screen'
  | '/components/legal-screen'
  | '/components/identity-check-screen'
  | '/components/dashboard-screen'
  | '/components/search-screen'
  | '/components/inbox-screen'
  | '/components/conversation-screen'
  | '/components/incoming-call-screen'
  | '/components/call-screen'
  | '/components/cart-screen'
  | '/components/checkout-screen'
  | '/components/order-tracking-screen'
  | '/components/success-screen'
  | '/components/problem-screen'

export interface CatalogueComingEntry {
  kind: 'coming'
  name: string
  line: string
}

export interface CatalogueLiveEntry {
  kind: 'live'
  name: string
  line: string
  href: CatalogueHref
}

export type CatalogueEntry = CatalogueComingEntry | CatalogueLiveEntry

function createLiveCard(name: string, href: CatalogueHref): CatalogueLiveEntry {
  return {
    kind: 'live',
    name,
    line: en.catalogueReadyLine,
    href,
  }
}

export function pickLiveEntries(
  entries: readonly CatalogueEntry[],
): CatalogueLiveEntry[] {
  function isLive(entry: CatalogueEntry): entry is CatalogueLiveEntry {
    return entry.kind == 'live'
  }

  return entries.filter(isLive)
}

export const catalogueEntries: CatalogueEntry[] = [
  createLiveCard('Accordion', '/components/accordion'),
  createLiveCard('Action sheet', '/components/action-sheet'),
  createLiveCard('Alert', '/components/alert'),
  createLiveCard('Alert dialog', '/components/alert-dialog'),
  createLiveCard('App bar', '/components/app-bar'),
  createLiveCard('Aspect ratio', '/components/aspect-ratio'),
  createLiveCard('Attachment', '/components/attachment'),
  createLiveCard('Avatar', '/components/avatar'),
  createLiveCard('Background pattern', '/components/background-pattern'),
  createLiveCard('Badge', '/components/badge'),
  createLiveCard('Badge group', '/components/badge-group'),
  createLiveCard('Brand icon', '/components/brand-icon'),
  createLiveCard('Breadcrumb', '/components/breadcrumb'),
  createLiveCard('Text link', '/components/text-link'),
  createLiveCard('Bubble', '/components/bubble'),
  {
    kind: 'live',
    name: 'Button',
    line: en.buttonCatalogueLine,
    href: '/components/button',
  },
  createLiveCard('Button group', '/components/button-group'),
  createLiveCard('Calendar', '/components/calendar'),
  createLiveCard('Card', '/components/card'),
  createLiveCard('Carousel', '/components/carousel'),
  createLiveCard('Deep carousel', '/components/deep-carousel'),
  createLiveCard('Chart', '/components/chart'),
  createLiveCard('Chat input', '/components/chat-input'),
  createLiveCard('Checkbox', '/components/checkbox'),
  createLiveCard('Code block', '/components/code-block'),
  createLiveCard('Collapsible', '/components/collapsible'),
  createLiveCard('Combobox', '/components/combobox'),
  createLiveCard('Command', '/components/command'),
  createLiveCard('Confetti', '/components/confetti'),
  createLiveCard('Confirm slider', '/components/confirm-slider'),
  createLiveCard('Context menu', '/components/context-menu'),
  createLiveCard('Copy button', '/components/copy-button'),
  createLiveCard('Countdown', '/components/countdown'),
  createLiveCard('Credit card', '/components/credit-card'),
  {
    kind: 'live',
    name: 'Dialog',
    line: en.dialogCatalogueLine,
    href: '/components/dialog',
  },
  createLiveCard('Direction', '/components/direction'),
  createLiveCard('Dot', '/components/dot'),
  createLiveCard('Dropdown menu', '/components/dropdown-menu'),
  createLiveCard('Empty', '/components/empty'),
  createLiveCard('Entrance', '/components/entrance'),
  createLiveCard('Feature tour', '/components/feature-tour'),
  createLiveCard('Featured icon', '/components/featured-icon'),
  createLiveCard('Field', '/components/field'),
  createLiveCard('File icon', '/components/file-icon'),
  createLiveCard('File upload', '/components/file-upload'),
  createLiveCard('Flag', '/components/flag'),
  createLiveCard('Flip card', '/components/flip-card'),
  createLiveCard('Markdown', '/components/markdown'),
  createLiveCard('Streaming text', '/components/streaming-text'),
  createLiveCard('Prompt suggestions', '/components/prompt-suggestions'),
  createLiveCard('Reply actions', '/components/reply-actions'),
  createLiveCard('Typing dots', '/components/typing-dots'),
  createLiveCard('Reaction picker', '/components/reaction-picker'),
  createLiveCard('Swipe reply', '/components/swipe-reply'),
  createLiveCard('Mention input', '/components/mention-input'),
  createLiveCard('Dictation button', '/components/dictation-button'),
  createLiveCard('Link preview', '/components/link-preview'),
  createLiveCard('Mini player', '/components/mini-player'),
  createLiveCard('Audio player', '/components/audio-player'),
  createLiveCard('Lyrics', '/components/lyrics'),
  createLiveCard('Video feed', '/components/video-feed'),
  createLiveCard('Flying comments', '/components/flying-comments'),
  createLiveCard('Double tap like', '/components/double-tap-like'),
  createLiveCard('Photo grid', '/components/photo-grid'),
  createLiveCard('Code scanner', '/components/code-scanner'),
  createLiveCard('Camera capture', '/components/camera-capture'),
  createLiveCard('Map stops', '/components/map-stops'),
  createLiveCard('Run splits', '/components/run-splits'),
  createLiveCard('Poll', '/components/poll'),
  createLiveCard('Leaderboard', '/components/leaderboard'),
  createLiveCard('Kanban board', '/components/kanban-board'),
  createLiveCard('Lesson path', '/components/lesson-path'),
  createLiveCard('Price range', '/components/price-range'),
  createLiveCard('Trend line', '/components/trend-line'),
  createLiveCard('Funnel chart', '/components/funnel-chart'),
  createLiveCard('Money flow', '/components/money-flow'),
  createLiveCard('Hundred squares', '/components/hundred-squares'),
  createLiveCard('Ranked list', '/components/ranked-list'),
  createLiveCard('Plan comparison', '/components/plan-comparison'),
  createLiveCard('Notification stack', '/components/notification-stack'),
  createLiveCard('Glass', '/components/glass'),
  createLiveCard('Parallax header', '/components/parallax-header'),
  createLiveCard('Moving background', '/components/moving-background'),
  createLiveCard('Wave progress', '/components/wave-progress'),
  createLiveCard('Shape loader', '/components/shape-loader'),
  createLiveCard('Split button', '/components/split-button'),
  createLiveCard('Keyboard form', '/components/keyboard-form'),
  createLiveCard('Number field', '/components/number-field'),
  createLiveCard('Money field', '/components/money-field'),
  createLiveCard('Phone field', '/components/phone-field'),
  createLiveCard('Multi select', '/components/multi-select'),
  createLiveCard('Time picker', '/components/time-picker'),
  createLiveCard('Editable text', '/components/editable-text'),
  createLiveCard('Highlight text', '/components/highlight-text'),
  createLiveCard('Loading cover', '/components/loading-cover'),
  createLiveCard('Detail list', '/components/detail-list'),
  createLiveCard('Compare changes', '/components/compare-changes'),
  createLiveCard('Event calendar', '/components/event-calendar'),
  createLiveCard('Project timeline', '/components/project-timeline'),
  createLiveCard('Address search', '/components/address-search'),
  createLiveCard('Coupon field', '/components/coupon-field'),
  createLiveCard('Saved cards', '/components/saved-cards'),
  createLiveCard('Buy bar', '/components/buy-bar'),
  createLiveCard('Address book', '/components/address-book'),
  createLiveCard('Coupon wallet', '/components/coupon-wallet'),
  createLiveCard('Gift card', '/components/gift-card'),
  createLiveCard('Order summary', '/components/order-summary'),
  createLiveCard('Heat map', '/components/heat-map'),
  createLiveCard('Candlestick chart', '/components/candlestick-chart'),
  createLiveCard('Grouped bars', '/components/grouped-bars'),
  createLiveCard('File browser', '/components/file-browser'),
  createLiveCard('Comment thread', '/components/comment-thread'),
  createLiveCard('Document viewer', '/components/document-viewer'),
  createLiveCard('Chip group', '/components/chip-group'),
  createLiveCard('Bubble choice', '/components/bubble-choice'),
  createLiveCard('Stacked meter', '/components/stacked-meter'),
  createLiveCard('Image', '/components/picture'),
  createLiveCard('Sortable grid', '/components/sortable-grid'),
  createLiveCard('Video trimmer', '/components/video-trimmer'),
  createLiveCard('Time slots', '/components/time-slots'),
  createLiveCard('Weekly hours', '/components/weekly-hours'),
  createLiveCard('Month picker', '/components/month-picker'),
  createLiveCard('Language picker', '/components/language-picker'),
  createLiveCard('Floating toolbar', '/components/floating-toolbar'),
  createLiveCard('Morph button', '/components/morph-button'),
  createLiveCard('Floating bubble', '/components/floating-bubble'),
  createLiveCard('Glow border', '/components/glow-border'),
  createLiveCard('Tilt card', '/components/tilt-card'),
  createLiveCard('Rotating words', '/components/rotating-words'),
  createLiveCard('Scroll fade', '/components/scroll-fade'),
  createLiveCard('Scroll progress', '/components/scroll-progress'),
  createLiveCard('Split view', '/components/split-view'),
  createLiveCard('Notifications', '/components/notifications-screen'),
  createLiveCard('Privacy choices', '/components/privacy-choices-screen'),
  createLiveCard('Two-factor sign-in', '/components/two-factor-screen'),
  createLiveCard('Gauge', '/components/gauge'),
  createLiveCard('Live chart', '/components/live-chart'),
  createLiveCard('Scatter chart', '/components/scatter-chart'),
  createLiveCard('Bars with a line', '/components/bars-with-line'),
  createLiveCard('Waterfall chart', '/components/waterfall-chart'),
  createLiveCard('Goal bar', '/components/goal-bar'),
  createLiveCard('Treemap', '/components/treemap'),
  createLiveCard('Product options', '/components/product-options'),
  createLiveCard('Review summary', '/components/review-summary'),
  createLiveCard('Model selector', '/components/model-selector'),
  createLiveCard('Flashcards', '/components/flashcards'),
  createLiveCard('Interval timer', '/components/interval-timer'),
  createLiveCard('Location picker', '/components/location-picker'),
  createLiveCard('Section list', '/components/section-list'),
  createLiveCard('Pill pack', '/components/pill-pack'),
  createLiveCard('Body map', '/components/body-map'),
  createLiveCard('Radio tuner', '/components/radio-tuner'),
  createLiveCard('Floor plan', '/components/floor-plan'),
  createLiveCard('Breath pacer', '/components/breath-pacer'),
  createLiveCard('Candle timer', '/components/candle-timer'),
  createLiveCard('Developing photo', '/components/developing-photo'),
  createLiveCard('Sticker peel', '/components/sticker-peel'),
  createLiveCard('Choice card', '/components/choice-card'),
  createLiveCard('Password field', '/components/password-field'),
  createLiveCard('Cascade picker', '/components/cascade-picker'),
  createLiveCard('Category tree', '/components/category-tree'),
  createLiveCard('Emoji picker', '/components/emoji-picker'),
  createLiveCard('Week strip', '/components/week-strip'),
  createLiveCard('Image cropper', '/components/image-cropper'),
  createLiveCard('Story viewer', '/components/story-viewer'),
  createLiveCard('Masonry', '/components/masonry'),
  createLiveCard('Expanding card', '/components/expanding-card'),
  createLiveCard('Share sheet', '/components/share-sheet'),
  createLiveCard('Selection bar', '/components/selection-bar'),
  createLiveCard('Reorder list', '/components/reorder-list'),
  createLiveCard('Streak map', '/components/streak-map'),
  createLiveCard('Day agenda', '/components/day-agenda'),
  createLiveCard('Tape measure', '/components/tape-measure'),
  createLiveCard('Day ring', '/components/day-ring'),
  createLiveCard('Seat map', '/components/seat-map'),
  createLiveCard('Thumb menu', '/components/thumb-menu'),
  createLiveCard('Offline outbox', '/components/offline-outbox'),
  createLiveCard('Permission preview', '/components/permission-preview'),
  createLiveCard('Sort deck', '/components/sort-deck'),
  createLiveCard('Receipt printer', '/components/receipt-printer'),
  createLiveCard('Photo pile', '/components/photo-pile'),
  createLiveCard('Journey line', '/components/journey-line'),
  createLiveCard('Voice note', '/components/voice-note'),
  createLiveCard('Memory shelf', '/components/memory-shelf'),
  createLiveCard('Dial', '/components/dial'),
  createLiveCard('Mood slider', '/components/mood-slider'),
  createLiveCard('Bill splitter', '/components/bill-splitter'),
  createLiveCard('Time zone ribbon', '/components/time-zone-ribbon'),
  createLiveCard('Price tug', '/components/price-tug'),
  createLiveCard('Undo button', '/components/undo-button'),
  createLiveCard('Live pill', '/components/live-pill'),
  createLiveCard('Card wallet', '/components/card-wallet'),
  createLiveCard('Tear ticket', '/components/tear-ticket'),
  createLiveCard('Scratch card', '/components/scratch-card'),
  createLiveCard('Envelope', '/components/envelope'),
  createLiveCard('Habit garden', '/components/habit-garden'),
  createLiveCard('Peek', '/components/peek'),
  createLiveCard('Savings jar', '/components/savings-jar'),
  createLiveCard('Sun path', '/components/sun-path'),
  createLiveCard('Departure board', '/components/departure-board'),
  createLiveCard('Approval card', '/components/approval-card'),
  createLiveCard('Thinking trail', '/components/thinking-trail'),
  createLiveCard('Voice orb', '/components/voice-orb'),
  createLiveCard('One line', '/components/one-line'),
  createLiveCard('Sand plate', '/components/sand-plate'),
  createLiveCard('Compass field', '/components/compass-field'),
  createLiveCard('Flock', '/components/flock'),
  createLiveCard('Mercury', '/components/mercury'),
  createLiveCard('Eclipse', '/components/eclipse'),
  createLiveCard('Folded paper', '/components/folded-paper'),
  createLiveCard('Listener', '/components/listener'),
  createLiveCard('Source peek', '/components/source-peek'),
  createLiveCard('Confidence text', '/components/confidence-text'),
  createLiveCard('Floating button', '/components/floating-button'),
  createLiveCard('Form', '/components/form'),
  createLiveCard('Hint', '/components/hint'),
  createLiveCard('Hover card', '/components/hover-card'),
  createLiveCard('Icon', '/components/icon'),
  createLiveCard('Image comparison', '/components/image-comparison'),
  createLiveCard('Image viewer', '/components/image-viewer'),
  createLiveCard('Index bar', '/components/index-bar'),
  createLiveCard('Input group', '/components/input-group'),
  createLiveCard('Input OTP', '/components/input-otp'),
  createLiveCard('Item', '/components/item'),
  createLiveCard('Kbd', '/components/kbd'),
  createLiveCard('Label', '/components/label'),
  createLiveCard('List footer', '/components/list-footer'),
  createLiveCard('Marker', '/components/marker'),
  createLiveCard('Marquee', '/components/marquee'),
  createLiveCard('Masked field', '/components/masked-field'),
  createLiveCard('Menu button', '/components/menu-button'),
  createLiveCard('Menubar', '/components/menubar'),
  createLiveCard('Message', '/components/message'),
  createLiveCard('Message scroller', '/components/message-scroller'),
  createLiveCard('Native select', '/components/native-select'),
  createLiveCard('Nav bar', '/components/nav-bar'),
  createLiveCard('Navigation menu', '/components/navigation-menu'),
  createLiveCard('Notice bar', '/components/notice-bar'),
  createLiveCard('Number keypad', '/components/number-keypad'),
  createLiveCard('Number ticker', '/components/number-ticker'),
  createLiveCard('Pagination', '/components/pagination'),
  createLiveCard('Play button', '/components/play-button'),
  createLiveCard('Popover', '/components/popover'),
  createLiveCard('Progress', '/components/progress'),
  createLiveCard('Pull to refresh', '/components/pull-to-refresh'),
  createLiveCard('Questionnaire', '/components/questionnaire'),
  createLiveCard('QR code', '/components/qr-code'),
  createLiveCard('Radio group', '/components/radio-group'),
  createLiveCard('Rating', '/components/rating'),
  createLiveCard('Resizable', '/components/resizable'),
  createLiveCard('Scroll area', '/components/scroll-area'),
  createLiveCard('Search bar', '/components/search-bar'),
  createLiveCard('Select', '/components/select'),
  createLiveCard('Separator', '/components/separator'),
  createLiveCard('Sheet', '/components/sheet'),
  createLiveCard('Show more', '/components/show-more'),
  createLiveCard('Shimmer text', '/components/shimmer-text'),
  createLiveCard('Sidebar', '/components/sidebar'),
  createLiveCard('Signature pad', '/components/signature-pad'),
  {
    kind: 'live',
    name: 'Skeleton',
    line: en.skeletonCatalogueLine,
    href: '/components/skeleton',
  },
  createLiveCard('Slider', '/components/slider'),
  createLiveCard('Social button', '/components/social-button'),
  createLiveCard('Data table', '/components/data-table'),
  createLiveCard('Speed dial', '/components/speed-dial'),
  createLiveCard('Stepper', '/components/stepper'),
  createLiveCard('Spinner', '/components/spinner'),
  createLiveCard('Swipe actions', '/components/swipe-action'),
  {
    kind: 'live',
    name: 'Switch',
    line: en.switchCatalogueLine,
    href: '/components/switch',
  },
  createLiveCard('Tab bar', '/components/tab-bar'),
  createLiveCard('Table', '/components/table'),
  createLiveCard('Tabs', '/components/tabs'),
  createLiveCard('Tag', '/components/tag'),
  createLiveCard('Tags input', '/components/tags-input'),
  {
    kind: 'live',
    name: 'Text field',
    line: en.textFieldCatalogueLine,
    href: '/components/text-field',
  },
  createLiveCard('Textarea', '/components/textarea'),
  createLiveCard('Theme toggle', '/components/theme-toggle'),
  createLiveCard('Timeline', '/components/timeline'),
  createLiveCard('Toast', '/components/toast'),
  createLiveCard('Toggle', '/components/toggle'),
  createLiveCard('Toggle group', '/components/toggle-group'),
  createLiveCard('Tooltip', '/components/tooltip'),
  createLiveCard('Trace', '/components/trace'),
  createLiveCard('Video player', '/components/video-player'),
  createLiveCard('Wheel picker', '/components/wheel-picker'),
  createLiveCard('Card header', '/components/card-header'),
  createLiveCard('Image picker', '/components/image-picker'),
  createLiveCard('Activity gauge', '/components/activity-gauge'),
  createLiveCard('Filter bar', '/components/filter-bar'),
  createLiveCard('Activity feed', '/components/activity-feed'),
  createLiveCard('Header navigation', '/components/header-navigation'),
  createLiveCard('Radar chart', '/components/radar-chart'),
  createLiveCard('Section footer', '/components/section-footer'),
  createLiveCard('Metric', '/components/metric'),
  createLiveCard('Inline call to action', '/components/inline-cta'),
  createLiveCard('Page header', '/components/page-header'),
  createLiveCard('Progress steps', '/components/progress-steps'),
  createLiveCard('Pie chart', '/components/pie-chart'),
  createLiveCard('Section header', '/components/section-header'),
  createLiveCard('Tree view', '/components/tree-view'),
  createLiveCard('Typewriter', '/components/typewriter'),
  createLiveCard('Gradient picker', '/components/gradient-picker'),
  createLiveCard('Date picker', '/components/date-picker'),
  createLiveCard('Color picker', '/components/color-picker'),
  createLiveCard('Illustrations', '/components/illustrations'),
  createLiveCard('App store buttons', '/components/mobile-app-store-buttons'),
  createLiveCard('Text editors', '/components/text-editors'),
  createLiveCard('Utility buttons', '/components/utility-buttons'),
  createLiveCard('Sign in', '/components/sign-in-screen'),
  createLiveCard('Sign up', '/components/sign-up-screen'),
  createLiveCard('Forgot password', '/components/forgot-password-screen'),
  createLiveCard('Email code', '/components/email-code-screen'),
  createLiveCard('New password', '/components/new-password-screen'),
  createLiveCard('Check your email', '/components/check-email-screen'),
  createLiveCard('Unlock', '/components/unlock-screen'),
  createLiveCard('Delete account', '/components/delete-account-screen'),
  createLiveCard('Welcome', '/components/welcome-screen'),
  createLiveCard('First questions', '/components/questions-screen'),
  createLiveCard('Ask permission', '/components/ask-permission-screen'),
  createLiveCard('Paywall', '/components/paywall-screen'),
  createLiveCard("What's new", '/components/whats-new-screen'),
  createLiveCard('Settings', '/components/settings-screen'),
  createLiveCard('Profile', '/components/profile-screen'),
  createLiveCard('Edit profile', '/components/edit-profile-screen'),
  createLiveCard('Invite friends', '/components/invite-screen'),
  createLiveCard('Feedback', '/components/feedback-screen'),
  createLiveCard('Article', '/components/article-screen'),
  createLiveCard('Help', '/components/help-screen'),
  createLiveCard('Terms and privacy', '/components/legal-screen'),
  createLiveCard('Identity check', '/components/identity-check-screen'),
  createLiveCard('Dashboard', '/components/dashboard-screen'),
  createLiveCard('Search', '/components/search-screen'),
  createLiveCard('Inbox', '/components/inbox-screen'),
  createLiveCard('Conversation', '/components/conversation-screen'),
  createLiveCard('Incoming call', '/components/incoming-call-screen'),
  createLiveCard('Call', '/components/call-screen'),
  createLiveCard('Cart', '/components/cart-screen'),
  createLiveCard('Checkout', '/components/checkout-screen'),
  createLiveCard('Order tracking', '/components/order-tracking-screen'),
  createLiveCard('When it worked', '/components/success-screen'),
  createLiveCard('When things go wrong', '/components/problem-screen'),
]
export const catalogueEntries = componentGroups.flatMap(
  function listComponents(group) {
    return group.components
  },
)

const componentCount = String(catalogueEntries.length)

// Fills the {count} in a sentence of the copy.
export function writeWithComponentCount(sentence: string): string {
  return sentence.replace('{count}', componentCount)
}
