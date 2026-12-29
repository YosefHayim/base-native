<a href="https://touchmade.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://github.com/touchmade/touchmade/raw/main/.github/readme/hero-dark.webp">
    <img alt="Five Touchmade controls at work: a dial, a ticket that tears, a day ring, a savings jar and a seat map" src="https://github.com/touchmade/touchmade/raw/main/.github/readme/hero-light.webp">
  </picture>
</a>

# Touchmade

**React Native controls people remember. One command, and the file is yours.**

[Try them all](https://touchmade.dev/components) · [Make a design](https://touchmade.dev/design) · [Get started](https://touchmade.dev/getting-started)

[![npm version](https://img.shields.io/npm/v/touchmade.svg)](https://www.npmjs.com/package/touchmade) [![license](https://img.shields.io/npm/l/touchmade.svg)](https://github.com/touchmade/touchmade/blob/main/LICENSE)

```bash
npm install touchmade
npx touchmade add day-ring
```

`components/ui/day-ring.tsx` is now in your project. Read it, change it, keep it.

## Why I built it

I could not find a React Native kit that needs only React and React Native. The ones I found brought a Material theme, Tailwind classes or a style compiler with them.

So this one is plain: `StyleSheet`, `Animated`, and source you can read.

## Why use it

- **You own the code.** No wrapper to fight and no release to wait for. An update never overwrites a file you changed.
- **It has what others don't.** Next to the button and the calendar there is a [tape measure](https://touchmade.dev/components/tape-measure) you pull, a [ticket](https://touchmade.dev/components/tear-ticket) that tears, a [receipt](https://touchmade.dev/components/receipt-printer) that prints and a [body](https://touchmade.dev/components/body-map) you press where it hurts.
- **Nothing to set up.** No Babel plugin, no config, no class names.
- **One design for everything.** Brand color, corners, spacing, light and dark, even while the app is open.
- **iPhone, Android and web.** Touch, mouse and keyboard. Movement calms down when somebody asks their phone for less of it.

## Make it your brand

<img alt="The same bedtime screen in three brands: clay and round, green and square, violet and dark" src="https://github.com/touchmade/touchmade/raw/main/.github/readme/brands.webp">

```tsx
import { createDesign } from './components/ui/design'
import { DesignProvider } from './components/ui/design-provider'

const design = createDesign({ brand: '#b4532a', corners: 'round' })

export function App() {
  return (
    <DesignProvider design={design} colorMode="system">
      <Home />
    </DesignProvider>
  )
}
```

Both files came with your first control. Try your own color on the [design page](https://touchmade.dev/design).

## What's inside

More than 300 controls, 36 of them whole app screens. Each has a page with a working example, a playground and its code.

And 40 [moving illustrations](https://touchmade.dev/components/illustrations) for screens that are empty, broken or finished. 28 of them are files of their own, so your app only carries the ones it shows.

<details>
<summary><b>See every name</b></summary>

<br>

**Actions** [button](https://touchmade.dev/components/button) · [button-group](https://touchmade.dev/components/button-group) · [floating-button](https://touchmade.dev/components/floating-button) · [speed-dial](https://touchmade.dev/components/speed-dial) · [confirm-slider](https://touchmade.dev/components/confirm-slider) · [toggle](https://touchmade.dev/components/toggle) · [toggle-group](https://touchmade.dev/components/toggle-group) · [theme-toggle](https://touchmade.dev/components/theme-toggle) · [copy-button](https://touchmade.dev/components/copy-button) · [utility-buttons](https://touchmade.dev/components/utility-buttons) · [social-button](https://touchmade.dev/components/social-button) · [mobile-app-store-buttons](https://touchmade.dev/components/mobile-app-store-buttons) · [play-button](https://touchmade.dev/components/play-button) · [undo-button](https://touchmade.dev/components/undo-button) · [thumb-menu](https://touchmade.dev/components/thumb-menu) · [selection-bar](https://touchmade.dev/components/selection-bar) · [split-button](https://touchmade.dev/components/split-button) · [morph-button](https://touchmade.dev/components/morph-button) · [floating-toolbar](https://touchmade.dev/components/floating-toolbar) · [floating-bubble](https://touchmade.dev/components/floating-bubble)

**Forms** [text-field](https://touchmade.dev/components/text-field) · [textarea](https://touchmade.dev/components/textarea) · [search-bar](https://touchmade.dev/components/search-bar) · [switch](https://touchmade.dev/components/switch) · [checkbox](https://touchmade.dev/components/checkbox) · [radio-group](https://touchmade.dev/components/radio-group) · [select](https://touchmade.dev/components/select) · [native-select](https://touchmade.dev/components/native-select) · [combobox](https://touchmade.dev/components/combobox) · [tags-input](https://touchmade.dev/components/tags-input) · [slider](https://touchmade.dev/components/slider) · [calendar](https://touchmade.dev/components/calendar) · [date-picker](https://touchmade.dev/components/date-picker) · [wheel-picker](https://touchmade.dev/components/wheel-picker) · [input-group](https://touchmade.dev/components/input-group) · [input-otp](https://touchmade.dev/components/input-otp) · [number-keypad](https://touchmade.dev/components/number-keypad) · [masked-field](https://touchmade.dev/components/masked-field) · [field](https://touchmade.dev/components/field) · [label](https://touchmade.dev/components/label) · [form](https://touchmade.dev/components/form) · [file-upload](https://touchmade.dev/components/file-upload) · [image-picker](https://touchmade.dev/components/image-picker) · [signature-pad](https://touchmade.dev/components/signature-pad) · [color-picker](https://touchmade.dev/components/color-picker) · [gradient-picker](https://touchmade.dev/components/gradient-picker) · [rating-stars](https://touchmade.dev/components/rating) · [rating-badge](https://touchmade.dev/components/rating) · [questionnaire](https://touchmade.dev/components/questionnaire) · [text-editors](https://touchmade.dev/components/text-editors) · [dial](https://touchmade.dev/components/dial) · [mood-slider](https://touchmade.dev/components/mood-slider) · [bill-splitter](https://touchmade.dev/components/bill-splitter) · [time-zone-ribbon](https://touchmade.dev/components/time-zone-ribbon) · [price-tug](https://touchmade.dev/components/price-tug) · [tape-measure](https://touchmade.dev/components/tape-measure) · [day-ring](https://touchmade.dev/components/day-ring) · [seat-map](https://touchmade.dev/components/seat-map) · [pill-pack](https://touchmade.dev/components/pill-pack) · [body-map](https://touchmade.dev/components/body-map) · [radio-tuner](https://touchmade.dev/components/radio-tuner) · [floor-plan](https://touchmade.dev/components/floor-plan) · [choice-card](https://touchmade.dev/components/choice-card) · [password-field](https://touchmade.dev/components/password-field) · [cascade-picker](https://touchmade.dev/components/cascade-picker) · [emoji-picker](https://touchmade.dev/components/emoji-picker) · [week-strip](https://touchmade.dev/components/week-strip) · [price-range](https://touchmade.dev/components/price-range) · [keyboard-form](https://touchmade.dev/components/keyboard-form) · [number-field](https://touchmade.dev/components/number-field) · [money-field](https://touchmade.dev/components/money-field) · [phone-field](https://touchmade.dev/components/phone-field) · [multi-select](https://touchmade.dev/components/multi-select) · [time-picker](https://touchmade.dev/components/time-picker) · [editable-text](https://touchmade.dev/components/editable-text) · [address-search](https://touchmade.dev/components/address-search) · [coupon-field](https://touchmade.dev/components/coupon-field) · [saved-cards](https://touchmade.dev/components/saved-cards) · [chip-group](https://touchmade.dev/components/chip-group) · [time-slots](https://touchmade.dev/components/time-slots) · [month-picker](https://touchmade.dev/components/month-picker) · [language-picker](https://touchmade.dev/components/language-picker) · [location-picker](https://touchmade.dev/components/location-picker) · [product-options](https://touchmade.dev/components/product-options)

**Navigation** [tabs](https://touchmade.dev/components/tabs) · [tab-bar](https://touchmade.dev/components/tab-bar) · [nav-bar](https://touchmade.dev/components/nav-bar) · [app-bar](https://touchmade.dev/components/app-bar) · [menu-button](https://touchmade.dev/components/menu-button) · [sidebar](https://touchmade.dev/components/sidebar) · [header-navigation](https://touchmade.dev/components/header-navigation) · [navigation-menu](https://touchmade.dev/components/navigation-menu) · [menubar](https://touchmade.dev/components/menubar) · [command](https://touchmade.dev/components/command) · [breadcrumb](https://touchmade.dev/components/breadcrumb) · [pagination](https://touchmade.dev/components/pagination) · [list-footer](https://touchmade.dev/components/list-footer) · [stepper](https://touchmade.dev/components/stepper) · [progress-steps](https://touchmade.dev/components/progress-steps) · [index-bar](https://touchmade.dev/components/index-bar) · [scroll-progress](https://touchmade.dev/components/scroll-progress)

**Overlays** [dialog](https://touchmade.dev/components/dialog) · [alert-dialog](https://touchmade.dev/components/alert-dialog) · [sheet](https://touchmade.dev/components/sheet) · [action-sheet](https://touchmade.dev/components/action-sheet) · [popover](https://touchmade.dev/components/popover) · [tooltip](https://touchmade.dev/components/tooltip) · [hover-card](https://touchmade.dev/components/hover-card) · [dropdown-menu](https://touchmade.dev/components/dropdown-menu) · [context-menu](https://touchmade.dev/components/context-menu) · [hint](https://touchmade.dev/components/hint) · [feature-tour](https://touchmade.dev/components/feature-tour) · [image-viewer](https://touchmade.dev/components/image-viewer) · [expanding-card](https://touchmade.dev/components/expanding-card) · [share-sheet](https://touchmade.dev/components/share-sheet)

**Feedback** [toast](https://touchmade.dev/components/toast) · [alert](https://touchmade.dev/components/alert) · [notice-bar](https://touchmade.dev/components/notice-bar) · [progress](https://touchmade.dev/components/progress) · [spinner](https://touchmade.dev/components/spinner) · [skeleton](https://touchmade.dev/components/skeleton) · [empty](https://touchmade.dev/components/empty) · [pull-to-refresh](https://touchmade.dev/components/pull-to-refresh) · [confetti](https://touchmade.dev/components/confetti) · [live-pill](https://touchmade.dev/components/live-pill) · [offline-outbox](https://touchmade.dev/components/offline-outbox) · [permission-preview](https://touchmade.dev/components/permission-preview) · [notification-stack](https://touchmade.dev/components/notification-stack) · [wave-progress](https://touchmade.dev/components/wave-progress) · [shape-loader](https://touchmade.dev/components/shape-loader) · [loading-cover](https://touchmade.dev/components/loading-cover)

**Play** [card-wallet](https://touchmade.dev/components/card-wallet) · [tear-ticket](https://touchmade.dev/components/tear-ticket) · [scratch-card](https://touchmade.dev/components/scratch-card) · [envelope](https://touchmade.dev/components/envelope) · [habit-garden](https://touchmade.dev/components/habit-garden) · [sort-deck](https://touchmade.dev/components/sort-deck) · [receipt-printer](https://touchmade.dev/components/receipt-printer) · [photo-pile](https://touchmade.dev/components/photo-pile) · [breath-pacer](https://touchmade.dev/components/breath-pacer) · [candle-timer](https://touchmade.dev/components/candle-timer) · [developing-photo](https://touchmade.dev/components/developing-photo) · [sticker-peel](https://touchmade.dev/components/sticker-peel) · [poll](https://touchmade.dev/components/poll) · [leaderboard](https://touchmade.dev/components/leaderboard) · [lesson-path](https://touchmade.dev/components/lesson-path) · [flashcards](https://touchmade.dev/components/flashcards) · [interval-timer](https://touchmade.dev/components/interval-timer)

**Motion** [entrance](https://touchmade.dev/components/entrance) · [number-ticker](https://touchmade.dev/components/number-ticker) · [typewriter](https://touchmade.dev/components/typewriter) · [shimmer-text](https://touchmade.dev/components/shimmer-text) · [marquee](https://touchmade.dev/components/marquee) · [flip-card](https://touchmade.dev/components/flip-card) · [departure-board](https://touchmade.dev/components/departure-board) · [moving-background](https://touchmade.dev/components/moving-background) · [glow-border](https://touchmade.dev/components/glow-border) · [tilt-card](https://touchmade.dev/components/tilt-card) · [rotating-words](https://touchmade.dev/components/rotating-words)

**Data** [table](https://touchmade.dev/components/table) · [data-table](https://touchmade.dev/components/data-table) · [chart](https://touchmade.dev/components/chart) · [pie-chart](https://touchmade.dev/components/pie-chart) · [radar-chart](https://touchmade.dev/components/radar-chart) · [activity-gauge](https://touchmade.dev/components/activity-gauge) · [metric](https://touchmade.dev/components/metric) · [countdown](https://touchmade.dev/components/countdown) · [activity-feed](https://touchmade.dev/components/activity-feed) · [timeline](https://touchmade.dev/components/timeline) · [tree-view](https://touchmade.dev/components/tree-view) · [filter-bar](https://touchmade.dev/components/filter-bar) · [avatar](https://touchmade.dev/components/avatar) · [badge](https://touchmade.dev/components/badge) · [badge-group](https://touchmade.dev/components/badge-group) · [tag](https://touchmade.dev/components/tag) · [dot](https://touchmade.dev/components/dot) · [marker](https://touchmade.dev/components/marker) · [credit-card](https://touchmade.dev/components/credit-card) · [qr-code](https://touchmade.dev/components/qr-code) · [code-block](https://touchmade.dev/components/code-block) · [kbd](https://touchmade.dev/components/kbd) · [peek](https://touchmade.dev/components/peek) · [savings-jar](https://touchmade.dev/components/savings-jar) · [sun-path](https://touchmade.dev/components/sun-path) · [journey-line](https://touchmade.dev/components/journey-line) · [reorder-list](https://touchmade.dev/components/reorder-list) · [streak-map](https://touchmade.dev/components/streak-map) · [day-agenda](https://touchmade.dev/components/day-agenda) · [kanban-board](https://touchmade.dev/components/kanban-board) · [map-stops](https://touchmade.dev/components/map-stops) · [run-splits](https://touchmade.dev/components/run-splits) · [trend-line](https://touchmade.dev/components/trend-line) · [funnel-chart](https://touchmade.dev/components/funnel-chart) · [plan-comparison](https://touchmade.dev/components/plan-comparison) · [section-list](https://touchmade.dev/components/section-list) · [detail-list](https://touchmade.dev/components/detail-list) · [highlight-text](https://touchmade.dev/components/highlight-text) · [event-calendar](https://touchmade.dev/components/event-calendar) · [project-timeline](https://touchmade.dev/components/project-timeline) · [order-summary](https://touchmade.dev/components/order-summary) · [heat-map](https://touchmade.dev/components/heat-map) · [candlestick-chart](https://touchmade.dev/components/candlestick-chart) · [grouped-bars](https://touchmade.dev/components/grouped-bars) · [file-browser](https://touchmade.dev/components/file-browser) · [stacked-meter](https://touchmade.dev/components/stacked-meter) · [gauge](https://touchmade.dev/components/gauge) · [live-chart](https://touchmade.dev/components/live-chart) · [scatter-chart](https://touchmade.dev/components/scatter-chart) · [treemap](https://touchmade.dev/components/treemap) · [review-summary](https://touchmade.dev/components/review-summary)

**Layout** [card](https://touchmade.dev/components/card) · [card-header](https://touchmade.dev/components/card-header) · [item](https://touchmade.dev/components/item) · [swipe-action](https://touchmade.dev/components/swipe-action) · [accordion](https://touchmade.dev/components/accordion) · [collapsible](https://touchmade.dev/components/collapsible) · [show-more](https://touchmade.dev/components/show-more) · [carousel](https://touchmade.dev/components/carousel) · [page-header](https://touchmade.dev/components/page-header) · [section-header](https://touchmade.dev/components/section-header) · [section-footer](https://touchmade.dev/components/section-footer) · [inline-cta](https://touchmade.dev/components/inline-cta) · [separator](https://touchmade.dev/components/separator) · [scroll-area](https://touchmade.dev/components/scroll-area) · [resizable](https://touchmade.dev/components/resizable) · [aspect-ratio](https://touchmade.dev/components/aspect-ratio) · [background-pattern](https://touchmade.dev/components/background-pattern) · [direction](https://touchmade.dev/components/direction) · [masonry](https://touchmade.dev/components/masonry) · [glass](https://touchmade.dev/components/glass) · [parallax-header](https://touchmade.dev/components/parallax-header) · [sortable-grid](https://touchmade.dev/components/sortable-grid) · [scroll-fade](https://touchmade.dev/components/scroll-fade) · [split-view](https://touchmade.dev/components/split-view)

**Chat** [chat-input](https://touchmade.dev/components/chat-input) · [message](https://touchmade.dev/components/message) · [bubble](https://touchmade.dev/components/bubble) · [message-scroller](https://touchmade.dev/components/message-scroller) · [attachment](https://touchmade.dev/components/attachment) · [trace](https://touchmade.dev/components/trace) · [approval-card](https://touchmade.dev/components/approval-card) · [thinking-trail](https://touchmade.dev/components/thinking-trail) · [voice-orb](https://touchmade.dev/components/voice-orb) · [one-line](https://touchmade.dev/components/one-line) · [sand-plate](https://touchmade.dev/components/sand-plate) · [compass-field](https://touchmade.dev/components/compass-field) · [flock](https://touchmade.dev/components/flock) · [mercury](https://touchmade.dev/components/mercury) · [eclipse](https://touchmade.dev/components/eclipse) · [folded-paper](https://touchmade.dev/components/folded-paper) · [listener](https://touchmade.dev/components/listener) · [source-peek](https://touchmade.dev/components/source-peek) · [confidence-text](https://touchmade.dev/components/confidence-text) · [voice-note](https://touchmade.dev/components/voice-note) · [memory-shelf](https://touchmade.dev/components/memory-shelf) · [comment-thread](https://touchmade.dev/components/comment-thread) · [markdown](https://touchmade.dev/components/markdown) · [streaming-text](https://touchmade.dev/components/streaming-text) · [prompt-suggestions](https://touchmade.dev/components/prompt-suggestions) · [reply-actions](https://touchmade.dev/components/reply-actions) · [typing-dots](https://touchmade.dev/components/typing-dots) · [reaction-picker](https://touchmade.dev/components/reaction-picker) · [swipe-reply](https://touchmade.dev/components/swipe-reply) · [mention-input](https://touchmade.dev/components/mention-input) · [dictation-button](https://touchmade.dev/components/dictation-button) · [link-preview](https://touchmade.dev/components/link-preview) · [model-selector](https://touchmade.dev/components/model-selector)

**Icons and media** [icon](https://touchmade.dev/components/icon) · [featured-icon](https://touchmade.dev/components/featured-icon) · [brand-icon](https://touchmade.dev/components/brand-icon) · [file-icon](https://touchmade.dev/components/file-icon) · [flag](https://touchmade.dev/components/flag) · [illustrations](https://touchmade.dev/components/illustrations) · [image-comparison](https://touchmade.dev/components/image-comparison) · [video-player](https://touchmade.dev/components/video-player) · [image-cropper](https://touchmade.dev/components/image-cropper) · [story-viewer](https://touchmade.dev/components/story-viewer) · [document-viewer](https://touchmade.dev/components/document-viewer) · [mini-player](https://touchmade.dev/components/mini-player) · [audio-player](https://touchmade.dev/components/audio-player) · [lyrics](https://touchmade.dev/components/lyrics) · [video-feed](https://touchmade.dev/components/video-feed) · [double-tap-like](https://touchmade.dev/components/double-tap-like) · [photo-grid](https://touchmade.dev/components/photo-grid) · [code-scanner](https://touchmade.dev/components/code-scanner) · [camera-capture](https://touchmade.dev/components/camera-capture) · [picture](https://touchmade.dev/components/picture) · [video-trimmer](https://touchmade.dev/components/video-trimmer)

**Screens** [sign-in-screen](https://touchmade.dev/components/sign-in-screen) · [sign-up-screen](https://touchmade.dev/components/sign-up-screen) · [forgot-password-screen](https://touchmade.dev/components/forgot-password-screen) · [email-code-screen](https://touchmade.dev/components/email-code-screen) · [new-password-screen](https://touchmade.dev/components/new-password-screen) · [check-email-screen](https://touchmade.dev/components/check-email-screen) · [unlock-screen](https://touchmade.dev/components/unlock-screen) · [two-factor-screen](https://touchmade.dev/components/two-factor-screen) · [identity-check-screen](https://touchmade.dev/components/identity-check-screen) · [delete-account-screen](https://touchmade.dev/components/delete-account-screen) · [welcome-screen](https://touchmade.dev/components/welcome-screen) · [questions-screen](https://touchmade.dev/components/questions-screen) · [ask-permission-screen](https://touchmade.dev/components/ask-permission-screen) · [privacy-choices-screen](https://touchmade.dev/components/privacy-choices-screen) · [paywall-screen](https://touchmade.dev/components/paywall-screen) · [whats-new-screen](https://touchmade.dev/components/whats-new-screen) · [dashboard-screen](https://touchmade.dev/components/dashboard-screen) · [search-screen](https://touchmade.dev/components/search-screen) · [notifications-screen](https://touchmade.dev/components/notifications-screen) · [settings-screen](https://touchmade.dev/components/settings-screen) · [profile-screen](https://touchmade.dev/components/profile-screen) · [edit-profile-screen](https://touchmade.dev/components/edit-profile-screen) · [invite-screen](https://touchmade.dev/components/invite-screen) · [feedback-screen](https://touchmade.dev/components/feedback-screen) · [article-screen](https://touchmade.dev/components/article-screen) · [help-screen](https://touchmade.dev/components/help-screen) · [legal-screen](https://touchmade.dev/components/legal-screen) · [inbox-screen](https://touchmade.dev/components/inbox-screen) · [conversation-screen](https://touchmade.dev/components/conversation-screen) · [incoming-call-screen](https://touchmade.dev/components/incoming-call-screen) · [call-screen](https://touchmade.dev/components/call-screen) · [cart-screen](https://touchmade.dev/components/cart-screen) · [checkout-screen](https://touchmade.dev/components/checkout-screen) · [order-tracking-screen](https://touchmade.dev/components/order-tracking-screen) · [success-screen](https://touchmade.dev/components/success-screen) · [problem-screen](https://touchmade.dev/components/problem-screen)

</details>

## Use it with an AI agent

```bash
npx skills add touchmade/touchmade
```

Run this next to the `package.json` of your app. It teaches Claude Code, Cursor, Codex and other agents to find the right control, add it and build a screen from it. Then say what you need, such as "Build a screen where a customer books a haircut". The agent uses the skill by itself.

What it learns is in [skills/touchmade](https://github.com/touchmade/touchmade/tree/main/skills/touchmade), and prompts that were tried are on [the website](https://touchmade.dev/with-ai).

## Good to know

- Works in apps made with Expo 58 or Expo 59 (React 19.3 and React Native 0.88 or 0.89). About four in five of the controls draw with [react-native-svg](https://github.com/software-mansion/react-native-svg), so your app needs it for those: `npx expo install react-native-svg`.
- `npx touchmade add button card` copies both, with the files they need. It keeps files you changed and lists them. `--replace` takes the new version instead.
- Coming from version 3? [What changed](https://github.com/touchmade/touchmade/blob/main/packages/ui/CHANGELOG.md) says what breaks and what to write instead.
- Prefer to keep a control in the package? Import it: `import { Button } from 'touchmade/button'`. Then the design comes from `touchmade/design` and `touchmade/design-provider` too.
- `brand` is written as `#rrggbb`. `corners` is `square`, `soft` or `round`. `density` is `compact`, `regular` or `roomy`. An Expo app turns dark only with `"userInterfaceStyle": "automatic"` in its `app.json`.
- Controls share their names: `value` and `onValueChange`, `open` and `onOpenChange`, `variant`, `size`, `label`, `style`. A text field has `onChangeText`, a switch has `checked` and `onCheckedChange`.
- Pages built ahead of time, with Expo static export or Next.js: call `prepareDesign(design)` once, right after `createDesign`.

<details>
<summary><b>Work on Touchmade itself</b></summary>

<br>

You need [Node.js](https://nodejs.org/) 24 and [pnpm](https://pnpm.io/) 10. The controls are in `packages/ui`, the gallery is in `apps/preview`.

```bash
git clone https://github.com/touchmade/touchmade.git
cd touchmade
pnpm install
pnpm --filter preview dev:web   # the gallery, http://127.0.0.1:8090
pnpm storybook                  # http://127.0.0.1:6006
```

Before a pull request: `pnpm lint`, `pnpm lint:eslint`, `pnpm typecheck` and `pnpm test`.

The version is only in `packages/ui/package.json`. A `v*` tag on the default branch with the same version publishes it.

</details>

## Credits

The names of the parts follow [shadcn/ui](https://ui.shadcn.com). The digit groups in `phone-field` come from Google's [libphonenumber](https://github.com/google/libphonenumber). The flags come from [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons), [square-flags](https://github.com/kapowaz/square-flags) and [circle-flags](https://github.com/HatScripts/circle-flags).

The license of every project whose code or drawings are in Touchmade is in [packages/ui/licenses](https://github.com/touchmade/touchmade/tree/main/packages/ui/licenses). Company logos are trademarks of their owners.

[MIT](https://github.com/touchmade/touchmade/blob/main/LICENSE), made by [Yosef Hayim](https://yosefhayim.dev).
