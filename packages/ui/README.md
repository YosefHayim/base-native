<p><a href="https://touchmade.dev">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="https://github.com/touchmade/touchmade/raw/main/.github/readme/hero-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="https://github.com/touchmade/touchmade/raw/main/.github/readme/hero-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="https://github.com/touchmade/touchmade/raw/main/.github/readme/hero-wide-dark.svg">
    <img alt="React Native components made to be touched: the dot of the Touchmade mark presses a button, slides to pay, tears a ticket and changes the brand color" width="100%" src="https://github.com/touchmade/touchmade/raw/main/.github/readme/hero-wide-light.svg">
  </picture>
</a></p>

Touchmade is a library of 371 components for React Native and Expo, and 36 of them are whole app screens. It is for the moment when your app already works and you want it to feel as good as it behaves. The buttons give way under a thumb, a payment asks to be slid across, and a ticket tears along its dots, so people notice the care you put in even if they never say so.

You can [press every component in your browser](https://touchmade.dev/components) before you install anything. When one belongs in your app, run these two commands in your Expo project:

```bash
npx touchmade@latest init
npx touchmade@latest add button
```

## The code lands in your project

The first command finds the folder of your code and writes your app's design to `components/ui/app-design.tsx`. The second one writes a single short file, `components/ui/button.tsx`, which is yours to read and change like anything else you wrote. The shared code behind it stays in the npm package `touchmade`, which the command installs for you, so your project stays tidy as you add more.

<p><a href="https://touchmade.dev">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="https://github.com/touchmade/touchmade/raw/main/.github/readme/one-file-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="https://github.com/touchmade/touchmade/raw/main/.github/readme/one-file-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="https://github.com/touchmade/touchmade/raw/main/.github/readme/one-file-wide-dark.svg">
    <img alt="The command npx touchmade add button brings one file, button.tsx, and the button works in your app" width="100%" src="https://github.com/touchmade/touchmade/raw/main/.github/readme/one-file-wide-light.svg">
  </picture>
</a></p>

## One design for the whole app

Choose your brand color, your corners and your spacing once, and every component follows, in light and in dark. That is why a screen you build on Friday still looks like it belongs to the one you built on Monday. The components also work in languages that are read from right to left.

<p><a href="https://touchmade.dev">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="https://github.com/touchmade/touchmade/raw/main/.github/readme/one-design-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="https://github.com/touchmade/touchmade/raw/main/.github/readme/one-design-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="https://github.com/touchmade/touchmade/raw/main/.github/readme/one-design-wide-dark.svg">
    <img alt="Switches, a progress bar and a button change together when the brand color changes" width="100%" src="https://github.com/touchmade/touchmade/raw/main/.github/readme/one-design-wide-light.svg">
  </picture>
</a></p>

## What is in it

Most of the work in an app is made of ordinary parts, and they are all here, from text fields and tabs to whole screens for signing in, chatting and checking out.

| Group | Components | For |
| --- | --: | --- |
| Screens | 36 | Full screens like sign up, inbox and checkout |
| Actions | 22 | Buttons, toggles and floating menus |
| Forms | 73 | Text fields, pickers and sliders |
| Navigation | 19 | Tabs, menus, links and steps |
| Overlays | 15 | Dialogs, sheets, menus and tooltips |
| Feedback | 19 | Toasts, alerts, progress and loading |
| Play | 30 | Tickets, stamps, timers and gift cards |
| Motion | 11 | Animated text, numbers and cards |
| Data | 66 | Lists, numbers and charts |
| Layout | 25 | Cards, headers, carousels and dividers |
| Chat | 33 | Messages, chat inputs and AI replies |
| Icons and media | 22 | Icons, flags, images and video |

Some are there to make people smile. You can pull a [tape measure](https://touchmade.dev/components/tape-measure), watch a [receipt](https://touchmade.dev/components/receipt-printer) print, tear a [ticket](https://touchmade.dev/components/tear-ticket) or spin a [globe](https://touchmade.dev/components/dot-globe). For the screens that have nothing to show yet, there are 40 moving [illustrations](https://touchmade.dev/components/illustrations).

Everything here is free and open source under the MIT license, including for paid work and apps you build for clients.

<details>
<summary>The name of every component</summary>

<br>

**Screens** [sign-in-screen](https://touchmade.dev/components/sign-in-screen), [sign-up-screen](https://touchmade.dev/components/sign-up-screen), [forgot-password-screen](https://touchmade.dev/components/forgot-password-screen), [email-code-screen](https://touchmade.dev/components/email-code-screen), [new-password-screen](https://touchmade.dev/components/new-password-screen), [check-email-screen](https://touchmade.dev/components/check-email-screen), [unlock-screen](https://touchmade.dev/components/unlock-screen), [two-factor-screen](https://touchmade.dev/components/two-factor-screen), [identity-check-screen](https://touchmade.dev/components/identity-check-screen), [delete-account-screen](https://touchmade.dev/components/delete-account-screen), [welcome-screen](https://touchmade.dev/components/welcome-screen), [questions-screen](https://touchmade.dev/components/questions-screen), [ask-permission-screen](https://touchmade.dev/components/ask-permission-screen), [privacy-choices-screen](https://touchmade.dev/components/privacy-choices-screen), [paywall-screen](https://touchmade.dev/components/paywall-screen), [whats-new-screen](https://touchmade.dev/components/whats-new-screen), [dashboard-screen](https://touchmade.dev/components/dashboard-screen), [search-screen](https://touchmade.dev/components/search-screen), [notifications-screen](https://touchmade.dev/components/notifications-screen), [settings-screen](https://touchmade.dev/components/settings-screen), [profile-screen](https://touchmade.dev/components/profile-screen), [edit-profile-screen](https://touchmade.dev/components/edit-profile-screen), [invite-screen](https://touchmade.dev/components/invite-screen), [feedback-screen](https://touchmade.dev/components/feedback-screen), [article-screen](https://touchmade.dev/components/article-screen), [help-screen](https://touchmade.dev/components/help-screen), [legal-screen](https://touchmade.dev/components/legal-screen), [inbox-screen](https://touchmade.dev/components/inbox-screen), [conversation-screen](https://touchmade.dev/components/conversation-screen), [incoming-call-screen](https://touchmade.dev/components/incoming-call-screen), [call-screen](https://touchmade.dev/components/call-screen), [cart-screen](https://touchmade.dev/components/cart-screen), [checkout-screen](https://touchmade.dev/components/checkout-screen), [order-tracking-screen](https://touchmade.dev/components/order-tracking-screen), [success-screen](https://touchmade.dev/components/success-screen), [problem-screen](https://touchmade.dev/components/problem-screen)

**Actions** [button](https://touchmade.dev/components/button), [button-group](https://touchmade.dev/components/button-group), [floating-button](https://touchmade.dev/components/floating-button), [speed-dial](https://touchmade.dev/components/speed-dial), [confirm-slider](https://touchmade.dev/components/confirm-slider), [toggle](https://touchmade.dev/components/toggle), [toggle-group](https://touchmade.dev/components/toggle-group), [theme-toggle](https://touchmade.dev/components/theme-toggle), [copy-button](https://touchmade.dev/components/copy-button), [utility-buttons](https://touchmade.dev/components/utility-buttons), [social-button](https://touchmade.dev/components/social-button), [mobile-app-store-buttons](https://touchmade.dev/components/mobile-app-store-buttons), [play-button](https://touchmade.dev/components/play-button), [undo-button](https://touchmade.dev/components/undo-button), [thumb-menu](https://touchmade.dev/components/thumb-menu), [selection-bar](https://touchmade.dev/components/selection-bar), [split-button](https://touchmade.dev/components/split-button), [morph-button](https://touchmade.dev/components/morph-button), [floating-toolbar](https://touchmade.dev/components/floating-toolbar), [floating-bubble](https://touchmade.dev/components/floating-bubble), [add-to-calendar](https://touchmade.dev/components/add-to-calendar), [buy-bar](https://touchmade.dev/components/buy-bar)

**Forms** [text-field](https://touchmade.dev/components/text-field), [textarea](https://touchmade.dev/components/textarea), [search-bar](https://touchmade.dev/components/search-bar), [switch](https://touchmade.dev/components/switch), [checkbox](https://touchmade.dev/components/checkbox), [radio-group](https://touchmade.dev/components/radio-group), [select](https://touchmade.dev/components/select), [native-select](https://touchmade.dev/components/native-select), [combobox](https://touchmade.dev/components/combobox), [tags-input](https://touchmade.dev/components/tags-input), [slider](https://touchmade.dev/components/slider), [calendar](https://touchmade.dev/components/calendar), [date-picker](https://touchmade.dev/components/date-picker), [wheel-picker](https://touchmade.dev/components/wheel-picker), [input-group](https://touchmade.dev/components/input-group), [input-otp](https://touchmade.dev/components/input-otp), [number-keypad](https://touchmade.dev/components/number-keypad), [masked-field](https://touchmade.dev/components/masked-field), [field](https://touchmade.dev/components/field), [label](https://touchmade.dev/components/label), [form](https://touchmade.dev/components/form), [file-upload](https://touchmade.dev/components/file-upload), [image-picker](https://touchmade.dev/components/image-picker), [signature-pad](https://touchmade.dev/components/signature-pad), [color-picker](https://touchmade.dev/components/color-picker), [gradient-picker](https://touchmade.dev/components/gradient-picker), [rating-stars](https://touchmade.dev/components/rating), [rating-badge](https://touchmade.dev/components/rating), [questionnaire](https://touchmade.dev/components/questionnaire), [text-editors](https://touchmade.dev/components/text-editors), [dial](https://touchmade.dev/components/dial), [shutter-wheel](https://touchmade.dev/components/shutter-wheel), [mood-slider](https://touchmade.dev/components/mood-slider), [bill-splitter](https://touchmade.dev/components/bill-splitter), [time-zone-ribbon](https://touchmade.dev/components/time-zone-ribbon), [price-tug](https://touchmade.dev/components/price-tug), [tape-measure](https://touchmade.dev/components/tape-measure), [day-ring](https://touchmade.dev/components/day-ring), [seat-map](https://touchmade.dev/components/seat-map), [pill-pack](https://touchmade.dev/components/pill-pack), [body-map](https://touchmade.dev/components/body-map), [radio-tuner](https://touchmade.dev/components/radio-tuner), [floor-plan](https://touchmade.dev/components/floor-plan), [choice-card](https://touchmade.dev/components/choice-card), [password-field](https://touchmade.dev/components/password-field), [cascade-picker](https://touchmade.dev/components/cascade-picker), [category-tree](https://touchmade.dev/components/category-tree), [emoji-picker](https://touchmade.dev/components/emoji-picker), [week-strip](https://touchmade.dev/components/week-strip), [price-range](https://touchmade.dev/components/price-range), [keyboard-form](https://touchmade.dev/components/keyboard-form), [number-field](https://touchmade.dev/components/number-field), [money-field](https://touchmade.dev/components/money-field), [phone-field](https://touchmade.dev/components/phone-field), [multi-select](https://touchmade.dev/components/multi-select), [time-picker](https://touchmade.dev/components/time-picker), [editable-text](https://touchmade.dev/components/editable-text), [address-search](https://touchmade.dev/components/address-search), [coupon-field](https://touchmade.dev/components/coupon-field), [saved-cards](https://touchmade.dev/components/saved-cards), [address-book](https://touchmade.dev/components/address-book), [coupon-wallet](https://touchmade.dev/components/coupon-wallet), [return-items](https://touchmade.dev/components/return-items), [chip-group](https://touchmade.dev/components/chip-group), [bubble-choice](https://touchmade.dev/components/bubble-choice), [time-slots](https://touchmade.dev/components/time-slots), [weekly-hours](https://touchmade.dev/components/weekly-hours), [repeat-picker](https://touchmade.dev/components/repeat-picker), [guest-picker](https://touchmade.dev/components/guest-picker), [month-picker](https://touchmade.dev/components/month-picker), [language-picker](https://touchmade.dev/components/language-picker), [location-picker](https://touchmade.dev/components/location-picker), [product-options](https://touchmade.dev/components/product-options), [size-guide](https://touchmade.dev/components/size-guide)

**Navigation** [tabs](https://touchmade.dev/components/tabs), [tab-bar](https://touchmade.dev/components/tab-bar), [nav-bar](https://touchmade.dev/components/nav-bar), [app-bar](https://touchmade.dev/components/app-bar), [menu-button](https://touchmade.dev/components/menu-button), [sidebar](https://touchmade.dev/components/sidebar), [account-switcher](https://touchmade.dev/components/account-switcher), [header-navigation](https://touchmade.dev/components/header-navigation), [navigation-menu](https://touchmade.dev/components/navigation-menu), [menubar](https://touchmade.dev/components/menubar), [command](https://touchmade.dev/components/command), [breadcrumb](https://touchmade.dev/components/breadcrumb), [text-link](https://touchmade.dev/components/text-link), [pagination](https://touchmade.dev/components/pagination), [list-footer](https://touchmade.dev/components/list-footer), [stepper](https://touchmade.dev/components/stepper), [progress-steps](https://touchmade.dev/components/progress-steps), [index-bar](https://touchmade.dev/components/index-bar), [scroll-progress](https://touchmade.dev/components/scroll-progress)

**Overlays** [dialog](https://touchmade.dev/components/dialog), [alert-dialog](https://touchmade.dev/components/alert-dialog), [sheet](https://touchmade.dev/components/sheet), [step-tray](https://touchmade.dev/components/step-tray), [action-sheet](https://touchmade.dev/components/action-sheet), [popover](https://touchmade.dev/components/popover), [tooltip](https://touchmade.dev/components/tooltip), [hover-card](https://touchmade.dev/components/hover-card), [dropdown-menu](https://touchmade.dev/components/dropdown-menu), [context-menu](https://touchmade.dev/components/context-menu), [hint](https://touchmade.dev/components/hint), [feature-tour](https://touchmade.dev/components/feature-tour), [image-viewer](https://touchmade.dev/components/image-viewer), [expanding-card](https://touchmade.dev/components/expanding-card), [share-sheet](https://touchmade.dev/components/share-sheet)

**Feedback** [toast](https://touchmade.dev/components/toast), [alert](https://touchmade.dev/components/alert), [notice-bar](https://touchmade.dev/components/notice-bar), [progress](https://touchmade.dev/components/progress), [spinner](https://touchmade.dev/components/spinner), [skeleton](https://touchmade.dev/components/skeleton), [empty](https://touchmade.dev/components/empty), [pull-to-refresh](https://touchmade.dev/components/pull-to-refresh), [confetti](https://touchmade.dev/components/confetti), [live-pill](https://touchmade.dev/components/live-pill), [offline-outbox](https://touchmade.dev/components/offline-outbox), [download-list](https://touchmade.dev/components/download-list), [rate-app](https://touchmade.dev/components/rate-app), [permission-preview](https://touchmade.dev/components/permission-preview), [notification-stack](https://touchmade.dev/components/notification-stack), [wave-progress](https://touchmade.dev/components/wave-progress), [flying-progress](https://touchmade.dev/components/flying-progress), [shape-loader](https://touchmade.dev/components/shape-loader), [loading-cover](https://touchmade.dev/components/loading-cover)

**Play** [card-wallet](https://touchmade.dev/components/card-wallet), [tear-ticket](https://touchmade.dev/components/tear-ticket), [punch-card](https://touchmade.dev/components/punch-card), [passport-stamps](https://touchmade.dev/components/passport-stamps), [scratch-card](https://touchmade.dev/components/scratch-card), [envelope](https://touchmade.dev/components/envelope), [habit-garden](https://touchmade.dev/components/habit-garden), [sort-deck](https://touchmade.dev/components/sort-deck), [toss-bin](https://touchmade.dev/components/toss-bin), [weighing-scale](https://touchmade.dev/components/weighing-scale), [teleprompter](https://touchmade.dev/components/teleprompter), [moon-dial](https://touchmade.dev/components/moon-dial), [receipt-printer](https://touchmade.dev/components/receipt-printer), [photo-pile](https://touchmade.dev/components/photo-pile), [breath-pacer](https://touchmade.dev/components/breath-pacer), [candle-timer](https://touchmade.dev/components/candle-timer), [waiting-shutter](https://touchmade.dev/components/waiting-shutter), [developing-photo](https://touchmade.dev/components/developing-photo), [sticker-peel](https://touchmade.dev/components/sticker-peel), [poll](https://touchmade.dev/components/poll), [leaderboard](https://touchmade.dev/components/leaderboard), [match-score](https://touchmade.dev/components/match-score), [tournament-bracket](https://touchmade.dev/components/tournament-bracket), [lesson-path](https://touchmade.dev/components/lesson-path), [flashcards](https://touchmade.dev/components/flashcards), [interval-timer](https://touchmade.dev/components/interval-timer), [frozen-card](https://touchmade.dev/components/frozen-card), [shredder](https://touchmade.dev/components/shredder), [turning-medal](https://touchmade.dev/components/turning-medal), [gift-card](https://touchmade.dev/components/gift-card)

**Motion** [entrance](https://touchmade.dev/components/entrance), [number-ticker](https://touchmade.dev/components/number-ticker), [typewriter](https://touchmade.dev/components/typewriter), [shimmer-text](https://touchmade.dev/components/shimmer-text), [marquee](https://touchmade.dev/components/marquee), [flip-card](https://touchmade.dev/components/flip-card), [departure-board](https://touchmade.dev/components/departure-board), [moving-background](https://touchmade.dev/components/moving-background), [glow-border](https://touchmade.dev/components/glow-border), [tilt-card](https://touchmade.dev/components/tilt-card), [rotating-words](https://touchmade.dev/components/rotating-words)

**Data** [table](https://touchmade.dev/components/table), [data-table](https://touchmade.dev/components/data-table), [chart](https://touchmade.dev/components/chart), [pie-chart](https://touchmade.dev/components/pie-chart), [radar-chart](https://touchmade.dev/components/radar-chart), [activity-gauge](https://touchmade.dev/components/activity-gauge), [metric](https://touchmade.dev/components/metric), [countdown](https://touchmade.dev/components/countdown), [activity-feed](https://touchmade.dev/components/activity-feed), [timeline](https://touchmade.dev/components/timeline), [tree-view](https://touchmade.dev/components/tree-view), [filter-bar](https://touchmade.dev/components/filter-bar), [avatar](https://touchmade.dev/components/avatar), [badge](https://touchmade.dev/components/badge), [badge-link](https://touchmade.dev/components/badge-link), [tag](https://touchmade.dev/components/tag), [dot](https://touchmade.dev/components/dot), [marker](https://touchmade.dev/components/marker), [credit-card](https://touchmade.dev/components/credit-card), [qr-code](https://touchmade.dev/components/qr-code), [ripple-code](https://touchmade.dev/components/ripple-code), [code-block](https://touchmade.dev/components/code-block), [kbd](https://touchmade.dev/components/kbd), [peek](https://touchmade.dev/components/peek), [savings-jar](https://touchmade.dev/components/savings-jar), [sun-path](https://touchmade.dev/components/sun-path), [tide-chart](https://touchmade.dev/components/tide-chart), [journey-line](https://touchmade.dev/components/journey-line), [reorder-list](https://touchmade.dev/components/reorder-list), [drop-to-add](https://touchmade.dev/components/drop-to-add), [streak-map](https://touchmade.dev/components/streak-map), [day-agenda](https://touchmade.dev/components/day-agenda), [task-to-hour](https://touchmade.dev/components/task-to-hour), [kanban-board](https://touchmade.dev/components/kanban-board), [map-stops](https://touchmade.dev/components/map-stops), [places-map](https://touchmade.dev/components/places-map), [dot-globe](https://touchmade.dev/components/dot-globe), [run-splits](https://touchmade.dev/components/run-splits), [trend-line](https://touchmade.dev/components/trend-line), [funnel-chart](https://touchmade.dev/components/funnel-chart), [money-flow](https://touchmade.dev/components/money-flow), [hundred-squares](https://touchmade.dev/components/hundred-squares), [ranked-list](https://touchmade.dev/components/ranked-list), [plan-comparison](https://touchmade.dev/components/plan-comparison), [section-list](https://touchmade.dev/components/section-list), [detail-list](https://touchmade.dev/components/detail-list), [compare-changes](https://touchmade.dev/components/compare-changes), [highlight-text](https://touchmade.dev/components/highlight-text), [event-calendar](https://touchmade.dev/components/event-calendar), [project-timeline](https://touchmade.dev/components/project-timeline), [order-summary](https://touchmade.dev/components/order-summary), [pay-in-parts](https://touchmade.dev/components/pay-in-parts), [heat-map](https://touchmade.dev/components/heat-map), [candlestick-chart](https://touchmade.dev/components/candlestick-chart), [grouped-bars](https://touchmade.dev/components/grouped-bars), [file-browser](https://touchmade.dev/components/file-browser), [signed-in-devices](https://touchmade.dev/components/signed-in-devices), [stacked-meter](https://touchmade.dev/components/stacked-meter), [gauge](https://touchmade.dev/components/gauge), [live-chart](https://touchmade.dev/components/live-chart), [scatter-chart](https://touchmade.dev/components/scatter-chart), [bars-with-line](https://touchmade.dev/components/bars-with-line), [waterfall-chart](https://touchmade.dev/components/waterfall-chart), [goal-bar](https://touchmade.dev/components/goal-bar), [treemap](https://touchmade.dev/components/treemap), [review-summary](https://touchmade.dev/components/review-summary)

**Layout** [card](https://touchmade.dev/components/card), [profile-header](https://touchmade.dev/components/profile-header), [item](https://touchmade.dev/components/item), [swipe-action](https://touchmade.dev/components/swipe-action), [accordion](https://touchmade.dev/components/accordion), [collapsible](https://touchmade.dev/components/collapsible), [show-more](https://touchmade.dev/components/show-more), [carousel](https://touchmade.dev/components/carousel), [deep-carousel](https://touchmade.dev/components/deep-carousel), [page-header](https://touchmade.dev/components/page-header), [section-header](https://touchmade.dev/components/section-header), [section-footer](https://touchmade.dev/components/section-footer), [inline-cta](https://touchmade.dev/components/inline-cta), [separator](https://touchmade.dev/components/separator), [scroll-area](https://touchmade.dev/components/scroll-area), [resizable](https://touchmade.dev/components/resizable), [aspect-ratio](https://touchmade.dev/components/aspect-ratio), [background-pattern](https://touchmade.dev/components/background-pattern), [direction](https://touchmade.dev/components/direction), [masonry](https://touchmade.dev/components/masonry), [glass](https://touchmade.dev/components/glass), [parallax-header](https://touchmade.dev/components/parallax-header), [sortable-grid](https://touchmade.dev/components/sortable-grid), [scroll-fade](https://touchmade.dev/components/scroll-fade), [split-view](https://touchmade.dev/components/split-view)

**Chat** [chat-input](https://touchmade.dev/components/chat-input), [message](https://touchmade.dev/components/message), [bubble](https://touchmade.dev/components/bubble), [message-scroller](https://touchmade.dev/components/message-scroller), [attachment](https://touchmade.dev/components/attachment), [trace](https://touchmade.dev/components/trace), [approval-card](https://touchmade.dev/components/approval-card), [thinking-trail](https://touchmade.dev/components/thinking-trail), [voice-orb](https://touchmade.dev/components/voice-orb), [one-line](https://touchmade.dev/components/one-line), [sand-plate](https://touchmade.dev/components/sand-plate), [compass-field](https://touchmade.dev/components/compass-field), [flock](https://touchmade.dev/components/flock), [mercury](https://touchmade.dev/components/mercury), [eclipse](https://touchmade.dev/components/eclipse), [folded-paper](https://touchmade.dev/components/folded-paper), [listener](https://touchmade.dev/components/listener), [source-peek](https://touchmade.dev/components/source-peek), [confidence-text](https://touchmade.dev/components/confidence-text), [voice-note](https://touchmade.dev/components/voice-note), [memory-shelf](https://touchmade.dev/components/memory-shelf), [comment-thread](https://touchmade.dev/components/comment-thread), [markdown](https://touchmade.dev/components/markdown), [streaming-text](https://touchmade.dev/components/streaming-text), [prompt-suggestions](https://touchmade.dev/components/prompt-suggestions), [reply-actions](https://touchmade.dev/components/reply-actions), [typing-dots](https://touchmade.dev/components/typing-dots), [reaction-picker](https://touchmade.dev/components/reaction-picker), [swipe-reply](https://touchmade.dev/components/swipe-reply), [mention-input](https://touchmade.dev/components/mention-input), [dictation-button](https://touchmade.dev/components/dictation-button), [link-preview](https://touchmade.dev/components/link-preview), [model-selector](https://touchmade.dev/components/model-selector)

**Icons and media** [icon](https://touchmade.dev/components/icon), [featured-icon](https://touchmade.dev/components/featured-icon), [brand-icon](https://touchmade.dev/components/brand-icon), [file-icon](https://touchmade.dev/components/file-icon), [flag](https://touchmade.dev/components/flag), [illustration](https://touchmade.dev/components/illustrations), [image-comparison](https://touchmade.dev/components/image-comparison), [video-player](https://touchmade.dev/components/video-player), [image-cropper](https://touchmade.dev/components/image-cropper), [story-viewer](https://touchmade.dev/components/story-viewer), [document-viewer](https://touchmade.dev/components/document-viewer), [mini-player](https://touchmade.dev/components/mini-player), [audio-player](https://touchmade.dev/components/audio-player), [lyrics](https://touchmade.dev/components/lyrics), [video-feed](https://touchmade.dev/components/video-feed), [flying-comments](https://touchmade.dev/components/flying-comments), [double-tap-like](https://touchmade.dev/components/double-tap-like), [photo-grid](https://touchmade.dev/components/photo-grid), [code-scanner](https://touchmade.dev/components/code-scanner), [camera-capture](https://touchmade.dev/components/camera-capture), [picture](https://touchmade.dev/components/picture), [video-trimmer](https://touchmade.dev/components/video-trimmer)

</details>

## Start

### In an app you already have

Run these next to the `package.json` of your app. `init` finds the folder of your code, which is `src` in a new Expo app, and saves it. You can name several components in one command.

```bash
npx touchmade@latest init
npx touchmade@latest add button card
```

Each command installs what its components need: the `touchmade` package, and `react-native-svg` only when a component draws with it. `--no-install` skips that. Then use the components like any other file of yours. The design belongs around the whole app.

```tsx
import { AppDesign } from './components/ui/app-design'
import { Button } from './components/ui/button'

export function App() {
  return (
    <AppDesign>
      <Button label="Save changes" />
    </AppDesign>
  )
}
```

The shared parts are updated through npm, with `npm install touchmade@latest`. A copied file is yours: the same `add` command keeps it when it differs from the new one, `--diff` shows you the lines, and `--overwrite` takes the new file. If your app has its own copy of a button, other components you add use that copy. [Getting started](https://touchmade.dev/getting-started) goes through every step.

An app from version 4, with components in folders, keeps working and keeps getting whole folders. To change over, save your own changes, delete the folder and add the components again. The [list of changes](https://github.com/touchmade/touchmade/blob/main/packages/ui/CHANGELOG.md) says what to do when you come from version 3.

### All commands

They have the names you may know from shadcn/ui.

| Command | What it does |
| --- | --- |
| `npx touchmade init` | Saves where your components go, so the others work from any folder of your app |
| `npx touchmade add button` | Copies a component as one file. With `--dry-run` it only says which files would come |
| `npx touchmade add button --diff` | Shows what is different between your file and the new one |
| `npx touchmade search chart` | Finds components by their name and what they are for |
| `npx touchmade view button` | Shows the code before you add it |
| `npx touchmade docs button` | Gives you the page of a component |
| `npx touchmade info` | Shows what your app has, and which files you changed |

### With a new app

Pick components, screens and a design on the [design page](https://touchmade.dev/design). It gives you one command that makes the whole Expo app. This one makes an app with a welcome screen, a dashboard and settings:

```bash
npx touchmade@latest create my-app --kit 1-b4532a-011a1rc4cwcc-67
```

### With an AI assistant

`npx skills add touchmade/touchmade` teaches Claude Code, Cursor, Codex and others to build with Touchmade.

Give it [touchmade.dev/llms.txt](https://touchmade.dev/llms.txt), the list of all components as plain text. There are [prompts that were tried](https://touchmade.dev/with-ai) too.

## What it needs

- Expo 58 or 59, with React 19.3 and React Native 0.88 or 0.89.
- iPhone, Android or the web.
- The `touchmade` package, for the parts that components share.
- `react-native-svg` only for components that draw with it. 98 of the 371 work without it.

There is no Babel plugin and nothing to set up. The components use the `StyleSheet` and `Animated` of React Native.

## License

Touchmade has the [MIT license](https://github.com/touchmade/touchmade/blob/main/LICENSE). You can use it in paid work and in apps for clients, change it and sell what you make with it. When you pass the code on, the text of the license has to stay with it. There is no warranty.

Some parts come from other open projects, and [their licenses](https://github.com/touchmade/touchmade/tree/main/packages/ui/licenses) are in the repository. The logos of companies belong to those companies, which have their own rules for using them. The [license page](https://touchmade.dev/license) says all of this in plain words.

## Help and contributing

Something doesn't work, or a component is missing? [Open an issue](https://github.com/touchmade/touchmade/issues) and add the message from your terminal.

To change Touchmade itself you need [Node.js](https://nodejs.org/) 24 and [pnpm](https://pnpm.io/) 10. The components are in `packages/ui` and the website is in `apps/preview`.

```bash
git clone https://github.com/touchmade/touchmade.git
cd touchmade
pnpm install
pnpm --filter preview dev:web
```

The website then runs on http://localhost:8090. Run `pnpm lint`, `pnpm lint:eslint`, `pnpm typecheck` and `pnpm test` before you open a pull request. The text of this page is in `apps/preview/built-site/readme-text.md`, and `pnpm --filter preview facts` fills in its numbers.

## How many components other libraries have

Touchmade has more components than each of the 12 other libraries for React Native that were counted on 29 December 2026. There are more libraries than these, and they were not counted.

<details>
<summary>The numbers and how they were counted</summary>

<br>

One page in the documentation counts as one component, for Touchmade too. Some libraries give the parts of a component their own pages, such as the title of a card, and those count as well.

| Library | Components | Counted in |
| --- | --: | --- |
| [Touchmade](https://touchmade.dev) | 371 | [touchmade.dev/components](https://touchmade.dev/components) |
| [ExpoKit](https://expokit.in) | 165 | [expokit.in/sitemap.xml](https://expokit.in/sitemap.xml) |
| [Reacticx](https://www.reacticx.com) | 156 | [github.com/rit3zh/reacticx](https://github.com/rit3zh/reacticx) |
| [HeroUI Native, with Pro](https://heroui.com) | 110 | [heroui.com/en/docs/native/components](https://heroui.com/en/docs/native/components) |
| [React Native UI Lib](https://wix.github.io/react-native-ui-lib) | 85 | [wix.github.io/react-native-ui-lib/sitemap.xml](https://wix.github.io/react-native-ui-lib/sitemap.xml) |
| [React Native Paper](https://reactnativepaper.com) | 77 | [callstack.github.io/react-native-paper/sitemap.xml](https://callstack.github.io/react-native-paper/sitemap.xml) |
| [BNA UI](https://ui.ahmedbna.com) | 70 | [ui.ahmedbna.com/sitemap.xml](https://ui.ahmedbna.com/sitemap.xml) |
| [beUI for React Native](https://beui.dev) | 62 | [beui.dev/sitemap.xml](https://beui.dev/sitemap.xml) |
| [React Native Elements](https://reactnativeelements.com) | 56 | [reactnativeelements.com/sitemap.xml](https://reactnativeelements.com/sitemap.xml) |
| [Ant Design Mobile RN](https://rn.mobile.ant.design) | 50 | [github.com/ant-design/ant-design-mobile-rn](https://github.com/ant-design/ant-design-mobile-rn) |
| [gluestack-ui](https://gluestack.io) | 50 | [github.com/gluestack/gluestack-ui](https://github.com/gluestack/gluestack-ui) |
| [Tamagui](https://tamagui.dev) | 48 | [github.com/tamagui/tamagui](https://github.com/tamagui/tamagui) |
| [React Native Reusables](https://reactnativereusables.com) | 38 | [github.com/founded-labs/react-native-reusables](https://github.com/founded-labs/react-native-reusables) |

</details>

Made by [Yosef Hayim](https://yosefhayim.dev).
