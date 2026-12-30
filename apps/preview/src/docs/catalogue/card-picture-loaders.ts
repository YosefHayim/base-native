import type { ComponentType } from 'react'

import type { CatalogueHref } from './component-groups'

type LoadCardPicture = () => Promise<ComponentType>

// Each card picture is a file of its own, so a page loads only the ones it shows.
export const sampleLoaders: Record<CatalogueHref, LoadCardPicture> = {
  async '/components/accordion'() {
    return (await import('@/docs/card-pictures/layout/accordion-card-picture'))
      .AccordionCardPicture
  },
  async '/components/action-sheet'() {
    return (
      await import('@/docs/card-pictures/overlays/action-sheet-card-picture')
    ).ActionSheetCardPicture
  },
  async '/components/activity-feed'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/activity-feed-card-picture'
      )
    ).ActivityFeedCardPicture
  },
  async '/components/activity-gauge'() {
    return (
      await import('@/docs/card-pictures/charts/activity-gauge-card-picture')
    ).ActivityGaugeCardPicture
  },
  async '/components/alert'() {
    return (await import('@/docs/card-pictures/feedback/alert-card-picture'))
      .AlertCardPicture
  },
  async '/components/alert-dialog'() {
    return (
      await import('@/docs/card-pictures/overlays/alert-dialog-card-picture')
    ).AlertDialogCardPicture
  },
  async '/components/app-bar'() {
    return (
      await import('@/docs/card-pictures/navigation/app-bar-card-picture')
    ).AppBarCardPicture
  },
  async '/components/aspect-ratio'() {
    return (
      await import('@/docs/card-pictures/layout/aspect-ratio-card-picture')
    ).AspectRatioCardPicture
  },
  async '/components/attachment'() {
    return (await import('@/docs/card-pictures/chat/attachment-card-picture'))
      .AttachmentCardPicture
  },
  async '/components/avatar'() {
    return (await import('@/docs/card-pictures/people/avatar-card-picture'))
      .AvatarCardPicture
  },
  async '/components/background-pattern'() {
    return (
      await import(
        '@/docs/card-pictures/layout/background-pattern-card-picture'
      )
    ).BackgroundPatternCardPicture
  },
  async '/components/badge'() {
    return (
      await import('@/docs/card-pictures/words-and-labels/badge-card-picture')
    ).BadgeCardPicture
  },
  async '/components/badge-link'() {
    return (
      await import(
        '@/docs/card-pictures/words-and-labels/badge-link-card-picture'
      )
    ).BadgeLinkCardPicture
  },
  async '/components/brand-icon'() {
    return (await import('@/docs/card-pictures/icons/brand-icon-card-picture'))
      .BrandIconCardPicture
  },
  async '/components/breadcrumb'() {
    return (
      await import('@/docs/card-pictures/navigation/breadcrumb-card-picture')
    ).BreadcrumbCardPicture
  },
  async '/components/text-link'() {
    return (
      await import(
        '@/docs/card-pictures/words-and-labels/text-link-card-picture'
      )
    ).TextLinkCardPicture
  },
  async '/components/bubble'() {
    return (await import('@/docs/card-pictures/chat/bubble-card-picture'))
      .BubbleCardPicture
  },
  async '/components/button'() {
    return (await import('@/docs/card-pictures/buttons/button-card-picture'))
      .ButtonCardPicture
  },
  async '/components/button-group'() {
    return (
      await import('@/docs/card-pictures/buttons/button-group-card-picture')
    ).ButtonGroupCardPicture
  },
  async '/components/calendar'() {
    return (
      await import('@/docs/card-pictures/dates-and-times/calendar-card-picture')
    ).CalendarCardPicture
  },
  async '/components/card'() {
    return (await import('@/docs/card-pictures/layout/card-card-picture'))
      .CardCardPicture
  },
  async '/components/profile-header'() {
    return (
      await import('@/docs/card-pictures/layout/profile-header-card-picture')
    ).ProfileHeaderCardPicture
  },
  async '/components/carousel'() {
    return (await import('@/docs/card-pictures/layout/carousel-card-picture'))
      .CarouselCardPicture
  },
  async '/components/deep-carousel'() {
    return (
      await import('@/docs/card-pictures/layout/deep-carousel-card-picture')
    ).DeepCarouselCardPicture
  },
  async '/components/chart'() {
    return (await import('@/docs/card-pictures/charts/chart-card-picture'))
      .ChartCardPicture
  },
  async '/components/chat-input'() {
    return (await import('@/docs/card-pictures/chat/chat-input-card-picture'))
      .ChatInputCardPicture
  },
  async '/components/checkbox'() {
    return (await import('@/docs/card-pictures/choices/checkbox-card-picture'))
      .CheckboxCardPicture
  },
  async '/components/code-block'() {
    return (
      await import(
        '@/docs/card-pictures/words-and-labels/code-block-card-picture'
      )
    ).CodeBlockCardPicture
  },
  async '/components/collapsible'() {
    return (
      await import('@/docs/card-pictures/layout/collapsible-card-picture')
    ).CollapsibleCardPicture
  },
  async '/components/color-picker'() {
    return (
      await import('@/docs/card-pictures/choices/color-picker-card-picture')
    ).ColorPickerCardPicture
  },
  async '/components/combobox'() {
    return (await import('@/docs/card-pictures/choices/combobox-card-picture'))
      .ComboboxCardPicture
  },
  async '/components/command'() {
    return (await import('@/docs/card-pictures/overlays/command-card-picture'))
      .CommandCardPicture
  },
  async '/components/confetti'() {
    return (await import('@/docs/card-pictures/feedback/confetti-card-picture'))
      .ConfettiCardPicture
  },
  async '/components/confirm-slider'() {
    return (
      await import('@/docs/card-pictures/buttons/confirm-slider-card-picture')
    ).ConfirmSliderCardPicture
  },
  async '/components/context-menu'() {
    return (
      await import('@/docs/card-pictures/overlays/context-menu-card-picture')
    ).ContextMenuCardPicture
  },
  async '/components/copy-button'() {
    return (
      await import('@/docs/card-pictures/buttons/copy-button-card-picture')
    ).CopyButtonCardPicture
  },
  async '/components/countdown'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/countdown-card-picture'
      )
    ).CountdownCardPicture
  },
  async '/components/credit-card'() {
    return (await import('@/docs/card-pictures/shop/credit-card-card-picture'))
      .CreditCardCardPicture
  },
  async '/components/date-picker'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/date-picker-card-picture'
      )
    ).DatePickerCardPicture
  },
  async '/components/dialog'() {
    return (await import('@/docs/card-pictures/overlays/dialog-card-picture'))
      .DialogCardPicture
  },
  async '/components/direction'() {
    return (await import('@/docs/card-pictures/design/direction-card-picture'))
      .DirectionCardPicture
  },
  async '/components/dot'() {
    return (
      await import('@/docs/card-pictures/words-and-labels/dot-card-picture')
    ).DotCardPicture
  },
  async '/components/dropdown-menu'() {
    return (
      await import('@/docs/card-pictures/overlays/dropdown-menu-card-picture')
    ).DropdownMenuCardPicture
  },
  async '/components/empty'() {
    return (await import('@/docs/card-pictures/feedback/empty-card-picture'))
      .EmptyCardPicture
  },
  async '/components/entrance'() {
    return (await import('@/docs/card-pictures/motion/entrance-card-picture'))
      .EntranceCardPicture
  },
  async '/components/feature-tour'() {
    return (
      await import('@/docs/card-pictures/overlays/feature-tour-card-picture')
    ).FeatureTourCardPicture
  },
  async '/components/featured-icon'() {
    return (
      await import('@/docs/card-pictures/icons/featured-icon-card-picture')
    ).FeaturedIconCardPicture
  },
  async '/components/field'() {
    return (await import('@/docs/card-pictures/fields/field-card-picture'))
      .FieldCardPicture
  },
  async '/components/file-icon'() {
    return (await import('@/docs/card-pictures/icons/file-icon-card-picture'))
      .FileIconCardPicture
  },
  async '/components/file-upload'() {
    return (await import('@/docs/card-pictures/media/file-upload-card-picture'))
      .FileUploadCardPicture
  },
  async '/components/filter-bar'() {
    return (
      await import('@/docs/card-pictures/choices/filter-bar-card-picture')
    ).FilterBarCardPicture
  },
  async '/components/flag'() {
    return (await import('@/docs/card-pictures/icons/flag-card-picture'))
      .FlagCardPicture
  },
  async '/components/flip-card'() {
    return (await import('@/docs/card-pictures/motion/flip-card-card-picture'))
      .FlipCardCardPicture
  },
  async '/components/markdown'() {
    return (
      await import(
        '@/docs/card-pictures/words-and-labels/markdown-card-picture'
      )
    ).MarkdownCardPicture
  },
  async '/components/streaming-text'() {
    return (await import('@/docs/card-pictures/ai/streaming-text-card-picture'))
      .StreamingTextCardPicture
  },
  async '/components/prompt-suggestions'() {
    return (
      await import('@/docs/card-pictures/ai/prompt-suggestions-card-picture')
    ).PromptSuggestionsCardPicture
  },
  async '/components/reply-actions'() {
    return (await import('@/docs/card-pictures/ai/reply-actions-card-picture'))
      .ReplyActionsCardPicture
  },
  async '/components/typing-dots'() {
    return (await import('@/docs/card-pictures/chat/typing-dots-card-picture'))
      .TypingDotsCardPicture
  },
  async '/components/reaction-picker'() {
    return (
      await import('@/docs/card-pictures/chat/reaction-picker-card-picture')
    ).ReactionPickerCardPicture
  },
  async '/components/swipe-reply'() {
    return (await import('@/docs/card-pictures/chat/swipe-reply-card-picture'))
      .SwipeReplyCardPicture
  },
  async '/components/mention-input'() {
    return (
      await import('@/docs/card-pictures/chat/mention-input-card-picture')
    ).MentionInputCardPicture
  },
  async '/components/dictation-button'() {
    return (
      await import('@/docs/card-pictures/chat/dictation-button-card-picture')
    ).DictationButtonCardPicture
  },
  async '/components/link-preview'() {
    return (await import('@/docs/card-pictures/chat/link-preview-card-picture'))
      .LinkPreviewCardPicture
  },
  async '/components/mini-player'() {
    return (await import('@/docs/card-pictures/media/mini-player-card-picture'))
      .MiniPlayerCardPicture
  },
  async '/components/audio-player'() {
    return (
      await import('@/docs/card-pictures/media/audio-player-card-picture')
    ).AudioPlayerCardPicture
  },
  async '/components/lyrics'() {
    return (await import('@/docs/card-pictures/media/lyrics-card-picture'))
      .LyricsCardPicture
  },
  async '/components/video-feed'() {
    return (await import('@/docs/card-pictures/media/video-feed-card-picture'))
      .VideoFeedCardPicture
  },
  async '/components/flying-comments'() {
    return (
      await import('@/docs/card-pictures/chat/flying-comments-card-picture')
    ).FlyingCommentsCardPicture
  },
  async '/components/double-tap-like'() {
    return (
      await import('@/docs/card-pictures/media/double-tap-like-card-picture')
    ).DoubleTapLikeCardPicture
  },
  async '/components/photo-grid'() {
    return (await import('@/docs/card-pictures/media/photo-grid-card-picture'))
      .PhotoGridCardPicture
  },
  async '/components/code-scanner'() {
    return (
      await import('@/docs/card-pictures/media/code-scanner-card-picture')
    ).CodeScannerCardPicture
  },
  async '/components/camera-capture'() {
    return (
      await import('@/docs/card-pictures/media/camera-capture-card-picture')
    ).CameraCaptureCardPicture
  },
  async '/components/map-stops'() {
    return (
      await import(
        '@/docs/card-pictures/maps-and-places/map-stops-card-picture'
      )
    ).MapStopsCardPicture
  },
  async '/components/places-map'() {
    return (
      await import(
        '@/docs/card-pictures/maps-and-places/places-map-card-picture'
      )
    ).PlacesMapCardPicture
  },
  async '/components/dot-globe'() {
    return (
      await import(
        '@/docs/card-pictures/maps-and-places/dot-globe-card-picture'
      )
    ).DotGlobeCardPicture
  },
  async '/components/run-splits'() {
    return (
      await import(
        '@/docs/card-pictures/maps-and-places/run-splits-card-picture'
      )
    ).RunSplitsCardPicture
  },
  async '/components/poll'() {
    return (await import('@/docs/card-pictures/choices/poll-card-picture'))
      .PollCardPicture
  },
  async '/components/leaderboard'() {
    return (await import('@/docs/card-pictures/play/leaderboard-card-picture'))
      .LeaderboardCardPicture
  },
  async '/components/match-score'() {
    return (await import('@/docs/card-pictures/play/match-score-card-picture'))
      .MatchScoreCardPicture
  },
  async '/components/tournament-bracket'() {
    return (
      await import('@/docs/card-pictures/play/tournament-bracket-card-picture')
    ).TournamentBracketCardPicture
  },
  async '/components/kanban-board'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/kanban-board-card-picture'
      )
    ).KanbanBoardCardPicture
  },
  async '/components/lesson-path'() {
    return (await import('@/docs/card-pictures/play/lesson-path-card-picture'))
      .LessonPathCardPicture
  },
  async '/components/price-range'() {
    return (
      await import('@/docs/card-pictures/sliders/price-range-card-picture')
    ).PriceRangeCardPicture
  },
  async '/components/trend-line'() {
    return (await import('@/docs/card-pictures/charts/trend-line-card-picture'))
      .TrendLineCardPicture
  },
  async '/components/funnel-chart'() {
    return (
      await import('@/docs/card-pictures/charts/funnel-chart-card-picture')
    ).FunnelChartCardPicture
  },
  async '/components/money-flow'() {
    return (await import('@/docs/card-pictures/charts/money-flow-card-picture'))
      .MoneyFlowCardPicture
  },
  async '/components/hundred-squares'() {
    return (
      await import('@/docs/card-pictures/charts/hundred-squares-card-picture')
    ).HundredSquaresCardPicture
  },
  async '/components/ranked-list'() {
    return (
      await import('@/docs/card-pictures/charts/ranked-list-card-picture')
    ).RankedListCardPicture
  },
  async '/components/plan-comparison'() {
    return (
      await import('@/docs/card-pictures/shop/plan-comparison-card-picture')
    ).PlanComparisonCardPicture
  },
  async '/components/notification-stack'() {
    return (
      await import(
        '@/docs/card-pictures/feedback/notification-stack-card-picture'
      )
    ).NotificationStackCardPicture
  },
  async '/components/glass'() {
    return (await import('@/docs/card-pictures/layout/glass-card-picture'))
      .GlassCardPicture
  },
  async '/components/parallax-header'() {
    return (
      await import('@/docs/card-pictures/motion/parallax-header-card-picture')
    ).ParallaxHeaderCardPicture
  },
  async '/components/moving-background'() {
    return (
      await import('@/docs/card-pictures/motion/moving-background-card-picture')
    ).MovingBackgroundCardPicture
  },
  async '/components/wave-progress'() {
    return (
      await import('@/docs/card-pictures/feedback/wave-progress-card-picture')
    ).WaveProgressCardPicture
  },
  async '/components/flying-progress'() {
    return (
      await import('@/docs/card-pictures/feedback/flying-progress-card-picture')
    ).FlyingProgressCardPicture
  },
  async '/components/shape-loader'() {
    return (
      await import('@/docs/card-pictures/feedback/shape-loader-card-picture')
    ).ShapeLoaderCardPicture
  },
  async '/components/split-button'() {
    return (
      await import('@/docs/card-pictures/buttons/split-button-card-picture')
    ).SplitButtonCardPicture
  },
  async '/components/keyboard-form'() {
    return (
      await import('@/docs/card-pictures/fields/keyboard-form-card-picture')
    ).KeyboardFormCardPicture
  },
  async '/components/number-field'() {
    return (
      await import('@/docs/card-pictures/fields/number-field-card-picture')
    ).NumberFieldCardPicture
  },
  async '/components/money-field'() {
    return (
      await import('@/docs/card-pictures/fields/money-field-card-picture')
    ).MoneyFieldCardPicture
  },
  async '/components/phone-field'() {
    return (
      await import('@/docs/card-pictures/fields/phone-field-card-picture')
    ).PhoneFieldCardPicture
  },
  async '/components/multi-select'() {
    return (
      await import('@/docs/card-pictures/choices/multi-select-card-picture')
    ).MultiSelectCardPicture
  },
  async '/components/time-picker'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/time-picker-card-picture'
      )
    ).TimePickerCardPicture
  },
  async '/components/editable-text'() {
    return (
      await import('@/docs/card-pictures/fields/editable-text-card-picture')
    ).EditableTextCardPicture
  },
  async '/components/highlight-text'() {
    return (
      await import(
        '@/docs/card-pictures/words-and-labels/highlight-text-card-picture'
      )
    ).HighlightTextCardPicture
  },
  async '/components/loading-cover'() {
    return (
      await import('@/docs/card-pictures/feedback/loading-cover-card-picture')
    ).LoadingCoverCardPicture
  },
  async '/components/detail-list'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/detail-list-card-picture'
      )
    ).DetailListCardPicture
  },
  async '/components/compare-changes'() {
    return (
      await import(
        '@/docs/card-pictures/words-and-labels/compare-changes-card-picture'
      )
    ).CompareChangesCardPicture
  },
  async '/components/event-calendar'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/event-calendar-card-picture'
      )
    ).EventCalendarCardPicture
  },
  async '/components/project-timeline'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/project-timeline-card-picture'
      )
    ).ProjectTimelineCardPicture
  },
  async '/components/address-search'() {
    return (
      await import(
        '@/docs/card-pictures/maps-and-places/address-search-card-picture'
      )
    ).AddressSearchCardPicture
  },
  async '/components/coupon-field'() {
    return (await import('@/docs/card-pictures/shop/coupon-field-card-picture'))
      .CouponFieldCardPicture
  },
  async '/components/saved-cards'() {
    return (await import('@/docs/card-pictures/shop/saved-cards-card-picture'))
      .SavedCardsCardPicture
  },
  async '/components/buy-bar'() {
    return (await import('@/docs/card-pictures/shop/buy-bar-card-picture'))
      .BuyBarCardPicture
  },
  async '/components/address-book'() {
    return (
      await import(
        '@/docs/card-pictures/maps-and-places/address-book-card-picture'
      )
    ).AddressBookCardPicture
  },
  async '/components/coupon-wallet'() {
    return (
      await import('@/docs/card-pictures/shop/coupon-wallet-card-picture')
    ).CouponWalletCardPicture
  },
  async '/components/return-items'() {
    return (await import('@/docs/card-pictures/shop/return-items-card-picture'))
      .ReturnItemsCardPicture
  },
  async '/components/gift-card'() {
    return (await import('@/docs/card-pictures/shop/gift-card-card-picture'))
      .GiftCardCardPicture
  },
  async '/components/order-summary'() {
    return (
      await import('@/docs/card-pictures/shop/order-summary-card-picture')
    ).OrderSummaryCardPicture
  },
  async '/components/pay-in-parts'() {
    return (await import('@/docs/card-pictures/shop/pay-in-parts-card-picture'))
      .PayInPartsCardPicture
  },
  async '/components/heat-map'() {
    return (await import('@/docs/card-pictures/charts/heat-map-card-picture'))
      .HeatMapCardPicture
  },
  async '/components/candlestick-chart'() {
    return (
      await import('@/docs/card-pictures/charts/candlestick-chart-card-picture')
    ).CandlestickChartCardPicture
  },
  async '/components/grouped-bars'() {
    return (
      await import('@/docs/card-pictures/charts/grouped-bars-card-picture')
    ).GroupedBarsCardPicture
  },
  async '/components/file-browser'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/file-browser-card-picture'
      )
    ).FileBrowserCardPicture
  },
  async '/components/signed-in-devices'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/signed-in-devices-card-picture'
      )
    ).SignedInDevicesCardPicture
  },
  async '/components/comment-thread'() {
    return (
      await import('@/docs/card-pictures/chat/comment-thread-card-picture')
    ).CommentThreadCardPicture
  },
  async '/components/document-viewer'() {
    return (
      await import('@/docs/card-pictures/media/document-viewer-card-picture')
    ).DocumentViewerCardPicture
  },
  async '/components/chip-group'() {
    return (
      await import('@/docs/card-pictures/choices/chip-group-card-picture')
    ).ChipGroupCardPicture
  },
  async '/components/bubble-choice'() {
    return (
      await import('@/docs/card-pictures/choices/bubble-choice-card-picture')
    ).BubbleChoiceCardPicture
  },
  async '/components/stacked-meter'() {
    return (
      await import('@/docs/card-pictures/charts/stacked-meter-card-picture')
    ).StackedMeterCardPicture
  },
  async '/components/picture'() {
    return (await import('@/docs/card-pictures/media/picture-card-picture'))
      .PictureCardPicture
  },
  async '/components/sortable-grid'() {
    return (
      await import('@/docs/card-pictures/layout/sortable-grid-card-picture')
    ).SortableGridCardPicture
  },
  async '/components/video-trimmer'() {
    return (
      await import('@/docs/card-pictures/media/video-trimmer-card-picture')
    ).VideoTrimmerCardPicture
  },
  async '/components/time-slots'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/time-slots-card-picture'
      )
    ).TimeSlotsCardPicture
  },
  async '/components/weekly-hours'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/weekly-hours-card-picture'
      )
    ).WeeklyHoursCardPicture
  },
  async '/components/repeat-picker'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/repeat-picker-card-picture'
      )
    ).RepeatPickerCardPicture
  },
  async '/components/guest-picker'() {
    return (
      await import('@/docs/card-pictures/choices/guest-picker-card-picture')
    ).GuestPickerCardPicture
  },
  async '/components/month-picker'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/month-picker-card-picture'
      )
    ).MonthPickerCardPicture
  },
  async '/components/language-picker'() {
    return (
      await import('@/docs/card-pictures/choices/language-picker-card-picture')
    ).LanguagePickerCardPicture
  },
  async '/components/floating-toolbar'() {
    return (
      await import('@/docs/card-pictures/buttons/floating-toolbar-card-picture')
    ).FloatingToolbarCardPicture
  },
  async '/components/morph-button'() {
    return (
      await import('@/docs/card-pictures/buttons/morph-button-card-picture')
    ).MorphButtonCardPicture
  },
  async '/components/floating-bubble'() {
    return (
      await import('@/docs/card-pictures/buttons/floating-bubble-card-picture')
    ).FloatingBubbleCardPicture
  },
  async '/components/add-to-calendar'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/add-to-calendar-card-picture'
      )
    ).AddToCalendarCardPicture
  },
  async '/components/glow-border'() {
    return (
      await import('@/docs/card-pictures/motion/glow-border-card-picture')
    ).GlowBorderCardPicture
  },
  async '/components/tilt-card'() {
    return (await import('@/docs/card-pictures/motion/tilt-card-card-picture'))
      .TiltCardCardPicture
  },
  async '/components/rotating-words'() {
    return (
      await import('@/docs/card-pictures/motion/rotating-words-card-picture')
    ).RotatingWordsCardPicture
  },
  async '/components/scroll-fade'() {
    return (
      await import('@/docs/card-pictures/layout/scroll-fade-card-picture')
    ).ScrollFadeCardPicture
  },
  async '/components/scroll-progress'() {
    return (
      await import(
        '@/docs/card-pictures/navigation/scroll-progress-card-picture'
      )
    ).ScrollProgressCardPicture
  },
  async '/components/split-view'() {
    return (await import('@/docs/card-pictures/layout/split-view-card-picture'))
      .SplitViewCardPicture
  },
  async '/components/notifications-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/notifications-screen-card-picture'
      )
    ).NotificationsScreenCardPicture
  },
  async '/components/privacy-choices-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/privacy-choices-screen-card-picture'
      )
    ).PrivacyChoicesScreenCardPicture
  },
  async '/components/two-factor-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/two-factor-screen-card-picture'
      )
    ).TwoFactorScreenCardPicture
  },
  async '/components/gauge'() {
    return (await import('@/docs/card-pictures/charts/gauge-card-picture'))
      .GaugeCardPicture
  },
  async '/components/live-chart'() {
    return (await import('@/docs/card-pictures/charts/live-chart-card-picture'))
      .LiveChartCardPicture
  },
  async '/components/scatter-chart'() {
    return (
      await import('@/docs/card-pictures/charts/scatter-chart-card-picture')
    ).ScatterChartCardPicture
  },
  async '/components/bars-with-line'() {
    return (
      await import('@/docs/card-pictures/charts/bars-with-line-card-picture')
    ).BarsWithLineCardPicture
  },
  async '/components/waterfall-chart'() {
    return (
      await import('@/docs/card-pictures/charts/waterfall-chart-card-picture')
    ).WaterfallChartCardPicture
  },
  async '/components/goal-bar'() {
    return (await import('@/docs/card-pictures/charts/goal-bar-card-picture'))
      .GoalBarCardPicture
  },
  async '/components/treemap'() {
    return (await import('@/docs/card-pictures/charts/treemap-card-picture'))
      .TreemapCardPicture
  },
  async '/components/product-options'() {
    return (
      await import('@/docs/card-pictures/shop/product-options-card-picture')
    ).ProductOptionsCardPicture
  },
  async '/components/size-guide'() {
    return (await import('@/docs/card-pictures/shop/size-guide-card-picture'))
      .SizeGuideCardPicture
  },
  async '/components/review-summary'() {
    return (
      await import('@/docs/card-pictures/shop/review-summary-card-picture')
    ).ReviewSummaryCardPicture
  },
  async '/components/model-selector'() {
    return (await import('@/docs/card-pictures/ai/model-selector-card-picture'))
      .ModelSelectorCardPicture
  },
  async '/components/flashcards'() {
    return (await import('@/docs/card-pictures/play/flashcards-card-picture'))
      .FlashcardsCardPicture
  },
  async '/components/interval-timer'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/interval-timer-card-picture'
      )
    ).IntervalTimerCardPicture
  },
  async '/components/frozen-card'() {
    return (await import('@/docs/card-pictures/play/frozen-card-card-picture'))
      .FrozenCardCardPicture
  },
  async '/components/shredder'() {
    return (await import('@/docs/card-pictures/play/shredder-card-picture'))
      .ShredderCardPicture
  },
  async '/components/turning-medal'() {
    return (
      await import('@/docs/card-pictures/play/turning-medal-card-picture')
    ).TurningMedalCardPicture
  },
  async '/components/location-picker'() {
    return (
      await import(
        '@/docs/card-pictures/maps-and-places/location-picker-card-picture'
      )
    ).LocationPickerCardPicture
  },
  async '/components/section-list'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/section-list-card-picture'
      )
    ).SectionListCardPicture
  },
  async '/components/pill-pack'() {
    return (await import('@/docs/card-pictures/play/pill-pack-card-picture'))
      .PillPackCardPicture
  },
  async '/components/body-map'() {
    return (await import('@/docs/card-pictures/choices/body-map-card-picture'))
      .BodyMapCardPicture
  },
  async '/components/radio-tuner'() {
    return (
      await import('@/docs/card-pictures/sliders/radio-tuner-card-picture')
    ).RadioTunerCardPicture
  },
  async '/components/floor-plan'() {
    return (
      await import(
        '@/docs/card-pictures/maps-and-places/floor-plan-card-picture'
      )
    ).FloorPlanCardPicture
  },
  async '/components/breath-pacer'() {
    return (await import('@/docs/card-pictures/play/breath-pacer-card-picture'))
      .BreathPacerCardPicture
  },
  async '/components/candle-timer'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/candle-timer-card-picture'
      )
    ).CandleTimerCardPicture
  },
  async '/components/waiting-shutter'() {
    return (
      await import('@/docs/card-pictures/play/waiting-shutter-card-picture')
    ).WaitingShutterCardPicture
  },
  async '/components/developing-photo'() {
    return (
      await import('@/docs/card-pictures/play/developing-photo-card-picture')
    ).DevelopingPhotoCardPicture
  },
  async '/components/sticker-peel'() {
    return (await import('@/docs/card-pictures/play/sticker-peel-card-picture'))
      .StickerPeelCardPicture
  },
  async '/components/choice-card'() {
    return (
      await import('@/docs/card-pictures/choices/choice-card-card-picture')
    ).ChoiceCardCardPicture
  },
  async '/components/password-field'() {
    return (
      await import('@/docs/card-pictures/fields/password-field-card-picture')
    ).PasswordFieldCardPicture
  },
  async '/components/cascade-picker'() {
    return (
      await import('@/docs/card-pictures/choices/cascade-picker-card-picture')
    ).CascadePickerCardPicture
  },
  async '/components/category-tree'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/category-tree-card-picture'
      )
    ).CategoryTreeCardPicture
  },
  async '/components/emoji-picker'() {
    return (
      await import('@/docs/card-pictures/choices/emoji-picker-card-picture')
    ).EmojiPickerCardPicture
  },
  async '/components/week-strip'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/week-strip-card-picture'
      )
    ).WeekStripCardPicture
  },
  async '/components/image-cropper'() {
    return (
      await import('@/docs/card-pictures/media/image-cropper-card-picture')
    ).ImageCropperCardPicture
  },
  async '/components/story-viewer'() {
    return (
      await import('@/docs/card-pictures/media/story-viewer-card-picture')
    ).StoryViewerCardPicture
  },
  async '/components/masonry'() {
    return (await import('@/docs/card-pictures/layout/masonry-card-picture'))
      .MasonryCardPicture
  },
  async '/components/expanding-card'() {
    return (
      await import('@/docs/card-pictures/overlays/expanding-card-card-picture')
    ).ExpandingCardCardPicture
  },
  async '/components/share-sheet'() {
    return (
      await import('@/docs/card-pictures/overlays/share-sheet-card-picture')
    ).ShareSheetCardPicture
  },
  async '/components/selection-bar'() {
    return (
      await import('@/docs/card-pictures/buttons/selection-bar-card-picture')
    ).SelectionBarCardPicture
  },
  async '/components/drop-to-add'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/drop-to-add-card-picture'
      )
    ).DropToAddCardPicture
  },
  async '/components/reorder-list'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/reorder-list-card-picture'
      )
    ).ReorderListCardPicture
  },
  async '/components/streak-map'() {
    return (await import('@/docs/card-pictures/charts/streak-map-card-picture'))
      .StreakMapCardPicture
  },
  async '/components/day-agenda'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/day-agenda-card-picture'
      )
    ).DayAgendaCardPicture
  },
  async '/components/task-to-hour'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/task-to-hour-card-picture'
      )
    ).TaskToHourCardPicture
  },
  async '/components/tape-measure'() {
    return (
      await import('@/docs/card-pictures/sliders/tape-measure-card-picture')
    ).TapeMeasureCardPicture
  },
  async '/components/day-ring'() {
    return (
      await import('@/docs/card-pictures/dates-and-times/day-ring-card-picture')
    ).DayRingCardPicture
  },
  async '/components/seat-map'() {
    return (
      await import('@/docs/card-pictures/maps-and-places/seat-map-card-picture')
    ).SeatMapCardPicture
  },
  async '/components/thumb-menu'() {
    return (
      await import('@/docs/card-pictures/buttons/thumb-menu-card-picture')
    ).ThumbMenuCardPicture
  },
  async '/components/offline-outbox'() {
    return (
      await import('@/docs/card-pictures/feedback/offline-outbox-card-picture')
    ).OfflineOutboxCardPicture
  },
  async '/components/download-list'() {
    return (
      await import('@/docs/card-pictures/feedback/download-list-card-picture')
    ).DownloadListCardPicture
  },
  async '/components/rate-app'() {
    return (await import('@/docs/card-pictures/feedback/rate-app-card-picture'))
      .RateAppCardPicture
  },
  async '/components/permission-preview'() {
    return (
      await import(
        '@/docs/card-pictures/feedback/permission-preview-card-picture'
      )
    ).PermissionPreviewCardPicture
  },
  async '/components/sort-deck'() {
    return (await import('@/docs/card-pictures/play/sort-deck-card-picture'))
      .SortDeckCardPicture
  },
  async '/components/toss-bin'() {
    return (await import('@/docs/card-pictures/play/toss-bin-card-picture'))
      .TossBinCardPicture
  },
  async '/components/receipt-printer'() {
    return (
      await import('@/docs/card-pictures/play/receipt-printer-card-picture')
    ).ReceiptPrinterCardPicture
  },
  async '/components/photo-pile'() {
    return (await import('@/docs/card-pictures/play/photo-pile-card-picture'))
      .PhotoPileCardPicture
  },
  async '/components/journey-line'() {
    return (
      await import(
        '@/docs/card-pictures/maps-and-places/journey-line-card-picture'
      )
    ).JourneyLineCardPicture
  },
  async '/components/voice-note'() {
    return (await import('@/docs/card-pictures/chat/voice-note-card-picture'))
      .VoiceNoteCardPicture
  },
  async '/components/memory-shelf'() {
    return (await import('@/docs/card-pictures/ai/memory-shelf-card-picture'))
      .MemoryShelfCardPicture
  },
  async '/components/dial'() {
    return (await import('@/docs/card-pictures/sliders/dial-card-picture'))
      .DialCardPicture
  },
  async '/components/shutter-wheel'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/shutter-wheel-card-picture'
      )
    ).ShutterWheelCardPicture
  },
  async '/components/mood-slider'() {
    return (
      await import('@/docs/card-pictures/sliders/mood-slider-card-picture')
    ).MoodSliderCardPicture
  },
  async '/components/bill-splitter'() {
    return (
      await import('@/docs/card-pictures/shop/bill-splitter-card-picture')
    ).BillSplitterCardPicture
  },
  async '/components/time-zone-ribbon'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/time-zone-ribbon-card-picture'
      )
    ).TimeZoneRibbonCardPicture
  },
  async '/components/price-tug'() {
    return (await import('@/docs/card-pictures/sliders/price-tug-card-picture'))
      .PriceTugCardPicture
  },
  async '/components/weighing-scale'() {
    return (
      await import('@/docs/card-pictures/play/weighing-scale-card-picture')
    ).WeighingScaleCardPicture
  },
  async '/components/teleprompter'() {
    return (
      await import('@/docs/card-pictures/media/teleprompter-card-picture')
    ).TeleprompterCardPicture
  },
  async '/components/moon-dial'() {
    return (
      await import(
        '@/docs/card-pictures/dates-and-times/moon-dial-card-picture'
      )
    ).MoonDialCardPicture
  },
  async '/components/undo-button'() {
    return (
      await import('@/docs/card-pictures/buttons/undo-button-card-picture')
    ).UndoButtonCardPicture
  },
  async '/components/live-pill'() {
    return (
      await import('@/docs/card-pictures/feedback/live-pill-card-picture')
    ).LivePillCardPicture
  },
  async '/components/card-wallet'() {
    return (await import('@/docs/card-pictures/play/card-wallet-card-picture'))
      .CardWalletCardPicture
  },
  async '/components/tear-ticket'() {
    return (await import('@/docs/card-pictures/play/tear-ticket-card-picture'))
      .TearTicketCardPicture
  },
  async '/components/passport-stamps'() {
    return (
      await import('@/docs/card-pictures/play/passport-stamps-card-picture')
    ).PassportStampsCardPicture
  },
  async '/components/scratch-card'() {
    return (await import('@/docs/card-pictures/play/scratch-card-card-picture'))
      .ScratchCardCardPicture
  },
  async '/components/envelope'() {
    return (await import('@/docs/card-pictures/play/envelope-card-picture'))
      .EnvelopeCardPicture
  },
  async '/components/habit-garden'() {
    return (await import('@/docs/card-pictures/play/habit-garden-card-picture'))
      .HabitGardenCardPicture
  },
  async '/components/peek'() {
    return (await import('@/docs/card-pictures/overlays/peek-card-picture'))
      .PeekCardPicture
  },
  async '/components/savings-jar'() {
    return (await import('@/docs/card-pictures/play/savings-jar-card-picture'))
      .SavingsJarCardPicture
  },
  async '/components/sun-path'() {
    return (
      await import('@/docs/card-pictures/maps-and-places/sun-path-card-picture')
    ).SunPathCardPicture
  },
  async '/components/tide-chart'() {
    return (await import('@/docs/card-pictures/charts/tide-chart-card-picture'))
      .TideChartCardPicture
  },
  async '/components/punch-card'() {
    return (await import('@/docs/card-pictures/play/punch-card-card-picture'))
      .PunchCardCardPicture
  },
  async '/components/departure-board'() {
    return (
      await import('@/docs/card-pictures/motion/departure-board-card-picture')
    ).DepartureBoardCardPicture
  },
  async '/components/approval-card'() {
    return (await import('@/docs/card-pictures/ai/approval-card-card-picture'))
      .ApprovalCardCardPicture
  },
  async '/components/thinking-trail'() {
    return (await import('@/docs/card-pictures/ai/thinking-trail-card-picture'))
      .ThinkingTrailCardPicture
  },
  async '/components/voice-orb'() {
    return (await import('@/docs/card-pictures/ai/voice-orb-card-picture'))
      .VoiceOrbCardPicture
  },
  async '/components/one-line'() {
    return (await import('@/docs/card-pictures/ai/one-line-card-picture'))
      .OneLineCardPicture
  },
  async '/components/sand-plate'() {
    return (await import('@/docs/card-pictures/ai/sand-plate-card-picture'))
      .SandPlateCardPicture
  },
  async '/components/compass-field'() {
    return (await import('@/docs/card-pictures/ai/compass-field-card-picture'))
      .CompassFieldCardPicture
  },
  async '/components/flock'() {
    return (await import('@/docs/card-pictures/ai/flock-card-picture'))
      .FlockCardPicture
  },
  async '/components/mercury'() {
    return (await import('@/docs/card-pictures/ai/mercury-card-picture'))
      .MercuryCardPicture
  },
  async '/components/eclipse'() {
    return (await import('@/docs/card-pictures/ai/eclipse-card-picture'))
      .EclipseCardPicture
  },
  async '/components/folded-paper'() {
    return (await import('@/docs/card-pictures/ai/folded-paper-card-picture'))
      .FoldedPaperCardPicture
  },
  async '/components/listener'() {
    return (await import('@/docs/card-pictures/ai/listener-card-picture'))
      .ListenerCardPicture
  },
  async '/components/source-peek'() {
    return (await import('@/docs/card-pictures/ai/source-peek-card-picture'))
      .SourcePeekCardPicture
  },
  async '/components/confidence-text'() {
    return (
      await import('@/docs/card-pictures/ai/confidence-text-card-picture')
    ).ConfidenceTextCardPicture
  },
  async '/components/floating-button'() {
    return (
      await import('@/docs/card-pictures/buttons/floating-button-card-picture')
    ).FloatingButtonCardPicture
  },
  async '/components/form'() {
    return (await import('@/docs/card-pictures/fields/form-card-picture'))
      .FormCardPicture
  },
  async '/components/gradient-picker'() {
    return (
      await import('@/docs/card-pictures/choices/gradient-picker-card-picture')
    ).GradientPickerCardPicture
  },
  async '/components/header-navigation'() {
    return (
      await import(
        '@/docs/card-pictures/navigation/header-navigation-card-picture'
      )
    ).HeaderNavigationCardPicture
  },
  async '/components/hint'() {
    return (await import('@/docs/card-pictures/overlays/hint-card-picture'))
      .HintCardPicture
  },
  async '/components/hover-card'() {
    return (
      await import('@/docs/card-pictures/overlays/hover-card-card-picture')
    ).HoverCardCardPicture
  },
  async '/components/icon'() {
    return (await import('@/docs/card-pictures/icons/icon-card-picture'))
      .IconCardPicture
  },
  async '/components/illustrations'() {
    return (
      await import(
        '@/docs/card-pictures/illustrations/illustration-card-picture'
      )
    ).IllustrationCardPicture
  },
  async '/components/image-comparison'() {
    return (
      await import('@/docs/card-pictures/media/image-comparison-card-picture')
    ).ImageComparisonCardPicture
  },
  async '/components/image-picker'() {
    return (
      await import('@/docs/card-pictures/media/image-picker-card-picture')
    ).ImagePickerCardPicture
  },
  async '/components/image-viewer'() {
    return (
      await import('@/docs/card-pictures/media/image-viewer-card-picture')
    ).ImageViewerCardPicture
  },
  async '/components/index-bar'() {
    return (
      await import('@/docs/card-pictures/navigation/index-bar-card-picture')
    ).IndexBarCardPicture
  },
  async '/components/inline-cta'() {
    return (await import('@/docs/card-pictures/layout/inline-cta-card-picture'))
      .InlineCtaCardPicture
  },
  async '/components/input-group'() {
    return (
      await import('@/docs/card-pictures/fields/input-group-card-picture')
    ).InputGroupCardPicture
  },
  async '/components/input-otp'() {
    return (await import('@/docs/card-pictures/fields/input-otp-card-picture'))
      .InputOtpCardPicture
  },
  async '/components/item'() {
    return (
      await import('@/docs/card-pictures/lists-and-tables/item-card-picture')
    ).ItemCardPicture
  },
  async '/components/kbd'() {
    return (
      await import('@/docs/card-pictures/words-and-labels/kbd-card-picture')
    ).KbdCardPicture
  },
  async '/components/label'() {
    return (await import('@/docs/card-pictures/fields/label-card-picture'))
      .LabelCardPicture
  },
  async '/components/list-footer'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/list-footer-card-picture'
      )
    ).ListFooterCardPicture
  },
  async '/components/marker'() {
    return (
      await import('@/docs/card-pictures/words-and-labels/marker-card-picture')
    ).MarkerCardPicture
  },
  async '/components/marquee'() {
    return (await import('@/docs/card-pictures/motion/marquee-card-picture'))
      .MarqueeCardPicture
  },
  async '/components/masked-field'() {
    return (
      await import('@/docs/card-pictures/fields/masked-field-card-picture')
    ).MaskedFieldCardPicture
  },
  async '/components/menu-button'() {
    return (
      await import('@/docs/card-pictures/navigation/menu-button-card-picture')
    ).MenuButtonCardPicture
  },
  async '/components/menubar'() {
    return (
      await import('@/docs/card-pictures/navigation/menubar-card-picture')
    ).MenubarCardPicture
  },
  async '/components/message'() {
    return (await import('@/docs/card-pictures/chat/message-card-picture'))
      .MessageCardPicture
  },
  async '/components/message-scroller'() {
    return (
      await import('@/docs/card-pictures/chat/message-scroller-card-picture')
    ).MessageScrollerCardPicture
  },
  async '/components/metric'() {
    return (await import('@/docs/card-pictures/charts/metric-card-picture'))
      .MetricCardPicture
  },
  async '/components/mobile-app-store-buttons'() {
    return (
      await import(
        '@/docs/card-pictures/buttons/mobile-app-store-button-card-picture'
      )
    ).MobileAppStoreButtonCardPicture
  },
  async '/components/native-select'() {
    return (
      await import('@/docs/card-pictures/choices/native-select-card-picture')
    ).NativeSelectCardPicture
  },
  async '/components/nav-bar'() {
    return (
      await import('@/docs/card-pictures/navigation/nav-bar-card-picture')
    ).NavBarCardPicture
  },
  async '/components/navigation-menu'() {
    return (
      await import(
        '@/docs/card-pictures/navigation/navigation-menu-card-picture'
      )
    ).NavigationMenuCardPicture
  },
  async '/components/notice-bar'() {
    return (
      await import('@/docs/card-pictures/feedback/notice-bar-card-picture')
    ).NoticeBarCardPicture
  },
  async '/components/number-keypad'() {
    return (
      await import('@/docs/card-pictures/fields/number-keypad-card-picture')
    ).NumberKeypadCardPicture
  },
  async '/components/number-ticker'() {
    return (
      await import('@/docs/card-pictures/motion/number-ticker-card-picture')
    ).NumberTickerCardPicture
  },
  async '/components/page-header'() {
    return (
      await import('@/docs/card-pictures/navigation/page-header-card-picture')
    ).PageHeaderCardPicture
  },
  async '/components/pagination'() {
    return (
      await import('@/docs/card-pictures/navigation/pagination-card-picture')
    ).PaginationCardPicture
  },
  async '/components/pie-chart'() {
    return (await import('@/docs/card-pictures/charts/pie-chart-card-picture'))
      .PieChartCardPicture
  },
  async '/components/play-button'() {
    return (await import('@/docs/card-pictures/media/play-button-card-picture'))
      .PlayButtonCardPicture
  },
  async '/components/popover'() {
    return (await import('@/docs/card-pictures/overlays/popover-card-picture'))
      .PopoverCardPicture
  },
  async '/components/progress'() {
    return (await import('@/docs/card-pictures/feedback/progress-card-picture'))
      .ProgressCardPicture
  },
  async '/components/progress-steps'() {
    return (
      await import(
        '@/docs/card-pictures/navigation/progress-steps-card-picture'
      )
    ).ProgressStepsCardPicture
  },
  async '/components/pull-to-refresh'() {
    return (
      await import('@/docs/card-pictures/feedback/pull-to-refresh-card-picture')
    ).PullToRefreshCardPicture
  },
  async '/components/qr-code'() {
    return (await import('@/docs/card-pictures/media/qr-code-card-picture'))
      .QrCodeCardPicture
  },
  async '/components/ripple-code'() {
    return (
      await import(
        '@/docs/card-pictures/words-and-labels/ripple-code-card-picture'
      )
    ).RippleCodeSample
  },
  async '/components/questionnaire'() {
    return (
      await import('@/docs/card-pictures/choices/questionnaire-card-picture')
    ).QuestionnaireCardPicture
  },
  async '/components/radar-chart'() {
    return (
      await import('@/docs/card-pictures/charts/radar-chart-card-picture')
    ).RadarChartCardPicture
  },
  async '/components/radio-group'() {
    return (
      await import('@/docs/card-pictures/choices/radio-group-card-picture')
    ).RadioGroupCardPicture
  },
  async '/components/rating'() {
    return (await import('@/docs/card-pictures/choices/rating-card-picture'))
      .RatingCardPicture
  },
  async '/components/resizable'() {
    return (await import('@/docs/card-pictures/layout/resizable-card-picture'))
      .ResizableCardPicture
  },
  async '/components/scroll-area'() {
    return (
      await import('@/docs/card-pictures/layout/scroll-area-card-picture')
    ).ScrollAreaCardPicture
  },
  async '/components/search-bar'() {
    return (await import('@/docs/card-pictures/fields/search-bar-card-picture'))
      .SearchBarCardPicture
  },
  async '/components/section-footer'() {
    return (
      await import('@/docs/card-pictures/layout/section-footer-card-picture')
    ).SectionFooterCardPicture
  },
  async '/components/section-header'() {
    return (
      await import('@/docs/card-pictures/layout/section-header-card-picture')
    ).SectionHeaderCardPicture
  },
  async '/components/select'() {
    return (await import('@/docs/card-pictures/choices/select-card-picture'))
      .SelectCardPicture
  },
  async '/components/separator'() {
    return (await import('@/docs/card-pictures/layout/separator-card-picture'))
      .SeparatorCardPicture
  },
  async '/components/sheet'() {
    return (await import('@/docs/card-pictures/overlays/sheet-card-picture'))
      .SheetCardPicture
  },
  async '/components/step-tray'() {
    return (
      await import('@/docs/card-pictures/overlays/step-tray-card-picture')
    ).StepTrayCardPicture
  },
  async '/components/show-more'() {
    return (
      await import(
        '@/docs/card-pictures/words-and-labels/show-more-card-picture'
      )
    ).ShowMoreCardPicture
  },
  async '/components/shimmer-text'() {
    return (
      await import('@/docs/card-pictures/motion/shimmer-text-card-picture')
    ).ShimmerTextCardPicture
  },
  async '/components/sidebar'() {
    return (
      await import('@/docs/card-pictures/navigation/sidebar-card-picture')
    ).SidebarCardPicture
  },
  async '/components/account-switcher'() {
    return (
      await import('@/docs/card-pictures/people/account-switcher-card-picture')
    ).AccountSwitcherCardPicture
  },
  async '/components/sign-in-screen'() {
    return (
      await import('@/docs/card-pictures/screens/sign-in-screen-card-picture')
    ).SignInScreenCardPicture
  },
  async '/components/sign-up-screen'() {
    return (
      await import('@/docs/card-pictures/screens/sign-up-screen-card-picture')
    ).SignUpScreenCardPicture
  },
  async '/components/forgot-password-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/forgot-password-screen-card-picture'
      )
    ).ForgotPasswordScreenCardPicture
  },
  async '/components/email-code-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/email-code-screen-card-picture'
      )
    ).EmailCodeScreenCardPicture
  },
  async '/components/new-password-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/new-password-screen-card-picture'
      )
    ).NewPasswordScreenCardPicture
  },
  async '/components/check-email-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/check-email-screen-card-picture'
      )
    ).CheckEmailScreenCardPicture
  },
  async '/components/unlock-screen'() {
    return (
      await import('@/docs/card-pictures/screens/unlock-screen-card-picture')
    ).UnlockScreenCardPicture
  },
  async '/components/paywall-screen'() {
    return (
      await import('@/docs/card-pictures/screens/paywall-screen-card-picture')
    ).PaywallScreenCardPicture
  },
  async '/components/whats-new-screen'() {
    return (
      await import('@/docs/card-pictures/screens/whats-new-screen-card-picture')
    ).WhatsNewScreenCardPicture
  },
  async '/components/article-screen'() {
    return (
      await import('@/docs/card-pictures/screens/article-screen-card-picture')
    ).ArticleScreenCardPicture
  },
  async '/components/help-screen'() {
    return (
      await import('@/docs/card-pictures/screens/help-screen-card-picture')
    ).HelpScreenCardPicture
  },
  async '/components/legal-screen'() {
    return (
      await import('@/docs/card-pictures/screens/legal-screen-card-picture')
    ).LegalScreenCardPicture
  },
  async '/components/delete-account-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/delete-account-screen-card-picture'
      )
    ).DeleteAccountScreenCardPicture
  },
  async '/components/welcome-screen'() {
    return (
      await import('@/docs/card-pictures/screens/welcome-screen-card-picture')
    ).WelcomeScreenCardPicture
  },
  async '/components/questions-screen'() {
    return (
      await import('@/docs/card-pictures/screens/questions-screen-card-picture')
    ).QuestionsScreenCardPicture
  },
  async '/components/ask-permission-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/ask-permission-screen-card-picture'
      )
    ).AskPermissionScreenCardPicture
  },
  async '/components/settings-screen'() {
    return (
      await import('@/docs/card-pictures/screens/settings-screen-card-picture')
    ).SettingsScreenCardPicture
  },
  async '/components/profile-screen'() {
    return (
      await import('@/docs/card-pictures/screens/profile-screen-card-picture')
    ).ProfileScreenCardPicture
  },
  async '/components/edit-profile-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/edit-profile-screen-card-picture'
      )
    ).EditProfileScreenCardPicture
  },
  async '/components/invite-screen'() {
    return (
      await import('@/docs/card-pictures/screens/invite-screen-card-picture')
    ).InviteScreenCardPicture
  },
  async '/components/feedback-screen'() {
    return (
      await import('@/docs/card-pictures/screens/feedback-screen-card-picture')
    ).FeedbackScreenCardPicture
  },
  async '/components/identity-check-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/identity-check-screen-card-picture'
      )
    ).IdentityCheckScreenCardPicture
  },
  async '/components/dashboard-screen'() {
    return (
      await import('@/docs/card-pictures/screens/dashboard-screen-card-picture')
    ).DashboardScreenCardPicture
  },
  async '/components/search-screen'() {
    return (
      await import('@/docs/card-pictures/screens/search-screen-card-picture')
    ).SearchScreenCardPicture
  },
  async '/components/inbox-screen'() {
    return (
      await import('@/docs/card-pictures/screens/inbox-screen-card-picture')
    ).InboxScreenCardPicture
  },
  async '/components/conversation-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/conversation-screen-card-picture'
      )
    ).ConversationScreenCardPicture
  },
  async '/components/incoming-call-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/incoming-call-screen-card-picture'
      )
    ).IncomingCallScreenCardPicture
  },
  async '/components/call-screen'() {
    return (
      await import('@/docs/card-pictures/screens/call-screen-card-picture')
    ).CallScreenCardPicture
  },
  async '/components/cart-screen'() {
    return (
      await import('@/docs/card-pictures/screens/cart-screen-card-picture')
    ).CartScreenCardPicture
  },
  async '/components/checkout-screen'() {
    return (
      await import('@/docs/card-pictures/screens/checkout-screen-card-picture')
    ).CheckoutScreenCardPicture
  },
  async '/components/order-tracking-screen'() {
    return (
      await import(
        '@/docs/card-pictures/screens/order-tracking-screen-card-picture'
      )
    ).OrderTrackingScreenCardPicture
  },
  async '/components/success-screen'() {
    return (
      await import('@/docs/card-pictures/screens/success-screen-card-picture')
    ).SuccessScreenCardPicture
  },
  async '/components/problem-screen'() {
    return (
      await import('@/docs/card-pictures/screens/problem-screen-card-picture')
    ).ProblemScreenCardPicture
  },
  async '/components/signature-pad'() {
    return (
      await import('@/docs/card-pictures/fields/signature-pad-card-picture')
    ).SignaturePadCardPicture
  },
  async '/components/skeleton'() {
    return (await import('@/docs/card-pictures/feedback/skeleton-card-picture'))
      .SkeletonCardPicture
  },
  async '/components/slider'() {
    return (await import('@/docs/card-pictures/sliders/slider-card-picture'))
      .SliderCardPicture
  },
  async '/components/social-button'() {
    return (
      await import('@/docs/card-pictures/buttons/social-button-card-picture')
    ).SocialButtonCardPicture
  },
  async '/components/data-table'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/data-table-card-picture'
      )
    ).DataTableCardPicture
  },
  async '/components/speed-dial'() {
    return (
      await import('@/docs/card-pictures/buttons/speed-dial-card-picture')
    ).SpeedDialCardPicture
  },
  async '/components/spinner'() {
    return (await import('@/docs/card-pictures/feedback/spinner-card-picture'))
      .SpinnerCardPicture
  },
  async '/components/stepper'() {
    return (
      await import('@/docs/card-pictures/navigation/stepper-card-picture')
    ).StepperCardPicture
  },
  async '/components/swipe-action'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/swipe-action-card-picture'
      )
    ).SwipeActionCardPicture
  },
  async '/components/switch'() {
    return (await import('@/docs/card-pictures/choices/switch-card-picture'))
      .SwitchCardPicture
  },
  async '/components/tab-bar'() {
    return (
      await import('@/docs/card-pictures/navigation/tab-bar-card-picture')
    ).TabBarCardPicture
  },
  async '/components/table'() {
    return (
      await import('@/docs/card-pictures/lists-and-tables/table-card-picture')
    ).TableCardPicture
  },
  async '/components/tabs'() {
    return (await import('@/docs/card-pictures/navigation/tabs-card-picture'))
      .TabsCardPicture
  },
  async '/components/tag'() {
    return (
      await import('@/docs/card-pictures/words-and-labels/tag-card-picture')
    ).TagCardPicture
  },
  async '/components/tags-input'() {
    return (await import('@/docs/card-pictures/fields/tags-input-card-picture'))
      .TagsInputCardPicture
  },
  async '/components/text-editors'() {
    return (
      await import('@/docs/card-pictures/fields/text-editors-card-picture')
    ).TextEditorsCardPicture
  },
  async '/components/text-field'() {
    return (await import('@/docs/card-pictures/fields/text-field-card-picture'))
      .TextFieldCardPicture
  },
  async '/components/textarea'() {
    return (await import('@/docs/card-pictures/fields/textarea-card-picture'))
      .TextareaCardPicture
  },
  async '/components/theme-toggle'() {
    return (
      await import('@/docs/card-pictures/theme/theme-toggle-card-picture')
    ).ThemeToggleCardPicture
  },
  async '/components/timeline'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/timeline-card-picture'
      )
    ).TimelineCardPicture
  },
  async '/components/toast'() {
    return (await import('@/docs/card-pictures/feedback/toast-card-picture'))
      .ToastCardPicture
  },
  async '/components/toggle'() {
    return (await import('@/docs/card-pictures/choices/toggle-card-picture'))
      .ToggleCardPicture
  },
  async '/components/toggle-group'() {
    return (
      await import('@/docs/card-pictures/choices/toggle-group-card-picture')
    ).ToggleGroupCardPicture
  },
  async '/components/tooltip'() {
    return (await import('@/docs/card-pictures/overlays/tooltip-card-picture'))
      .TooltipCardPicture
  },
  async '/components/trace'() {
    return (await import('@/docs/card-pictures/ai/trace-card-picture'))
      .TraceCardPicture
  },
  async '/components/tree-view'() {
    return (
      await import(
        '@/docs/card-pictures/lists-and-tables/tree-view-card-picture'
      )
    ).TreeViewCardPicture
  },
  async '/components/typewriter'() {
    return (await import('@/docs/card-pictures/motion/typewriter-card-picture'))
      .TypewriterCardPicture
  },
  async '/components/utility-buttons'() {
    return (
      await import('@/docs/card-pictures/buttons/utility-buttons-card-picture')
    ).UtilityButtonsCardPicture
  },
  async '/components/video-player'() {
    return (
      await import('@/docs/card-pictures/media/video-player-card-picture')
    ).VideoPlayerCardPicture
  },
  async '/components/wheel-picker'() {
    return (
      await import('@/docs/card-pictures/sliders/wheel-picker-card-picture')
    ).WheelPickerCardPicture
  },
}
