<a href="https://yosefhayim.github.io/base-native">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://github.com/YosefHayim/base-native/raw/main/.github/readme/hero-dark.webp">
    <img alt="Five base-native controls at work: a dial, a ticket that tears, a day ring, a savings jar and a seat map" src="https://github.com/YosefHayim/base-native/raw/main/.github/readme/hero-light.webp">
  </picture>
</a>

# base-native

**React Native controls people remember. One command, and the file is yours.**

[Try them all](https://yosefhayim.github.io/base-native/components) · [Make a theme](https://yosefhayim.github.io/base-native/theme) · [Get started](https://yosefhayim.github.io/base-native/getting-started)

[![npm version](https://img.shields.io/npm/v/base-native.svg)](https://www.npmjs.com/package/base-native) [![license](https://img.shields.io/npm/l/base-native.svg)](https://github.com/YosefHayim/base-native/blob/main/LICENSE)

```bash
npm install base-native
npx base-native add day-ring
```

`components/ui/day-ring.tsx` is now in your project. Read it, change it, keep it.

## Why I built it

I could not find a React Native kit that needs only React and React Native. The ones I found brought a Material theme, Tailwind classes or a style compiler with them.

So this one is plain: `StyleSheet`, `Animated`, and source you can read.

## Why use it

- **You own the code.** No wrapper to fight and no release to wait for. An update never overwrites a file you changed.
- **It has what others don't.** Next to the button and the calendar there is a [tape measure](https://yosefhayim.github.io/base-native/components/tape-measure) you pull, a [ticket](https://yosefhayim.github.io/base-native/components/tear-ticket) that tears, a [receipt](https://yosefhayim.github.io/base-native/components/receipt-printer) that prints and a [body](https://yosefhayim.github.io/base-native/components/body-map) you press where it hurts.
- **Nothing to set up.** No Babel plugin, no config, no class names.
- **One theme for everything.** Brand color, corners, spacing, light and dark, even while the app is open.
- **iPhone, Android and web.** Touch, mouse and keyboard. Movement calms down when somebody asks their phone for less of it.

## Make it your brand

<img alt="The same bedtime screen in three brands: clay and round, green and square, violet and dark" src="https://github.com/YosefHayim/base-native/raw/main/.github/readme/brands.webp">

```tsx
import { createTheme } from './components/ui/theme'
import { ThemeProvider } from './components/ui/theme-provider'

const theme = createTheme({ brand: '#b4532a', corners: 'round' })

export function App() {
  return (
    <ThemeProvider theme={theme} colorMode="system">
      <Home />
    </ThemeProvider>
  )
}
```

Both files came with your first control. Try your own color on the [theme page](https://yosefhayim.github.io/base-native/theme).

## What's inside

More than 200 controls, 23 of them whole app screens. Each has a page with a working example, a playground and its code.

And 40 [moving illustrations](https://yosefhayim.github.io/base-native/components/illustrations) for screens that are empty, broken or finished. 28 of them are files of their own, so your app only carries the ones it shows.

<details>
<summary><b>See every name</b></summary>

<br>

**Actions** [button](https://yosefhayim.github.io/base-native/components/button) · [button-group](https://yosefhayim.github.io/base-native/components/button-group) · [floating-button](https://yosefhayim.github.io/base-native/components/floating-button) · [speed-dial](https://yosefhayim.github.io/base-native/components/speed-dial) · [confirm-slider](https://yosefhayim.github.io/base-native/components/confirm-slider) · [toggle](https://yosefhayim.github.io/base-native/components/toggle) · [toggle-group](https://yosefhayim.github.io/base-native/components/toggle-group) · [theme-toggle](https://yosefhayim.github.io/base-native/components/theme-toggle) · [copy-button](https://yosefhayim.github.io/base-native/components/copy-button) · [utility-buttons](https://yosefhayim.github.io/base-native/components/utility-buttons) · [social-button](https://yosefhayim.github.io/base-native/components/social-button) · [mobile-app-store-buttons](https://yosefhayim.github.io/base-native/components/mobile-app-store-buttons) · [play-button](https://yosefhayim.github.io/base-native/components/play-button) · [undo-button](https://yosefhayim.github.io/base-native/components/undo-button) · [thumb-menu](https://yosefhayim.github.io/base-native/components/thumb-menu) · [selection-bar](https://yosefhayim.github.io/base-native/components/selection-bar)

**Forms** [text-field](https://yosefhayim.github.io/base-native/components/text-field) · [textarea](https://yosefhayim.github.io/base-native/components/textarea) · [search-bar](https://yosefhayim.github.io/base-native/components/search-bar) · [switch](https://yosefhayim.github.io/base-native/components/switch) · [checkbox](https://yosefhayim.github.io/base-native/components/checkbox) · [radio-group](https://yosefhayim.github.io/base-native/components/radio-group) · [select](https://yosefhayim.github.io/base-native/components/select) · [native-select](https://yosefhayim.github.io/base-native/components/native-select) · [combobox](https://yosefhayim.github.io/base-native/components/combobox) · [tags-input](https://yosefhayim.github.io/base-native/components/tags-input) · [slider](https://yosefhayim.github.io/base-native/components/slider) · [calendar](https://yosefhayim.github.io/base-native/components/calendar) · [date-picker](https://yosefhayim.github.io/base-native/components/date-picker) · [wheel-picker](https://yosefhayim.github.io/base-native/components/wheel-picker) · [input-group](https://yosefhayim.github.io/base-native/components/input-group) · [input-otp](https://yosefhayim.github.io/base-native/components/input-otp) · [number-keypad](https://yosefhayim.github.io/base-native/components/number-keypad) · [masked-field](https://yosefhayim.github.io/base-native/components/masked-field) · [field](https://yosefhayim.github.io/base-native/components/field) · [label](https://yosefhayim.github.io/base-native/components/label) · [form](https://yosefhayim.github.io/base-native/components/form) · [file-upload](https://yosefhayim.github.io/base-native/components/file-upload) · [image-picker](https://yosefhayim.github.io/base-native/components/image-picker) · [signature-pad](https://yosefhayim.github.io/base-native/components/signature-pad) · [color-picker](https://yosefhayim.github.io/base-native/components/color-picker) · [gradient-picker](https://yosefhayim.github.io/base-native/components/gradient-picker) · [rating-stars](https://yosefhayim.github.io/base-native/components/rating) · [rating-badge](https://yosefhayim.github.io/base-native/components/rating) · [questionnaire](https://yosefhayim.github.io/base-native/components/questionnaire) · [text-editors](https://yosefhayim.github.io/base-native/components/text-editors) · [dial](https://yosefhayim.github.io/base-native/components/dial) · [mood-slider](https://yosefhayim.github.io/base-native/components/mood-slider) · [bill-splitter](https://yosefhayim.github.io/base-native/components/bill-splitter) · [time-zone-ribbon](https://yosefhayim.github.io/base-native/components/time-zone-ribbon) · [price-tug](https://yosefhayim.github.io/base-native/components/price-tug) · [tape-measure](https://yosefhayim.github.io/base-native/components/tape-measure) · [day-ring](https://yosefhayim.github.io/base-native/components/day-ring) · [seat-map](https://yosefhayim.github.io/base-native/components/seat-map) · [pill-pack](https://yosefhayim.github.io/base-native/components/pill-pack) · [body-map](https://yosefhayim.github.io/base-native/components/body-map) · [radio-tuner](https://yosefhayim.github.io/base-native/components/radio-tuner) · [floor-plan](https://yosefhayim.github.io/base-native/components/floor-plan) · [choice-card](https://yosefhayim.github.io/base-native/components/choice-card) · [password-field](https://yosefhayim.github.io/base-native/components/password-field) · [cascade-picker](https://yosefhayim.github.io/base-native/components/cascade-picker) · [emoji-picker](https://yosefhayim.github.io/base-native/components/emoji-picker) · [week-strip](https://yosefhayim.github.io/base-native/components/week-strip) · [keyboard-form](https://yosefhayim.github.io/base-native/components/keyboard-form) · [number-field](https://yosefhayim.github.io/base-native/components/number-field) · [money-field](https://yosefhayim.github.io/base-native/components/money-field) · [phone-field](https://yosefhayim.github.io/base-native/components/phone-field) · [multi-select](https://yosefhayim.github.io/base-native/components/multi-select) · [time-picker](https://yosefhayim.github.io/base-native/components/time-picker) · [editable-text](https://yosefhayim.github.io/base-native/components/editable-text) · [address-search](https://yosefhayim.github.io/base-native/components/address-search) · [coupon-field](https://yosefhayim.github.io/base-native/components/coupon-field) · [saved-cards](https://yosefhayim.github.io/base-native/components/saved-cards)

**Navigation** [tabs](https://yosefhayim.github.io/base-native/components/tabs) · [tab-bar](https://yosefhayim.github.io/base-native/components/tab-bar) · [nav-bar](https://yosefhayim.github.io/base-native/components/nav-bar) · [app-bar](https://yosefhayim.github.io/base-native/components/app-bar) · [sidebar](https://yosefhayim.github.io/base-native/components/sidebar) · [header-navigation](https://yosefhayim.github.io/base-native/components/header-navigation) · [navigation-menu](https://yosefhayim.github.io/base-native/components/navigation-menu) · [menubar](https://yosefhayim.github.io/base-native/components/menubar) · [command](https://yosefhayim.github.io/base-native/components/command) · [breadcrumb](https://yosefhayim.github.io/base-native/components/breadcrumb) · [pagination](https://yosefhayim.github.io/base-native/components/pagination) · [list-footer](https://yosefhayim.github.io/base-native/components/list-footer) · [stepper](https://yosefhayim.github.io/base-native/components/stepper) · [progress-steps](https://yosefhayim.github.io/base-native/components/progress-steps) · [index-bar](https://yosefhayim.github.io/base-native/components/index-bar)

**Overlays** [dialog](https://yosefhayim.github.io/base-native/components/dialog) · [alert-dialog](https://yosefhayim.github.io/base-native/components/alert-dialog) · [sheet](https://yosefhayim.github.io/base-native/components/sheet) · [bottom-sheet](https://yosefhayim.github.io/base-native/components/bottom-sheet) · [action-sheet](https://yosefhayim.github.io/base-native/components/action-sheet) · [drawer](https://yosefhayim.github.io/base-native/components/drawer) · [popover](https://yosefhayim.github.io/base-native/components/popover) · [tooltip](https://yosefhayim.github.io/base-native/components/tooltip) · [hover-card](https://yosefhayim.github.io/base-native/components/hover-card) · [dropdown-menu](https://yosefhayim.github.io/base-native/components/dropdown-menu) · [context-menu](https://yosefhayim.github.io/base-native/components/context-menu) · [hint](https://yosefhayim.github.io/base-native/components/hint) · [feature-tour](https://yosefhayim.github.io/base-native/components/feature-tour) · [image-viewer](https://yosefhayim.github.io/base-native/components/image-viewer) · [expanding-card](https://yosefhayim.github.io/base-native/components/expanding-card) · [share-sheet](https://yosefhayim.github.io/base-native/components/share-sheet)

**Feedback** [toast](https://yosefhayim.github.io/base-native/components/toast) · [sonner](https://yosefhayim.github.io/base-native/components/sonner) · [alert](https://yosefhayim.github.io/base-native/components/alert) · [notice-bar](https://yosefhayim.github.io/base-native/components/notice-bar) · [progress](https://yosefhayim.github.io/base-native/components/progress) · [spinner](https://yosefhayim.github.io/base-native/components/spinner) · [skeleton](https://yosefhayim.github.io/base-native/components/skeleton) · [empty](https://yosefhayim.github.io/base-native/components/empty) · [pull-to-refresh](https://yosefhayim.github.io/base-native/components/pull-to-refresh) · [confetti](https://yosefhayim.github.io/base-native/components/confetti) · [live-pill](https://yosefhayim.github.io/base-native/components/live-pill) · [offline-outbox](https://yosefhayim.github.io/base-native/components/offline-outbox) · [permission-preview](https://yosefhayim.github.io/base-native/components/permission-preview) · [loading-cover](https://yosefhayim.github.io/base-native/components/loading-cover)

**Play** [card-wallet](https://yosefhayim.github.io/base-native/components/card-wallet) · [tear-ticket](https://yosefhayim.github.io/base-native/components/tear-ticket) · [scratch-card](https://yosefhayim.github.io/base-native/components/scratch-card) · [envelope](https://yosefhayim.github.io/base-native/components/envelope) · [habit-garden](https://yosefhayim.github.io/base-native/components/habit-garden) · [sort-deck](https://yosefhayim.github.io/base-native/components/sort-deck) · [receipt-printer](https://yosefhayim.github.io/base-native/components/receipt-printer) · [photo-pile](https://yosefhayim.github.io/base-native/components/photo-pile) · [breath-pacer](https://yosefhayim.github.io/base-native/components/breath-pacer) · [candle-timer](https://yosefhayim.github.io/base-native/components/candle-timer) · [developing-photo](https://yosefhayim.github.io/base-native/components/developing-photo) · [sticker-peel](https://yosefhayim.github.io/base-native/components/sticker-peel)

**Motion** [entrance](https://yosefhayim.github.io/base-native/components/entrance) · [number-ticker](https://yosefhayim.github.io/base-native/components/number-ticker) · [typewriter](https://yosefhayim.github.io/base-native/components/typewriter) · [shimmer-text](https://yosefhayim.github.io/base-native/components/shimmer-text) · [marquee](https://yosefhayim.github.io/base-native/components/marquee) · [flip-card](https://yosefhayim.github.io/base-native/components/flip-card) · [departure-board](https://yosefhayim.github.io/base-native/components/departure-board)

**Data** [table](https://yosefhayim.github.io/base-native/components/table) · [sortable-table](https://yosefhayim.github.io/base-native/components/sortable-table) · [chart](https://yosefhayim.github.io/base-native/components/chart) · [pie-chart](https://yosefhayim.github.io/base-native/components/pie-chart) · [radar-chart](https://yosefhayim.github.io/base-native/components/radar-chart) · [activity-gauge](https://yosefhayim.github.io/base-native/components/activity-gauge) · [metric](https://yosefhayim.github.io/base-native/components/metric) · [countdown](https://yosefhayim.github.io/base-native/components/countdown) · [activity-feed](https://yosefhayim.github.io/base-native/components/activity-feed) · [timeline](https://yosefhayim.github.io/base-native/components/timeline) · [tree-view](https://yosefhayim.github.io/base-native/components/tree-view) · [filter-bar](https://yosefhayim.github.io/base-native/components/filter-bar) · [avatar](https://yosefhayim.github.io/base-native/components/avatar) · [badge](https://yosefhayim.github.io/base-native/components/badge) · [badge-group](https://yosefhayim.github.io/base-native/components/badge-group) · [tag](https://yosefhayim.github.io/base-native/components/tag) · [dot](https://yosefhayim.github.io/base-native/components/dot) · [marker](https://yosefhayim.github.io/base-native/components/marker) · [credit-card](https://yosefhayim.github.io/base-native/components/credit-card) · [qr-code](https://yosefhayim.github.io/base-native/components/qr-code) · [code-block](https://yosefhayim.github.io/base-native/components/code-block) · [kbd](https://yosefhayim.github.io/base-native/components/kbd) · [peek](https://yosefhayim.github.io/base-native/components/peek) · [savings-jar](https://yosefhayim.github.io/base-native/components/savings-jar) · [sun-path](https://yosefhayim.github.io/base-native/components/sun-path) · [journey-line](https://yosefhayim.github.io/base-native/components/journey-line) · [reorder-list](https://yosefhayim.github.io/base-native/components/reorder-list) · [streak-map](https://yosefhayim.github.io/base-native/components/streak-map) · [day-agenda](https://yosefhayim.github.io/base-native/components/day-agenda) · [section-list](https://yosefhayim.github.io/base-native/components/section-list) · [detail-list](https://yosefhayim.github.io/base-native/components/detail-list) · [highlight-text](https://yosefhayim.github.io/base-native/components/highlight-text) · [event-calendar](https://yosefhayim.github.io/base-native/components/event-calendar) · [project-timeline](https://yosefhayim.github.io/base-native/components/project-timeline) · [order-summary](https://yosefhayim.github.io/base-native/components/order-summary) · [heat-map](https://yosefhayim.github.io/base-native/components/heat-map) · [candlestick-chart](https://yosefhayim.github.io/base-native/components/candlestick-chart) · [grouped-bars](https://yosefhayim.github.io/base-native/components/grouped-bars) · [file-browser](https://yosefhayim.github.io/base-native/components/file-browser)

**Layout** [card](https://yosefhayim.github.io/base-native/components/card) · [card-header](https://yosefhayim.github.io/base-native/components/card-header) · [item](https://yosefhayim.github.io/base-native/components/item) · [swipe-action](https://yosefhayim.github.io/base-native/components/swipe-action) · [accordion](https://yosefhayim.github.io/base-native/components/accordion) · [collapsible](https://yosefhayim.github.io/base-native/components/collapsible) · [show-more](https://yosefhayim.github.io/base-native/components/show-more) · [carousel](https://yosefhayim.github.io/base-native/components/carousel) · [page-header](https://yosefhayim.github.io/base-native/components/page-header) · [section-header](https://yosefhayim.github.io/base-native/components/section-header) · [section-footer](https://yosefhayim.github.io/base-native/components/section-footer) · [inline-cta](https://yosefhayim.github.io/base-native/components/inline-cta) · [separator](https://yosefhayim.github.io/base-native/components/separator) · [scroll-area](https://yosefhayim.github.io/base-native/components/scroll-area) · [resizable](https://yosefhayim.github.io/base-native/components/resizable) · [aspect-ratio](https://yosefhayim.github.io/base-native/components/aspect-ratio) · [background-pattern](https://yosefhayim.github.io/base-native/components/background-pattern) · [direction](https://yosefhayim.github.io/base-native/components/direction) · [masonry](https://yosefhayim.github.io/base-native/components/masonry)

**Chat** [chat-input](https://yosefhayim.github.io/base-native/components/chat-input) · [message](https://yosefhayim.github.io/base-native/components/message) · [bubble](https://yosefhayim.github.io/base-native/components/bubble) · [message-scroller](https://yosefhayim.github.io/base-native/components/message-scroller) · [attachment](https://yosefhayim.github.io/base-native/components/attachment) · [trace](https://yosefhayim.github.io/base-native/components/trace) · [approval-card](https://yosefhayim.github.io/base-native/components/approval-card) · [thinking-trail](https://yosefhayim.github.io/base-native/components/thinking-trail) · [voice-orb](https://yosefhayim.github.io/base-native/components/voice-orb) · [one-line](https://yosefhayim.github.io/base-native/components/one-line) · [sand-plate](https://yosefhayim.github.io/base-native/components/sand-plate) · [compass-field](https://yosefhayim.github.io/base-native/components/compass-field) · [flock](https://yosefhayim.github.io/base-native/components/flock) · [mercury](https://yosefhayim.github.io/base-native/components/mercury) · [eclipse](https://yosefhayim.github.io/base-native/components/eclipse) · [folded-paper](https://yosefhayim.github.io/base-native/components/folded-paper) · [listener](https://yosefhayim.github.io/base-native/components/listener) · [source-peek](https://yosefhayim.github.io/base-native/components/source-peek) · [confidence-text](https://yosefhayim.github.io/base-native/components/confidence-text) · [voice-note](https://yosefhayim.github.io/base-native/components/voice-note) · [memory-shelf](https://yosefhayim.github.io/base-native/components/memory-shelf) · [comment-thread](https://yosefhayim.github.io/base-native/components/comment-thread)

**Icons and media** [icon](https://yosefhayim.github.io/base-native/components/icon) · [featured-icon](https://yosefhayim.github.io/base-native/components/featured-icon) · [brand-icon](https://yosefhayim.github.io/base-native/components/brand-icon) · [file-icon](https://yosefhayim.github.io/base-native/components/file-icon) · [flag](https://yosefhayim.github.io/base-native/components/flag) · [illustrations](https://yosefhayim.github.io/base-native/components/illustrations) · [image-comparison](https://yosefhayim.github.io/base-native/components/image-comparison) · [video-player](https://yosefhayim.github.io/base-native/components/video-player) · [image-cropper](https://yosefhayim.github.io/base-native/components/image-cropper) · [story-viewer](https://yosefhayim.github.io/base-native/components/story-viewer) · [document-viewer](https://yosefhayim.github.io/base-native/components/document-viewer)

**Screens** [sign-in-screen](https://yosefhayim.github.io/base-native/components/sign-in-screen) · [sign-up-screen](https://yosefhayim.github.io/base-native/components/sign-up-screen) · [forgot-password-screen](https://yosefhayim.github.io/base-native/components/forgot-password-screen) · [email-code-screen](https://yosefhayim.github.io/base-native/components/email-code-screen) · [new-password-screen](https://yosefhayim.github.io/base-native/components/new-password-screen) · [check-email-screen](https://yosefhayim.github.io/base-native/components/check-email-screen) · [unlock-screen](https://yosefhayim.github.io/base-native/components/unlock-screen) · [delete-account-screen](https://yosefhayim.github.io/base-native/components/delete-account-screen) · [welcome-screen](https://yosefhayim.github.io/base-native/components/welcome-screen) · [questions-screen](https://yosefhayim.github.io/base-native/components/questions-screen) · [ask-permission-screen](https://yosefhayim.github.io/base-native/components/ask-permission-screen) · [paywall-screen](https://yosefhayim.github.io/base-native/components/paywall-screen) · [whats-new-screen](https://yosefhayim.github.io/base-native/components/whats-new-screen) · [settings-screen](https://yosefhayim.github.io/base-native/components/settings-screen) · [profile-screen](https://yosefhayim.github.io/base-native/components/profile-screen) · [edit-profile-screen](https://yosefhayim.github.io/base-native/components/edit-profile-screen) · [invite-screen](https://yosefhayim.github.io/base-native/components/invite-screen) · [feedback-screen](https://yosefhayim.github.io/base-native/components/feedback-screen) · [article-screen](https://yosefhayim.github.io/base-native/components/article-screen) · [help-screen](https://yosefhayim.github.io/base-native/components/help-screen) · [legal-screen](https://yosefhayim.github.io/base-native/components/legal-screen) · [success-screen](https://yosefhayim.github.io/base-native/components/success-screen) · [problem-screen](https://yosefhayim.github.io/base-native/components/problem-screen)

</details>

## Good to know

- Works in apps made with Expo 58 or Expo 59 (React 19.3 and React Native 0.88 or 0.89). About two thirds of the controls draw with [react-native-svg](https://github.com/software-mansion/react-native-svg), so your app needs it for those: `npx expo install react-native-svg`.
- `npx base-native add <name>` also copies the files a control needs. It keeps files you changed and lists them. `--replace` takes the new version instead.
- Prefer to keep a control in the package? Import it: `import { Button } from 'base-native/button'`. Then the theme comes from `base-native/theme` and `base-native/theme-provider` too.
- `brand` is written as `#rrggbb`. `corners` is `square`, `soft` or `round`. `density` is `compact`, `regular` or `roomy`. An Expo app turns dark only with `"userInterfaceStyle": "automatic"` in its `app.json`.
- Controls share their names: `value` and `onValueChange`, `open` and `onOpenChange`, `variant`, `size`, `label`, `style`. A text field has `onChangeText`, a switch has `checked` and `onCheckedChange`.
- Pages built ahead of time, with Expo static export or Next.js: call `prepareTheme(theme)` once, right after `createTheme`.

<details>
<summary><b>Work on base-native itself</b></summary>

<br>

You need [Node.js](https://nodejs.org/) 24 and [pnpm](https://pnpm.io/) 10. The controls are in `packages/ui`, the gallery is in `apps/preview`.

```bash
git clone https://github.com/YosefHayim/base-native.git
cd base-native
pnpm install
pnpm --filter preview dev:web   # the gallery, http://127.0.0.1:8090
pnpm storybook                  # http://127.0.0.1:6006
```

Before a pull request: `pnpm lint`, `pnpm lint:eslint`, `pnpm typecheck` and `pnpm test`.

The version is only in `packages/ui/package.json`. A `v*` tag on the default branch with the same version publishes it.

</details>

## Credits

The names of the parts follow [shadcn/ui](https://ui.shadcn.com). Many of the everyday components, and their look, were inspired by [Untitled UI](https://www.untitledui.com/), and credit for those designs goes to their team. base-native is independent and not affiliated with either.

How `phone-field` groups the digits of a number comes from Google's [libphonenumber](https://github.com/google/libphonenumber), under the [Apache License 2.0](https://github.com/YosefHayim/base-native/blob/main/packages/ui/LICENSE-libphonenumber.txt).

[MIT](https://github.com/YosefHayim/base-native/blob/main/LICENSE), made by [Yosef Hayim](https://yosefhayim.dev).
