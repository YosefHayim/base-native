import type { ComponentType } from 'react'

import type { CatalogueHref } from './component-groups'

type LoadCardPicture = () => Promise<ComponentType>

// Each card picture is a file of its own, so a page loads only the ones it shows.
export const sampleLoaders: Record<CatalogueHref, LoadCardPicture> = {
  async '/components/accordion'() {
    return (await import('./card-pictures/accordion-card-picture'))
      .AccordionCardPicture
  },
  async '/components/action-sheet'() {
    return (await import('./card-pictures/action-sheet-card-picture'))
      .ActionSheetCardPicture
  },
  async '/components/activity-feed'() {
    return (await import('./card-pictures/activity-feed-card-picture'))
      .ActivityFeedCardPicture
  },
  async '/components/activity-gauge'() {
    return (await import('./card-pictures/activity-gauge-card-picture'))
      .ActivityGaugeCardPicture
  },
  async '/components/alert'() {
    return (await import('./card-pictures/alert-card-picture')).AlertCardPicture
  },
  async '/components/alert-dialog'() {
    return (await import('./card-pictures/alert-dialog-card-picture'))
      .AlertDialogCardPicture
  },
  async '/components/app-bar'() {
    return (await import('./card-pictures/app-bar-card-picture'))
      .AppBarCardPicture
  },
  async '/components/aspect-ratio'() {
    return (await import('./card-pictures/aspect-ratio-card-picture'))
      .AspectRatioCardPicture
  },
  async '/components/attachment'() {
    return (await import('./card-pictures/attachment-card-picture'))
      .AttachmentCardPicture
  },
  async '/components/avatar'() {
    return (await import('./card-pictures/avatar-card-picture'))
      .AvatarCardPicture
  },
  async '/components/background-pattern'() {
    return (await import('./card-pictures/background-pattern-card-picture'))
      .BackgroundPatternCardPicture
  },
  async '/components/badge'() {
    return (await import('./card-pictures/badge-card-picture')).BadgeCardPicture
  },
  async '/components/badge-link'() {
    return (await import('./card-pictures/badge-link-card-picture'))
      .BadgeLinkCardPicture
  },
  async '/components/brand-icon'() {
    return (await import('./card-pictures/brand-icon-card-picture'))
      .BrandIconCardPicture
  },
  async '/components/breadcrumb'() {
    return (await import('./card-pictures/breadcrumb-card-picture'))
      .BreadcrumbCardPicture
  },
  async '/components/text-link'() {
    return (await import('./card-pictures/text-link-card-picture'))
      .TextLinkCardPicture
  },
  async '/components/bubble'() {
    return (await import('./card-pictures/bubble-card-picture'))
      .BubbleCardPicture
  },
  async '/components/button'() {
    return (await import('./card-pictures/button-card-picture'))
      .ButtonCardPicture
  },
  async '/components/button-group'() {
    return (await import('./card-pictures/button-group-card-picture'))
      .ButtonGroupCardPicture
  },
  async '/components/calendar'() {
    return (await import('./card-pictures/calendar-card-picture'))
      .CalendarCardPicture
  },
  async '/components/card'() {
    return (await import('./card-pictures/card-card-picture')).CardCardPicture
  },
  async '/components/profile-header'() {
    return (await import('./card-pictures/profile-header-card-picture'))
      .ProfileHeaderCardPicture
  },
  async '/components/carousel'() {
    return (await import('./card-pictures/carousel-card-picture'))
      .CarouselCardPicture
  },
  async '/components/deep-carousel'() {
    return (await import('./card-pictures/deep-carousel-card-picture'))
      .DeepCarouselCardPicture
  },
  async '/components/chart'() {
    return (await import('./card-pictures/chart-card-picture')).ChartCardPicture
  },
  async '/components/chat-input'() {
    return (await import('./card-pictures/chat-input-card-picture'))
      .ChatInputCardPicture
  },
  async '/components/checkbox'() {
    return (await import('./card-pictures/checkbox-card-picture'))
      .CheckboxCardPicture
  },
  async '/components/code-block'() {
    return (await import('./card-pictures/code-block-card-picture'))
      .CodeBlockCardPicture
  },
  async '/components/collapsible'() {
    return (await import('./card-pictures/collapsible-card-picture'))
      .CollapsibleCardPicture
  },
  async '/components/color-picker'() {
    return (await import('./card-pictures/color-picker-card-picture'))
      .ColorPickerCardPicture
  },
  async '/components/combobox'() {
    return (await import('./card-pictures/combobox-card-picture'))
      .ComboboxCardPicture
  },
  async '/components/command'() {
    return (await import('./card-pictures/command-card-picture'))
      .CommandCardPicture
  },
  async '/components/confetti'() {
    return (await import('./card-pictures/confetti-card-picture'))
      .ConfettiCardPicture
  },
  async '/components/confirm-slider'() {
    return (await import('./card-pictures/confirm-slider-card-picture'))
      .ConfirmSliderCardPicture
  },
  async '/components/context-menu'() {
    return (await import('./card-pictures/context-menu-card-picture'))
      .ContextMenuCardPicture
  },
  async '/components/copy-button'() {
    return (await import('./card-pictures/copy-button-card-picture'))
      .CopyButtonCardPicture
  },
  async '/components/countdown'() {
    return (await import('./card-pictures/countdown-card-picture'))
      .CountdownCardPicture
  },
  async '/components/credit-card'() {
    return (await import('./card-pictures/credit-card-card-picture'))
      .CreditCardCardPicture
  },
  async '/components/date-picker'() {
    return (await import('./card-pictures/date-picker-card-picture'))
      .DatePickerCardPicture
  },
  async '/components/dialog'() {
    return (await import('./card-pictures/dialog-card-picture'))
      .DialogCardPicture
  },
  async '/components/direction'() {
    return (await import('./card-pictures/direction-card-picture'))
      .DirectionCardPicture
  },
  async '/components/dot'() {
    return (await import('./card-pictures/dot-card-picture')).DotCardPicture
  },
  async '/components/dropdown-menu'() {
    return (await import('./card-pictures/dropdown-menu-card-picture'))
      .DropdownMenuCardPicture
  },
  async '/components/empty'() {
    return (await import('./card-pictures/empty-card-picture')).EmptyCardPicture
  },
  async '/components/entrance'() {
    return (await import('./card-pictures/entrance-card-picture'))
      .EntranceCardPicture
  },
  async '/components/feature-tour'() {
    return (await import('./card-pictures/feature-tour-card-picture'))
      .FeatureTourCardPicture
  },
  async '/components/featured-icon'() {
    return (await import('./card-pictures/featured-icon-card-picture'))
      .FeaturedIconCardPicture
  },
  async '/components/field'() {
    return (await import('./card-pictures/field-card-picture')).FieldCardPicture
  },
  async '/components/file-icon'() {
    return (await import('./card-pictures/file-icon-card-picture'))
      .FileIconCardPicture
  },
  async '/components/file-upload'() {
    return (await import('./card-pictures/file-upload-card-picture'))
      .FileUploadCardPicture
  },
  async '/components/filter-bar'() {
    return (await import('./card-pictures/filter-bar-card-picture'))
      .FilterBarCardPicture
  },
  async '/components/flag'() {
    return (await import('./card-pictures/flag-card-picture')).FlagCardPicture
  },
  async '/components/flip-card'() {
    return (await import('./card-pictures/flip-card-card-picture'))
      .FlipCardCardPicture
  },
  async '/components/markdown'() {
    return (await import('./card-pictures/markdown-card-picture'))
      .MarkdownCardPicture
  },
  async '/components/streaming-text'() {
    return (await import('./card-pictures/streaming-text-card-picture'))
      .StreamingTextCardPicture
  },
  async '/components/prompt-suggestions'() {
    return (await import('./card-pictures/prompt-suggestions-card-picture'))
      .PromptSuggestionsCardPicture
  },
  async '/components/reply-actions'() {
    return (await import('./card-pictures/reply-actions-card-picture'))
      .ReplyActionsCardPicture
  },
  async '/components/typing-dots'() {
    return (await import('./card-pictures/typing-dots-card-picture'))
      .TypingDotsCardPicture
  },
  async '/components/reaction-picker'() {
    return (await import('./card-pictures/reaction-picker-card-picture'))
      .ReactionPickerCardPicture
  },
  async '/components/swipe-reply'() {
    return (await import('./card-pictures/swipe-reply-card-picture'))
      .SwipeReplyCardPicture
  },
  async '/components/mention-input'() {
    return (await import('./card-pictures/mention-input-card-picture'))
      .MentionInputCardPicture
  },
  async '/components/dictation-button'() {
    return (await import('./card-pictures/dictation-button-card-picture'))
      .DictationButtonCardPicture
  },
  async '/components/link-preview'() {
    return (await import('./card-pictures/link-preview-card-picture'))
      .LinkPreviewCardPicture
  },
  async '/components/mini-player'() {
    return (await import('./card-pictures/mini-player-card-picture'))
      .MiniPlayerCardPicture
  },
  async '/components/audio-player'() {
    return (await import('./card-pictures/audio-player-card-picture'))
      .AudioPlayerCardPicture
  },
  async '/components/lyrics'() {
    return (await import('./card-pictures/lyrics-card-picture'))
      .LyricsCardPicture
  },
  async '/components/video-feed'() {
    return (await import('./card-pictures/video-feed-card-picture'))
      .VideoFeedCardPicture
  },
  async '/components/flying-comments'() {
    return (await import('./card-pictures/flying-comments-card-picture'))
      .FlyingCommentsCardPicture
  },
  async '/components/double-tap-like'() {
    return (await import('./card-pictures/double-tap-like-card-picture'))
      .DoubleTapLikeCardPicture
  },
  async '/components/photo-grid'() {
    return (await import('./card-pictures/photo-grid-card-picture'))
      .PhotoGridCardPicture
  },
  async '/components/code-scanner'() {
    return (await import('./card-pictures/code-scanner-card-picture'))
      .CodeScannerCardPicture
  },
  async '/components/camera-capture'() {
    return (await import('./card-pictures/camera-capture-card-picture'))
      .CameraCaptureCardPicture
  },
  async '/components/map-stops'() {
    return (await import('./card-pictures/map-stops-card-picture'))
      .MapStopsCardPicture
  },
  async '/components/run-splits'() {
    return (await import('./card-pictures/run-splits-card-picture'))
      .RunSplitsCardPicture
  },
  async '/components/poll'() {
    return (await import('./card-pictures/poll-card-picture')).PollCardPicture
  },
  async '/components/leaderboard'() {
    return (await import('./card-pictures/leaderboard-card-picture'))
      .LeaderboardCardPicture
  },
  async '/components/kanban-board'() {
    return (await import('./card-pictures/kanban-board-card-picture'))
      .KanbanBoardCardPicture
  },
  async '/components/lesson-path'() {
    return (await import('./card-pictures/lesson-path-card-picture'))
      .LessonPathCardPicture
  },
  async '/components/price-range'() {
    return (await import('./card-pictures/price-range-card-picture'))
      .PriceRangeCardPicture
  },
  async '/components/trend-line'() {
    return (await import('./card-pictures/trend-line-card-picture'))
      .TrendLineCardPicture
  },
  async '/components/funnel-chart'() {
    return (await import('./card-pictures/funnel-chart-card-picture'))
      .FunnelChartCardPicture
  },
  async '/components/money-flow'() {
    return (await import('./card-pictures/money-flow-card-picture'))
      .MoneyFlowCardPicture
  },
  async '/components/hundred-squares'() {
    return (await import('./card-pictures/hundred-squares-card-picture'))
      .HundredSquaresCardPicture
  },
  async '/components/ranked-list'() {
    return (await import('./card-pictures/ranked-list-card-picture'))
      .RankedListCardPicture
  },
  async '/components/plan-comparison'() {
    return (await import('./card-pictures/plan-comparison-card-picture'))
      .PlanComparisonCardPicture
  },
  async '/components/notification-stack'() {
    return (await import('./card-pictures/notification-stack-card-picture'))
      .NotificationStackCardPicture
  },
  async '/components/glass'() {
    return (await import('./card-pictures/glass-card-picture')).GlassCardPicture
  },
  async '/components/parallax-header'() {
    return (await import('./card-pictures/parallax-header-card-picture'))
      .ParallaxHeaderCardPicture
  },
  async '/components/moving-background'() {
    return (await import('./card-pictures/moving-background-card-picture'))
      .MovingBackgroundCardPicture
  },
  async '/components/wave-progress'() {
    return (await import('./card-pictures/wave-progress-card-picture'))
      .WaveProgressCardPicture
  },
  async '/components/shape-loader'() {
    return (await import('./card-pictures/shape-loader-card-picture'))
      .ShapeLoaderCardPicture
  },
  async '/components/split-button'() {
    return (await import('./card-pictures/split-button-card-picture'))
      .SplitButtonCardPicture
  },
  async '/components/keyboard-form'() {
    return (await import('./card-pictures/keyboard-form-card-picture'))
      .KeyboardFormCardPicture
  },
  async '/components/number-field'() {
    return (await import('./card-pictures/number-field-card-picture'))
      .NumberFieldCardPicture
  },
  async '/components/money-field'() {
    return (await import('./card-pictures/money-field-card-picture'))
      .MoneyFieldCardPicture
  },
  async '/components/phone-field'() {
    return (await import('./card-pictures/phone-field-card-picture'))
      .PhoneFieldCardPicture
  },
  async '/components/multi-select'() {
    return (await import('./card-pictures/multi-select-card-picture'))
      .MultiSelectCardPicture
  },
  async '/components/time-picker'() {
    return (await import('./card-pictures/time-picker-card-picture'))
      .TimePickerCardPicture
  },
  async '/components/editable-text'() {
    return (await import('./card-pictures/editable-text-card-picture'))
      .EditableTextCardPicture
  },
  async '/components/highlight-text'() {
    return (await import('./card-pictures/highlight-text-card-picture'))
      .HighlightTextCardPicture
  },
  async '/components/loading-cover'() {
    return (await import('./card-pictures/loading-cover-card-picture'))
      .LoadingCoverCardPicture
  },
  async '/components/detail-list'() {
    return (await import('./card-pictures/detail-list-card-picture'))
      .DetailListCardPicture
  },
  async '/components/compare-changes'() {
    return (await import('./card-pictures/compare-changes-card-picture'))
      .CompareChangesCardPicture
  },
  async '/components/event-calendar'() {
    return (await import('./card-pictures/event-calendar-card-picture'))
      .EventCalendarCardPicture
  },
  async '/components/project-timeline'() {
    return (await import('./card-pictures/project-timeline-card-picture'))
      .ProjectTimelineCardPicture
  },
  async '/components/address-search'() {
    return (await import('./card-pictures/address-search-card-picture'))
      .AddressSearchCardPicture
  },
  async '/components/coupon-field'() {
    return (await import('./card-pictures/coupon-field-card-picture'))
      .CouponFieldCardPicture
  },
  async '/components/saved-cards'() {
    return (await import('./card-pictures/saved-cards-card-picture'))
      .SavedCardsCardPicture
  },
  async '/components/buy-bar'() {
    return (await import('./card-pictures/buy-bar-card-picture'))
      .BuyBarCardPicture
  },
  async '/components/address-book'() {
    return (await import('./card-pictures/address-book-card-picture'))
      .AddressBookCardPicture
  },
  async '/components/coupon-wallet'() {
    return (await import('./card-pictures/coupon-wallet-card-picture'))
      .CouponWalletCardPicture
  },
  async '/components/gift-card'() {
    return (await import('./card-pictures/gift-card-card-picture'))
      .GiftCardCardPicture
  },
  async '/components/order-summary'() {
    return (await import('./card-pictures/order-summary-card-picture'))
      .OrderSummaryCardPicture
  },
  async '/components/heat-map'() {
    return (await import('./card-pictures/heat-map-card-picture'))
      .HeatMapCardPicture
  },
  async '/components/candlestick-chart'() {
    return (await import('./card-pictures/candlestick-chart-card-picture'))
      .CandlestickChartCardPicture
  },
  async '/components/grouped-bars'() {
    return (await import('./card-pictures/grouped-bars-card-picture'))
      .GroupedBarsCardPicture
  },
  async '/components/file-browser'() {
    return (await import('./card-pictures/file-browser-card-picture'))
      .FileBrowserCardPicture
  },
  async '/components/comment-thread'() {
    return (await import('./card-pictures/comment-thread-card-picture'))
      .CommentThreadCardPicture
  },
  async '/components/document-viewer'() {
    return (await import('./card-pictures/document-viewer-card-picture'))
      .DocumentViewerCardPicture
  },
  async '/components/chip-group'() {
    return (await import('./card-pictures/chip-group-card-picture'))
      .ChipGroupCardPicture
  },
  async '/components/bubble-choice'() {
    return (await import('./card-pictures/bubble-choice-card-picture'))
      .BubbleChoiceCardPicture
  },
  async '/components/stacked-meter'() {
    return (await import('./card-pictures/stacked-meter-card-picture'))
      .StackedMeterCardPicture
  },
  async '/components/picture'() {
    return (await import('./card-pictures/picture-card-picture'))
      .PictureCardPicture
  },
  async '/components/sortable-grid'() {
    return (await import('./card-pictures/sortable-grid-card-picture'))
      .SortableGridCardPicture
  },
  async '/components/video-trimmer'() {
    return (await import('./card-pictures/video-trimmer-card-picture'))
      .VideoTrimmerCardPicture
  },
  async '/components/time-slots'() {
    return (await import('./card-pictures/time-slots-card-picture'))
      .TimeSlotsCardPicture
  },
  async '/components/weekly-hours'() {
    return (await import('./card-pictures/weekly-hours-card-picture'))
      .WeeklyHoursCardPicture
  },
  async '/components/month-picker'() {
    return (await import('./card-pictures/month-picker-card-picture'))
      .MonthPickerCardPicture
  },
  async '/components/language-picker'() {
    return (await import('./card-pictures/language-picker-card-picture'))
      .LanguagePickerCardPicture
  },
  async '/components/floating-toolbar'() {
    return (await import('./card-pictures/floating-toolbar-card-picture'))
      .FloatingToolbarCardPicture
  },
  async '/components/morph-button'() {
    return (await import('./card-pictures/morph-button-card-picture'))
      .MorphButtonCardPicture
  },
  async '/components/floating-bubble'() {
    return (await import('./card-pictures/floating-bubble-card-picture'))
      .FloatingBubbleCardPicture
  },
  async '/components/glow-border'() {
    return (await import('./card-pictures/glow-border-card-picture'))
      .GlowBorderCardPicture
  },
  async '/components/tilt-card'() {
    return (await import('./card-pictures/tilt-card-card-picture'))
      .TiltCardCardPicture
  },
  async '/components/rotating-words'() {
    return (await import('./card-pictures/rotating-words-card-picture'))
      .RotatingWordsCardPicture
  },
  async '/components/scroll-fade'() {
    return (await import('./card-pictures/scroll-fade-card-picture'))
      .ScrollFadeCardPicture
  },
  async '/components/scroll-progress'() {
    return (await import('./card-pictures/scroll-progress-card-picture'))
      .ScrollProgressCardPicture
  },
  async '/components/split-view'() {
    return (await import('./card-pictures/split-view-card-picture'))
      .SplitViewCardPicture
  },
  async '/components/notifications-screen'() {
    return (await import('./card-pictures/notifications-screen-card-picture'))
      .NotificationsScreenCardPicture
  },
  async '/components/privacy-choices-screen'() {
    return (await import('./card-pictures/privacy-choices-screen-card-picture'))
      .PrivacyChoicesScreenCardPicture
  },
  async '/components/two-factor-screen'() {
    return (await import('./card-pictures/two-factor-screen-card-picture'))
      .TwoFactorScreenCardPicture
  },
  async '/components/gauge'() {
    return (await import('./card-pictures/gauge-card-picture')).GaugeCardPicture
  },
  async '/components/live-chart'() {
    return (await import('./card-pictures/live-chart-card-picture'))
      .LiveChartCardPicture
  },
  async '/components/scatter-chart'() {
    return (await import('./card-pictures/scatter-chart-card-picture'))
      .ScatterChartCardPicture
  },
  async '/components/bars-with-line'() {
    return (await import('./card-pictures/bars-with-line-card-picture'))
      .BarsWithLineCardPicture
  },
  async '/components/waterfall-chart'() {
    return (await import('./card-pictures/waterfall-chart-card-picture'))
      .WaterfallChartCardPicture
  },
  async '/components/goal-bar'() {
    return (await import('./card-pictures/goal-bar-card-picture'))
      .GoalBarCardPicture
  },
  async '/components/treemap'() {
    return (await import('./card-pictures/treemap-card-picture'))
      .TreemapCardPicture
  },
  async '/components/product-options'() {
    return (await import('./card-pictures/product-options-card-picture'))
      .ProductOptionsCardPicture
  },
  async '/components/review-summary'() {
    return (await import('./card-pictures/review-summary-card-picture'))
      .ReviewSummaryCardPicture
  },
  async '/components/model-selector'() {
    return (await import('./card-pictures/model-selector-card-picture'))
      .ModelSelectorCardPicture
  },
  async '/components/flashcards'() {
    return (await import('./card-pictures/flashcards-card-picture'))
      .FlashcardsCardPicture
  },
  async '/components/interval-timer'() {
    return (await import('./card-pictures/interval-timer-card-picture'))
      .IntervalTimerCardPicture
  },
  async '/components/location-picker'() {
    return (await import('./card-pictures/location-picker-card-picture'))
      .LocationPickerCardPicture
  },
  async '/components/section-list'() {
    return (await import('./card-pictures/section-list-card-picture'))
      .SectionListCardPicture
  },
  async '/components/pill-pack'() {
    return (await import('./card-pictures/pill-pack-card-picture'))
      .PillPackCardPicture
  },
  async '/components/body-map'() {
    return (await import('./card-pictures/body-map-card-picture'))
      .BodyMapCardPicture
  },
  async '/components/radio-tuner'() {
    return (await import('./card-pictures/radio-tuner-card-picture'))
      .RadioTunerCardPicture
  },
  async '/components/floor-plan'() {
    return (await import('./card-pictures/floor-plan-card-picture'))
      .FloorPlanCardPicture
  },
  async '/components/breath-pacer'() {
    return (await import('./card-pictures/breath-pacer-card-picture'))
      .BreathPacerCardPicture
  },
  async '/components/candle-timer'() {
    return (await import('./card-pictures/candle-timer-card-picture'))
      .CandleTimerCardPicture
  },
  async '/components/developing-photo'() {
    return (await import('./card-pictures/developing-photo-card-picture'))
      .DevelopingPhotoCardPicture
  },
  async '/components/sticker-peel'() {
    return (await import('./card-pictures/sticker-peel-card-picture'))
      .StickerPeelCardPicture
  },
  async '/components/choice-card'() {
    return (await import('./card-pictures/choice-card-card-picture'))
      .ChoiceCardCardPicture
  },
  async '/components/password-field'() {
    return (await import('./card-pictures/password-field-card-picture'))
      .PasswordFieldCardPicture
  },
  async '/components/cascade-picker'() {
    return (await import('./card-pictures/cascade-picker-card-picture'))
      .CascadePickerCardPicture
  },
  async '/components/category-tree'() {
    return (await import('./card-pictures/category-tree-card-picture'))
      .CategoryTreeCardPicture
  },
  async '/components/emoji-picker'() {
    return (await import('./card-pictures/emoji-picker-card-picture'))
      .EmojiPickerCardPicture
  },
  async '/components/week-strip'() {
    return (await import('./card-pictures/week-strip-card-picture'))
      .WeekStripCardPicture
  },
  async '/components/image-cropper'() {
    return (await import('./card-pictures/image-cropper-card-picture'))
      .ImageCropperCardPicture
  },
  async '/components/story-viewer'() {
    return (await import('./card-pictures/story-viewer-card-picture'))
      .StoryViewerCardPicture
  },
  async '/components/masonry'() {
    return (await import('./card-pictures/masonry-card-picture'))
      .MasonryCardPicture
  },
  async '/components/expanding-card'() {
    return (await import('./card-pictures/expanding-card-card-picture'))
      .ExpandingCardCardPicture
  },
  async '/components/share-sheet'() {
    return (await import('./card-pictures/share-sheet-card-picture'))
      .ShareSheetCardPicture
  },
  async '/components/selection-bar'() {
    return (await import('./card-pictures/selection-bar-card-picture'))
      .SelectionBarCardPicture
  },
  async '/components/reorder-list'() {
    return (await import('./card-pictures/reorder-list-card-picture'))
      .ReorderListCardPicture
  },
  async '/components/streak-map'() {
    return (await import('./card-pictures/streak-map-card-picture'))
      .StreakMapCardPicture
  },
  async '/components/day-agenda'() {
    return (await import('./card-pictures/day-agenda-card-picture'))
      .DayAgendaCardPicture
  },
  async '/components/tape-measure'() {
    return (await import('./card-pictures/tape-measure-card-picture'))
      .TapeMeasureCardPicture
  },
  async '/components/day-ring'() {
    return (await import('./card-pictures/day-ring-card-picture'))
      .DayRingCardPicture
  },
  async '/components/seat-map'() {
    return (await import('./card-pictures/seat-map-card-picture'))
      .SeatMapCardPicture
  },
  async '/components/thumb-menu'() {
    return (await import('./card-pictures/thumb-menu-card-picture'))
      .ThumbMenuCardPicture
  },
  async '/components/offline-outbox'() {
    return (await import('./card-pictures/offline-outbox-card-picture'))
      .OfflineOutboxCardPicture
  },
  async '/components/permission-preview'() {
    return (await import('./card-pictures/permission-preview-card-picture'))
      .PermissionPreviewCardPicture
  },
  async '/components/sort-deck'() {
    return (await import('./card-pictures/sort-deck-card-picture'))
      .SortDeckCardPicture
  },
  async '/components/receipt-printer'() {
    return (await import('./card-pictures/receipt-printer-card-picture'))
      .ReceiptPrinterCardPicture
  },
  async '/components/photo-pile'() {
    return (await import('./card-pictures/photo-pile-card-picture'))
      .PhotoPileCardPicture
  },
  async '/components/journey-line'() {
    return (await import('./card-pictures/journey-line-card-picture'))
      .JourneyLineCardPicture
  },
  async '/components/voice-note'() {
    return (await import('./card-pictures/voice-note-card-picture'))
      .VoiceNoteCardPicture
  },
  async '/components/memory-shelf'() {
    return (await import('./card-pictures/memory-shelf-card-picture'))
      .MemoryShelfCardPicture
  },
  async '/components/dial'() {
    return (await import('./card-pictures/dial-card-picture')).DialCardPicture
  },
  async '/components/mood-slider'() {
    return (await import('./card-pictures/mood-slider-card-picture'))
      .MoodSliderCardPicture
  },
  async '/components/bill-splitter'() {
    return (await import('./card-pictures/bill-splitter-card-picture'))
      .BillSplitterCardPicture
  },
  async '/components/time-zone-ribbon'() {
    return (await import('./card-pictures/time-zone-ribbon-card-picture'))
      .TimeZoneRibbonCardPicture
  },
  async '/components/price-tug'() {
    return (await import('./card-pictures/price-tug-card-picture'))
      .PriceTugCardPicture
  },
  async '/components/undo-button'() {
    return (await import('./card-pictures/undo-button-card-picture'))
      .UndoButtonCardPicture
  },
  async '/components/live-pill'() {
    return (await import('./card-pictures/live-pill-card-picture'))
      .LivePillCardPicture
  },
  async '/components/card-wallet'() {
    return (await import('./card-pictures/card-wallet-card-picture'))
      .CardWalletCardPicture
  },
  async '/components/tear-ticket'() {
    return (await import('./card-pictures/tear-ticket-card-picture'))
      .TearTicketCardPicture
  },
  async '/components/scratch-card'() {
    return (await import('./card-pictures/scratch-card-card-picture'))
      .ScratchCardCardPicture
  },
  async '/components/envelope'() {
    return (await import('./card-pictures/envelope-card-picture'))
      .EnvelopeCardPicture
  },
  async '/components/habit-garden'() {
    return (await import('./card-pictures/habit-garden-card-picture'))
      .HabitGardenCardPicture
  },
  async '/components/peek'() {
    return (await import('./card-pictures/peek-card-picture')).PeekCardPicture
  },
  async '/components/savings-jar'() {
    return (await import('./card-pictures/savings-jar-card-picture'))
      .SavingsJarCardPicture
  },
  async '/components/sun-path'() {
    return (await import('./card-pictures/sun-path-card-picture'))
      .SunPathCardPicture
  },
  async '/components/departure-board'() {
    return (await import('./card-pictures/departure-board-card-picture'))
      .DepartureBoardCardPicture
  },
  async '/components/approval-card'() {
    return (await import('./card-pictures/approval-card-card-picture'))
      .ApprovalCardCardPicture
  },
  async '/components/thinking-trail'() {
    return (await import('./card-pictures/thinking-trail-card-picture'))
      .ThinkingTrailCardPicture
  },
  async '/components/voice-orb'() {
    return (await import('./card-pictures/voice-orb-card-picture'))
      .VoiceOrbCardPicture
  },
  async '/components/one-line'() {
    return (await import('./card-pictures/one-line-card-picture'))
      .OneLineCardPicture
  },
  async '/components/sand-plate'() {
    return (await import('./card-pictures/sand-plate-card-picture'))
      .SandPlateCardPicture
  },
  async '/components/compass-field'() {
    return (await import('./card-pictures/compass-field-card-picture'))
      .CompassFieldCardPicture
  },
  async '/components/flock'() {
    return (await import('./card-pictures/flock-card-picture')).FlockCardPicture
  },
  async '/components/mercury'() {
    return (await import('./card-pictures/mercury-card-picture'))
      .MercuryCardPicture
  },
  async '/components/eclipse'() {
    return (await import('./card-pictures/eclipse-card-picture'))
      .EclipseCardPicture
  },
  async '/components/folded-paper'() {
    return (await import('./card-pictures/folded-paper-card-picture'))
      .FoldedPaperCardPicture
  },
  async '/components/listener'() {
    return (await import('./card-pictures/listener-card-picture'))
      .ListenerCardPicture
  },
  async '/components/source-peek'() {
    return (await import('./card-pictures/source-peek-card-picture'))
      .SourcePeekCardPicture
  },
  async '/components/confidence-text'() {
    return (await import('./card-pictures/confidence-text-card-picture'))
      .ConfidenceTextCardPicture
  },
  async '/components/floating-button'() {
    return (await import('./card-pictures/floating-button-card-picture'))
      .FloatingButtonCardPicture
  },
  async '/components/form'() {
    return (await import('./card-pictures/form-card-picture')).FormCardPicture
  },
  async '/components/gradient-picker'() {
    return (await import('./card-pictures/gradient-picker-card-picture'))
      .GradientPickerCardPicture
  },
  async '/components/header-navigation'() {
    return (await import('./card-pictures/header-navigation-card-picture'))
      .HeaderNavigationCardPicture
  },
  async '/components/hint'() {
    return (await import('./card-pictures/hint-card-picture')).HintCardPicture
  },
  async '/components/hover-card'() {
    return (await import('./card-pictures/hover-card-card-picture'))
      .HoverCardCardPicture
  },
  async '/components/icon'() {
    return (await import('./card-pictures/icon-card-picture')).IconCardPicture
  },
  async '/components/illustrations'() {
    return (await import('./card-pictures/illustration-card-picture'))
      .IllustrationCardPicture
  },
  async '/components/image-comparison'() {
    return (await import('./card-pictures/image-comparison-card-picture'))
      .ImageComparisonCardPicture
  },
  async '/components/image-picker'() {
    return (await import('./card-pictures/image-picker-card-picture'))
      .ImagePickerCardPicture
  },
  async '/components/image-viewer'() {
    return (await import('./card-pictures/image-viewer-card-picture'))
      .ImageViewerCardPicture
  },
  async '/components/index-bar'() {
    return (await import('./card-pictures/index-bar-card-picture'))
      .IndexBarCardPicture
  },
  async '/components/inline-cta'() {
    return (await import('./card-pictures/inline-cta-card-picture'))
      .InlineCtaCardPicture
  },
  async '/components/input-group'() {
    return (await import('./card-pictures/input-group-card-picture'))
      .InputGroupCardPicture
  },
  async '/components/input-otp'() {
    return (await import('./card-pictures/input-otp-card-picture'))
      .InputOtpCardPicture
  },
  async '/components/item'() {
    return (await import('./card-pictures/item-card-picture')).ItemCardPicture
  },
  async '/components/kbd'() {
    return (await import('./card-pictures/kbd-card-picture')).KbdCardPicture
  },
  async '/components/label'() {
    return (await import('./card-pictures/label-card-picture')).LabelCardPicture
  },
  async '/components/list-footer'() {
    return (await import('./card-pictures/list-footer-card-picture'))
      .ListFooterCardPicture
  },
  async '/components/marker'() {
    return (await import('./card-pictures/marker-card-picture'))
      .MarkerCardPicture
  },
  async '/components/marquee'() {
    return (await import('./card-pictures/marquee-card-picture'))
      .MarqueeCardPicture
  },
  async '/components/masked-field'() {
    return (await import('./card-pictures/masked-field-card-picture'))
      .MaskedFieldCardPicture
  },
  async '/components/menu-button'() {
    return (await import('./card-pictures/menu-button-card-picture'))
      .MenuButtonCardPicture
  },
  async '/components/menubar'() {
    return (await import('./card-pictures/menubar-card-picture'))
      .MenubarCardPicture
  },
  async '/components/message'() {
    return (await import('./card-pictures/message-card-picture'))
      .MessageCardPicture
  },
  async '/components/message-scroller'() {
    return (await import('./card-pictures/message-scroller-card-picture'))
      .MessageScrollerCardPicture
  },
  async '/components/metric'() {
    return (await import('./card-pictures/metric-card-picture'))
      .MetricCardPicture
  },
  async '/components/mobile-app-store-buttons'() {
    return (
      await import('./card-pictures/mobile-app-store-button-card-picture')
    ).MobileAppStoreButtonCardPicture
  },
  async '/components/native-select'() {
    return (await import('./card-pictures/native-select-card-picture'))
      .NativeSelectCardPicture
  },
  async '/components/nav-bar'() {
    return (await import('./card-pictures/nav-bar-card-picture'))
      .NavBarCardPicture
  },
  async '/components/navigation-menu'() {
    return (await import('./card-pictures/navigation-menu-card-picture'))
      .NavigationMenuCardPicture
  },
  async '/components/notice-bar'() {
    return (await import('./card-pictures/notice-bar-card-picture'))
      .NoticeBarCardPicture
  },
  async '/components/number-keypad'() {
    return (await import('./card-pictures/number-keypad-card-picture'))
      .NumberKeypadCardPicture
  },
  async '/components/number-ticker'() {
    return (await import('./card-pictures/number-ticker-card-picture'))
      .NumberTickerCardPicture
  },
  async '/components/page-header'() {
    return (await import('./card-pictures/page-header-card-picture'))
      .PageHeaderCardPicture
  },
  async '/components/pagination'() {
    return (await import('./card-pictures/pagination-card-picture'))
      .PaginationCardPicture
  },
  async '/components/pie-chart'() {
    return (await import('./card-pictures/pie-chart-card-picture'))
      .PieChartCardPicture
  },
  async '/components/play-button'() {
    return (await import('./card-pictures/play-button-card-picture'))
      .PlayButtonCardPicture
  },
  async '/components/popover'() {
    return (await import('./card-pictures/popover-card-picture'))
      .PopoverCardPicture
  },
  async '/components/progress'() {
    return (await import('./card-pictures/progress-card-picture'))
      .ProgressCardPicture
  },
  async '/components/progress-steps'() {
    return (await import('./card-pictures/progress-steps-card-picture'))
      .ProgressStepsCardPicture
  },
  async '/components/pull-to-refresh'() {
    return (await import('./card-pictures/pull-to-refresh-card-picture'))
      .PullToRefreshCardPicture
  },
  async '/components/qr-code'() {
    return (await import('./card-pictures/qr-code-card-picture'))
      .QrCodeCardPicture
  },
  async '/components/questionnaire'() {
    return (await import('./card-pictures/questionnaire-card-picture'))
      .QuestionnaireCardPicture
  },
  async '/components/radar-chart'() {
    return (await import('./card-pictures/radar-chart-card-picture'))
      .RadarChartCardPicture
  },
  async '/components/radio-group'() {
    return (await import('./card-pictures/radio-group-card-picture'))
      .RadioGroupCardPicture
  },
  async '/components/rating'() {
    return (await import('./card-pictures/rating-card-picture'))
      .RatingCardPicture
  },
  async '/components/resizable'() {
    return (await import('./card-pictures/resizable-card-picture'))
      .ResizableCardPicture
  },
  async '/components/scroll-area'() {
    return (await import('./card-pictures/scroll-area-card-picture'))
      .ScrollAreaCardPicture
  },
  async '/components/search-bar'() {
    return (await import('./card-pictures/search-bar-card-picture'))
      .SearchBarCardPicture
  },
  async '/components/section-footer'() {
    return (await import('./card-pictures/section-footer-card-picture'))
      .SectionFooterCardPicture
  },
  async '/components/section-header'() {
    return (await import('./card-pictures/section-header-card-picture'))
      .SectionHeaderCardPicture
  },
  async '/components/select'() {
    return (await import('./card-pictures/select-card-picture'))
      .SelectCardPicture
  },
  async '/components/separator'() {
    return (await import('./card-pictures/separator-card-picture'))
      .SeparatorCardPicture
  },
  async '/components/sheet'() {
    return (await import('./card-pictures/sheet-card-picture')).SheetCardPicture
  },
  async '/components/show-more'() {
    return (await import('./card-pictures/show-more-card-picture'))
      .ShowMoreCardPicture
  },
  async '/components/shimmer-text'() {
    return (await import('./card-pictures/shimmer-text-card-picture'))
      .ShimmerTextCardPicture
  },
  async '/components/sidebar'() {
    return (await import('./card-pictures/sidebar-card-picture'))
      .SidebarCardPicture
  },
  async '/components/sign-in-screen'() {
    return (await import('./card-pictures/sign-in-screen-card-picture'))
      .SignInScreenCardPicture
  },
  async '/components/sign-up-screen'() {
    return (await import('./card-pictures/sign-up-screen-card-picture'))
      .SignUpScreenCardPicture
  },
  async '/components/forgot-password-screen'() {
    return (await import('./card-pictures/forgot-password-screen-card-picture'))
      .ForgotPasswordScreenCardPicture
  },
  async '/components/email-code-screen'() {
    return (await import('./card-pictures/email-code-screen-card-picture'))
      .EmailCodeScreenCardPicture
  },
  async '/components/new-password-screen'() {
    return (await import('./card-pictures/new-password-screen-card-picture'))
      .NewPasswordScreenCardPicture
  },
  async '/components/check-email-screen'() {
    return (await import('./card-pictures/check-email-screen-card-picture'))
      .CheckEmailScreenCardPicture
  },
  async '/components/unlock-screen'() {
    return (await import('./card-pictures/unlock-screen-card-picture'))
      .UnlockScreenCardPicture
  },
  async '/components/paywall-screen'() {
    return (await import('./card-pictures/paywall-screen-card-picture'))
      .PaywallScreenCardPicture
  },
  async '/components/whats-new-screen'() {
    return (await import('./card-pictures/whats-new-screen-card-picture'))
      .WhatsNewScreenCardPicture
  },
  async '/components/article-screen'() {
    return (await import('./card-pictures/article-screen-card-picture'))
      .ArticleScreenCardPicture
  },
  async '/components/help-screen'() {
    return (await import('./card-pictures/help-screen-card-picture'))
      .HelpScreenCardPicture
  },
  async '/components/legal-screen'() {
    return (await import('./card-pictures/legal-screen-card-picture'))
      .LegalScreenCardPicture
  },
  async '/components/delete-account-screen'() {
    return (await import('./card-pictures/delete-account-screen-card-picture'))
      .DeleteAccountScreenCardPicture
  },
  async '/components/welcome-screen'() {
    return (await import('./card-pictures/welcome-screen-card-picture'))
      .WelcomeScreenCardPicture
  },
  async '/components/questions-screen'() {
    return (await import('./card-pictures/questions-screen-card-picture'))
      .QuestionsScreenCardPicture
  },
  async '/components/ask-permission-screen'() {
    return (await import('./card-pictures/ask-permission-screen-card-picture'))
      .AskPermissionScreenCardPicture
  },
  async '/components/settings-screen'() {
    return (await import('./card-pictures/settings-screen-card-picture'))
      .SettingsScreenCardPicture
  },
  async '/components/profile-screen'() {
    return (await import('./card-pictures/profile-screen-card-picture'))
      .ProfileScreenCardPicture
  },
  async '/components/edit-profile-screen'() {
    return (await import('./card-pictures/edit-profile-screen-card-picture'))
      .EditProfileScreenCardPicture
  },
  async '/components/invite-screen'() {
    return (await import('./card-pictures/invite-screen-card-picture'))
      .InviteScreenCardPicture
  },
  async '/components/feedback-screen'() {
    return (await import('./card-pictures/feedback-screen-card-picture'))
      .FeedbackScreenCardPicture
  },
  async '/components/identity-check-screen'() {
    return (await import('./card-pictures/identity-check-screen-card-picture'))
      .IdentityCheckScreenCardPicture
  },
  async '/components/dashboard-screen'() {
    return (await import('./card-pictures/dashboard-screen-card-picture'))
      .DashboardScreenCardPicture
  },
  async '/components/search-screen'() {
    return (await import('./card-pictures/search-screen-card-picture'))
      .SearchScreenCardPicture
  },
  async '/components/inbox-screen'() {
    return (await import('./card-pictures/inbox-screen-card-picture'))
      .InboxScreenCardPicture
  },
  async '/components/conversation-screen'() {
    return (await import('./card-pictures/conversation-screen-card-picture'))
      .ConversationScreenCardPicture
  },
  async '/components/incoming-call-screen'() {
    return (await import('./card-pictures/incoming-call-screen-card-picture'))
      .IncomingCallScreenCardPicture
  },
  async '/components/call-screen'() {
    return (await import('./card-pictures/call-screen-card-picture'))
      .CallScreenCardPicture
  },
  async '/components/cart-screen'() {
    return (await import('./card-pictures/cart-screen-card-picture'))
      .CartScreenCardPicture
  },
  async '/components/checkout-screen'() {
    return (await import('./card-pictures/checkout-screen-card-picture'))
      .CheckoutScreenCardPicture
  },
  async '/components/order-tracking-screen'() {
    return (await import('./card-pictures/order-tracking-screen-card-picture'))
      .OrderTrackingScreenCardPicture
  },
  async '/components/success-screen'() {
    return (await import('./card-pictures/success-screen-card-picture'))
      .SuccessScreenCardPicture
  },
  async '/components/problem-screen'() {
    return (await import('./card-pictures/problem-screen-card-picture'))
      .ProblemScreenCardPicture
  },
  async '/components/signature-pad'() {
    return (await import('./card-pictures/signature-pad-card-picture'))
      .SignaturePadCardPicture
  },
  async '/components/skeleton'() {
    return (await import('./card-pictures/skeleton-card-picture'))
      .SkeletonCardPicture
  },
  async '/components/slider'() {
    return (await import('./card-pictures/slider-card-picture'))
      .SliderCardPicture
  },
  async '/components/social-button'() {
    return (await import('./card-pictures/social-button-card-picture'))
      .SocialButtonCardPicture
  },
  async '/components/data-table'() {
    return (await import('./card-pictures/data-table-card-picture'))
      .DataTableCardPicture
  },
  async '/components/speed-dial'() {
    return (await import('./card-pictures/speed-dial-card-picture'))
      .SpeedDialCardPicture
  },
  async '/components/spinner'() {
    return (await import('./card-pictures/spinner-card-picture'))
      .SpinnerCardPicture
  },
  async '/components/stepper'() {
    return (await import('./card-pictures/stepper-card-picture'))
      .StepperCardPicture
  },
  async '/components/swipe-action'() {
    return (await import('./card-pictures/swipe-action-card-picture'))
      .SwipeActionCardPicture
  },
  async '/components/switch'() {
    return (await import('./card-pictures/switch-card-picture'))
      .SwitchCardPicture
  },
  async '/components/tab-bar'() {
    return (await import('./card-pictures/tab-bar-card-picture'))
      .TabBarCardPicture
  },
  async '/components/table'() {
    return (await import('./card-pictures/table-card-picture')).TableCardPicture
  },
  async '/components/tabs'() {
    return (await import('./card-pictures/tabs-card-picture')).TabsCardPicture
  },
  async '/components/tag'() {
    return (await import('./card-pictures/tag-card-picture')).TagCardPicture
  },
  async '/components/tags-input'() {
    return (await import('./card-pictures/tags-input-card-picture'))
      .TagsInputCardPicture
  },
  async '/components/text-editors'() {
    return (await import('./card-pictures/text-editors-card-picture'))
      .TextEditorsCardPicture
  },
  async '/components/text-field'() {
    return (await import('./card-pictures/text-field-card-picture'))
      .TextFieldCardPicture
  },
  async '/components/textarea'() {
    return (await import('./card-pictures/textarea-card-picture'))
      .TextareaCardPicture
  },
  async '/components/theme-toggle'() {
    return (await import('./card-pictures/theme-toggle-card-picture'))
      .ThemeToggleCardPicture
  },
  async '/components/timeline'() {
    return (await import('./card-pictures/timeline-card-picture'))
      .TimelineCardPicture
  },
  async '/components/toast'() {
    return (await import('./card-pictures/toast-card-picture')).ToastCardPicture
  },
  async '/components/toggle'() {
    return (await import('./card-pictures/toggle-card-picture'))
      .ToggleCardPicture
  },
  async '/components/toggle-group'() {
    return (await import('./card-pictures/toggle-group-card-picture'))
      .ToggleGroupCardPicture
  },
  async '/components/tooltip'() {
    return (await import('./card-pictures/tooltip-card-picture'))
      .TooltipCardPicture
  },
  async '/components/trace'() {
    return (await import('./card-pictures/trace-card-picture')).TraceCardPicture
  },
  async '/components/tree-view'() {
    return (await import('./card-pictures/tree-view-card-picture'))
      .TreeViewCardPicture
  },
  async '/components/typewriter'() {
    return (await import('./card-pictures/typewriter-card-picture'))
      .TypewriterCardPicture
  },
  async '/components/utility-buttons'() {
    return (await import('./card-pictures/utility-buttons-card-picture'))
      .UtilityButtonsCardPicture
  },
  async '/components/video-player'() {
    return (await import('./card-pictures/video-player-card-picture'))
      .VideoPlayerCardPicture
  },
  async '/components/wheel-picker'() {
    return (await import('./card-pictures/wheel-picker-card-picture'))
      .WheelPickerCardPicture
  },
}
