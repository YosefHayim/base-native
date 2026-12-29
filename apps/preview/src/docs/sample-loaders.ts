import type { ComponentType } from 'react'

import type { CatalogueHref } from './component-groups'

type LoadSample = () => Promise<ComponentType>

// Each sample is a file of its own, so a page loads only the ones it shows.
export const sampleLoaders: Record<CatalogueHref, LoadSample> = {
  async '/components/accordion'() {
    return (await import('./samples/accordion-sample')).AccordionSample
  },
  async '/components/action-sheet'() {
    return (await import('./samples/action-sheet-sample')).ActionSheetSample
  },
  async '/components/activity-feed'() {
    return (await import('./samples/activity-feed-sample')).ActivityFeedSample
  },
  async '/components/activity-gauge'() {
    return (await import('./samples/activity-gauge-sample')).ActivityGaugeSample
  },
  async '/components/alert'() {
    return (await import('./samples/alert-sample')).AlertSample
  },
  async '/components/alert-dialog'() {
    return (await import('./samples/alert-dialog-sample')).AlertDialogSample
  },
  async '/components/app-bar'() {
    return (await import('./samples/app-bar-sample')).AppBarSample
  },
  async '/components/aspect-ratio'() {
    return (await import('./samples/aspect-ratio-sample')).AspectRatioSample
  },
  async '/components/attachment'() {
    return (await import('./samples/attachment-sample')).AttachmentSample
  },
  async '/components/avatar'() {
    return (await import('./samples/avatar-sample')).AvatarSample
  },
  async '/components/background-pattern'() {
    return (await import('./samples/background-pattern-sample'))
      .BackgroundPatternSample
  },
  async '/components/badge'() {
    return (await import('./samples/badge-sample')).BadgeSample
  },
  async '/components/badge-link'() {
    return (await import('./samples/badge-link-sample')).BadgeLinkSample
  },
  async '/components/brand-icon'() {
    return (await import('./samples/brand-icon-sample')).BrandIconSample
  },
  async '/components/breadcrumb'() {
    return (await import('./samples/breadcrumb-sample')).BreadcrumbSample
  },
  async '/components/text-link'() {
    return (await import('./samples/text-link-sample')).TextLinkSample
  },
  async '/components/bubble'() {
    return (await import('./samples/bubble-sample')).BubbleSample
  },
  async '/components/button'() {
    return (await import('./samples/button-sample')).ButtonSample
  },
  async '/components/button-group'() {
    return (await import('./samples/button-group-sample')).ButtonGroupSample
  },
  async '/components/calendar'() {
    return (await import('./samples/calendar-sample')).CalendarSample
  },
  async '/components/card'() {
    return (await import('./samples/card-sample')).CardSample
  },
  async '/components/profile-header'() {
    return (await import('./samples/profile-header-sample')).ProfileHeaderSample
  },
  async '/components/carousel'() {
    return (await import('./samples/carousel-sample')).CarouselSample
  },
  async '/components/deep-carousel'() {
    return (await import('./samples/deep-carousel-sample')).DeepCarouselSample
  },
  async '/components/chart'() {
    return (await import('./samples/chart-sample')).ChartSample
  },
  async '/components/chat-input'() {
    return (await import('./samples/chat-input-sample')).ChatInputSample
  },
  async '/components/checkbox'() {
    return (await import('./samples/checkbox-sample')).CheckboxSample
  },
  async '/components/code-block'() {
    return (await import('./samples/code-block-sample')).CodeBlockSample
  },
  async '/components/collapsible'() {
    return (await import('./samples/collapsible-sample')).CollapsibleSample
  },
  async '/components/color-picker'() {
    return (await import('./samples/color-picker-sample')).ColorPickerSample
  },
  async '/components/combobox'() {
    return (await import('./samples/combobox-sample')).ComboboxSample
  },
  async '/components/command'() {
    return (await import('./samples/command-sample')).CommandSample
  },
  async '/components/confetti'() {
    return (await import('./samples/confetti-sample')).ConfettiSample
  },
  async '/components/confirm-slider'() {
    return (await import('./samples/confirm-slider-sample')).ConfirmSliderSample
  },
  async '/components/context-menu'() {
    return (await import('./samples/context-menu-sample')).ContextMenuSample
  },
  async '/components/copy-button'() {
    return (await import('./samples/copy-button-sample')).CopyButtonSample
  },
  async '/components/countdown'() {
    return (await import('./samples/countdown-sample')).CountdownSample
  },
  async '/components/credit-card'() {
    return (await import('./samples/credit-card-sample')).CreditCardSample
  },
  async '/components/date-picker'() {
    return (await import('./samples/date-picker-sample')).DatePickerSample
  },
  async '/components/dialog'() {
    return (await import('./samples/dialog-sample')).DialogSample
  },
  async '/components/direction'() {
    return (await import('./samples/direction-sample')).DirectionSample
  },
  async '/components/dot'() {
    return (await import('./samples/dot-sample')).DotSample
  },
  async '/components/dropdown-menu'() {
    return (await import('./samples/dropdown-menu-sample')).DropdownMenuSample
  },
  async '/components/empty'() {
    return (await import('./samples/empty-sample')).EmptySample
  },
  async '/components/entrance'() {
    return (await import('./samples/entrance-sample')).EntranceSample
  },
  async '/components/feature-tour'() {
    return (await import('./samples/feature-tour-sample')).FeatureTourSample
  },
  async '/components/featured-icon'() {
    return (await import('./samples/featured-icon-sample')).FeaturedIconSample
  },
  async '/components/field'() {
    return (await import('./samples/field-sample')).FieldSample
  },
  async '/components/file-icon'() {
    return (await import('./samples/file-icon-sample')).FileIconSample
  },
  async '/components/file-upload'() {
    return (await import('./samples/file-upload-sample')).FileUploadSample
  },
  async '/components/filter-bar'() {
    return (await import('./samples/filter-bar-sample')).FilterBarSample
  },
  async '/components/flag'() {
    return (await import('./samples/flag-sample')).FlagSample
  },
  async '/components/flip-card'() {
    return (await import('./samples/flip-card-sample')).FlipCardSample
  },
  async '/components/markdown'() {
    return (await import('./samples/markdown-sample')).MarkdownSample
  },
  async '/components/streaming-text'() {
    return (await import('./samples/streaming-text-sample')).StreamingTextSample
  },
  async '/components/prompt-suggestions'() {
    return (await import('./samples/prompt-suggestions-sample'))
      .PromptSuggestionsSample
  },
  async '/components/reply-actions'() {
    return (await import('./samples/reply-actions-sample')).ReplyActionsSample
  },
  async '/components/typing-dots'() {
    return (await import('./samples/typing-dots-sample')).TypingDotsSample
  },
  async '/components/reaction-picker'() {
    return (await import('./samples/reaction-picker-sample'))
      .ReactionPickerSample
  },
  async '/components/swipe-reply'() {
    return (await import('./samples/swipe-reply-sample')).SwipeReplySample
  },
  async '/components/mention-input'() {
    return (await import('./samples/mention-input-sample')).MentionInputSample
  },
  async '/components/dictation-button'() {
    return (await import('./samples/dictation-button-sample'))
      .DictationButtonSample
  },
  async '/components/link-preview'() {
    return (await import('./samples/link-preview-sample')).LinkPreviewSample
  },
  async '/components/mini-player'() {
    return (await import('./samples/mini-player-sample')).MiniPlayerSample
  },
  async '/components/audio-player'() {
    return (await import('./samples/audio-player-sample')).AudioPlayerSample
  },
  async '/components/lyrics'() {
    return (await import('./samples/lyrics-sample')).LyricsSample
  },
  async '/components/video-feed'() {
    return (await import('./samples/video-feed-sample')).VideoFeedSample
  },
  async '/components/flying-comments'() {
    return (await import('./samples/flying-comments-sample'))
      .FlyingCommentsSample
  },
  async '/components/double-tap-like'() {
    return (await import('./samples/double-tap-like-sample'))
      .DoubleTapLikeSample
  },
  async '/components/photo-grid'() {
    return (await import('./samples/photo-grid-sample')).PhotoGridSample
  },
  async '/components/code-scanner'() {
    return (await import('./samples/code-scanner-sample')).CodeScannerSample
  },
  async '/components/camera-capture'() {
    return (await import('./samples/camera-capture-sample')).CameraCaptureSample
  },
  async '/components/map-stops'() {
    return (await import('./samples/map-stops-sample')).MapStopsSample
  },
  async '/components/places-map'() {
    return (await import('./samples/places-map-sample')).PlacesMapSample
  },
  async '/components/dot-globe'() {
    return (await import('./samples/dot-globe-sample')).DotGlobeSample
  },
  async '/components/run-splits'() {
    return (await import('./samples/run-splits-sample')).RunSplitsSample
  },
  async '/components/poll'() {
    return (await import('./samples/poll-sample')).PollSample
  },
  async '/components/leaderboard'() {
    return (await import('./samples/leaderboard-sample')).LeaderboardSample
  },
  async '/components/kanban-board'() {
    return (await import('./samples/kanban-board-sample')).KanbanBoardSample
  },
  async '/components/lesson-path'() {
    return (await import('./samples/lesson-path-sample')).LessonPathSample
  },
  async '/components/price-range'() {
    return (await import('./samples/price-range-sample')).PriceRangeSample
  },
  async '/components/trend-line'() {
    return (await import('./samples/trend-line-sample')).TrendLineSample
  },
  async '/components/funnel-chart'() {
    return (await import('./samples/funnel-chart-sample')).FunnelChartSample
  },
  async '/components/money-flow'() {
    return (await import('./samples/money-flow-sample')).MoneyFlowSample
  },
  async '/components/hundred-squares'() {
    return (await import('./samples/hundred-squares-sample'))
      .HundredSquaresSample
  },
  async '/components/ranked-list'() {
    return (await import('./samples/ranked-list-sample')).RankedListSample
  },
  async '/components/plan-comparison'() {
    return (await import('./samples/plan-comparison-sample'))
      .PlanComparisonSample
  },
  async '/components/notification-stack'() {
    return (await import('./samples/notification-stack-sample'))
      .NotificationStackSample
  },
  async '/components/glass'() {
    return (await import('./samples/glass-sample')).GlassSample
  },
  async '/components/parallax-header'() {
    return (await import('./samples/parallax-header-sample'))
      .ParallaxHeaderSample
  },
  async '/components/moving-background'() {
    return (await import('./samples/moving-background-sample'))
      .MovingBackgroundSample
  },
  async '/components/wave-progress'() {
    return (await import('./samples/wave-progress-sample')).WaveProgressSample
  },
  async '/components/flying-progress'() {
    return (await import('./samples/flying-progress-sample'))
      .FlyingProgressSample
  },
  async '/components/shape-loader'() {
    return (await import('./samples/shape-loader-sample')).ShapeLoaderSample
  },
  async '/components/split-button'() {
    return (await import('./samples/split-button-sample')).SplitButtonSample
  },
  async '/components/keyboard-form'() {
    return (await import('./samples/keyboard-form-sample')).KeyboardFormSample
  },
  async '/components/number-field'() {
    return (await import('./samples/number-field-sample')).NumberFieldSample
  },
  async '/components/money-field'() {
    return (await import('./samples/money-field-sample')).MoneyFieldSample
  },
  async '/components/phone-field'() {
    return (await import('./samples/phone-field-sample')).PhoneFieldSample
  },
  async '/components/multi-select'() {
    return (await import('./samples/multi-select-sample')).MultiSelectSample
  },
  async '/components/time-picker'() {
    return (await import('./samples/time-picker-sample')).TimePickerSample
  },
  async '/components/editable-text'() {
    return (await import('./samples/editable-text-sample')).EditableTextSample
  },
  async '/components/highlight-text'() {
    return (await import('./samples/highlight-text-sample')).HighlightTextSample
  },
  async '/components/loading-cover'() {
    return (await import('./samples/loading-cover-sample')).LoadingCoverSample
  },
  async '/components/detail-list'() {
    return (await import('./samples/detail-list-sample')).DetailListSample
  },
  async '/components/compare-changes'() {
    return (await import('./samples/compare-changes-sample'))
      .CompareChangesSample
  },
  async '/components/event-calendar'() {
    return (await import('./samples/event-calendar-sample')).EventCalendarSample
  },
  async '/components/project-timeline'() {
    return (await import('./samples/project-timeline-sample'))
      .ProjectTimelineSample
  },
  async '/components/address-search'() {
    return (await import('./samples/address-search-sample')).AddressSearchSample
  },
  async '/components/coupon-field'() {
    return (await import('./samples/coupon-field-sample')).CouponFieldSample
  },
  async '/components/saved-cards'() {
    return (await import('./samples/saved-cards-sample')).SavedCardsSample
  },
  async '/components/buy-bar'() {
    return (await import('./samples/buy-bar-sample')).BuyBarSample
  },
  async '/components/address-book'() {
    return (await import('./samples/address-book-sample')).AddressBookSample
  },
  async '/components/coupon-wallet'() {
    return (await import('./samples/coupon-wallet-sample')).CouponWalletSample
  },
  async '/components/gift-card'() {
    return (await import('./samples/gift-card-sample')).GiftCardSample
  },
  async '/components/order-summary'() {
    return (await import('./samples/order-summary-sample')).OrderSummarySample
  },
  async '/components/heat-map'() {
    return (await import('./samples/heat-map-sample')).HeatMapSample
  },
  async '/components/candlestick-chart'() {
    return (await import('./samples/candlestick-chart-sample'))
      .CandlestickChartSample
  },
  async '/components/grouped-bars'() {
    return (await import('./samples/grouped-bars-sample')).GroupedBarsSample
  },
  async '/components/file-browser'() {
    return (await import('./samples/file-browser-sample')).FileBrowserSample
  },
  async '/components/comment-thread'() {
    return (await import('./samples/comment-thread-sample')).CommentThreadSample
  },
  async '/components/document-viewer'() {
    return (await import('./samples/document-viewer-sample'))
      .DocumentViewerSample
  },
  async '/components/chip-group'() {
    return (await import('./samples/chip-group-sample')).ChipGroupSample
  },
  async '/components/bubble-choice'() {
    return (await import('./samples/bubble-choice-sample')).BubbleChoiceSample
  },
  async '/components/stacked-meter'() {
    return (await import('./samples/stacked-meter-sample')).StackedMeterSample
  },
  async '/components/picture'() {
    return (await import('./samples/picture-sample')).PictureSample
  },
  async '/components/sortable-grid'() {
    return (await import('./samples/sortable-grid-sample')).SortableGridSample
  },
  async '/components/video-trimmer'() {
    return (await import('./samples/video-trimmer-sample')).VideoTrimmerSample
  },
  async '/components/time-slots'() {
    return (await import('./samples/time-slots-sample')).TimeSlotsSample
  },
  async '/components/weekly-hours'() {
    return (await import('./samples/weekly-hours-sample')).WeeklyHoursSample
  },
  async '/components/month-picker'() {
    return (await import('./samples/month-picker-sample')).MonthPickerSample
  },
  async '/components/language-picker'() {
    return (await import('./samples/language-picker-sample'))
      .LanguagePickerSample
  },
  async '/components/floating-toolbar'() {
    return (await import('./samples/floating-toolbar-sample'))
      .FloatingToolbarSample
  },
  async '/components/morph-button'() {
    return (await import('./samples/morph-button-sample')).MorphButtonSample
  },
  async '/components/floating-bubble'() {
    return (await import('./samples/floating-bubble-sample'))
      .FloatingBubbleSample
  },
  async '/components/glow-border'() {
    return (await import('./samples/glow-border-sample')).GlowBorderSample
  },
  async '/components/tilt-card'() {
    return (await import('./samples/tilt-card-sample')).TiltCardSample
  },
  async '/components/rotating-words'() {
    return (await import('./samples/rotating-words-sample')).RotatingWordsSample
  },
  async '/components/scroll-fade'() {
    return (await import('./samples/scroll-fade-sample')).ScrollFadeSample
  },
  async '/components/scroll-progress'() {
    return (await import('./samples/scroll-progress-sample'))
      .ScrollProgressSample
  },
  async '/components/split-view'() {
    return (await import('./samples/split-view-sample')).SplitViewSample
  },
  async '/components/notifications-screen'() {
    return (await import('./samples/notifications-screen-sample'))
      .NotificationsScreenSample
  },
  async '/components/privacy-choices-screen'() {
    return (await import('./samples/privacy-choices-screen-sample'))
      .PrivacyChoicesScreenSample
  },
  async '/components/two-factor-screen'() {
    return (await import('./samples/two-factor-screen-sample'))
      .TwoFactorScreenSample
  },
  async '/components/gauge'() {
    return (await import('./samples/gauge-sample')).GaugeSample
  },
  async '/components/live-chart'() {
    return (await import('./samples/live-chart-sample')).LiveChartSample
  },
  async '/components/scatter-chart'() {
    return (await import('./samples/scatter-chart-sample')).ScatterChartSample
  },
  async '/components/bars-with-line'() {
    return (await import('./samples/bars-with-line-sample')).BarsWithLineSample
  },
  async '/components/waterfall-chart'() {
    return (await import('./samples/waterfall-chart-sample'))
      .WaterfallChartSample
  },
  async '/components/goal-bar'() {
    return (await import('./samples/goal-bar-sample')).GoalBarSample
  },
  async '/components/treemap'() {
    return (await import('./samples/treemap-sample')).TreemapSample
  },
  async '/components/product-options'() {
    return (await import('./samples/product-options-sample'))
      .ProductOptionsSample
  },
  async '/components/review-summary'() {
    return (await import('./samples/review-summary-sample')).ReviewSummarySample
  },
  async '/components/model-selector'() {
    return (await import('./samples/model-selector-sample')).ModelSelectorSample
  },
  async '/components/flashcards'() {
    return (await import('./samples/flashcards-sample')).FlashcardsSample
  },
  async '/components/interval-timer'() {
    return (await import('./samples/interval-timer-sample')).IntervalTimerSample
  },
  async '/components/frozen-card'() {
    return (await import('./samples/frozen-card-sample')).FrozenCardSample
  },
  async '/components/shredder'() {
    return (await import('./samples/shredder-sample')).ShredderSample
  },
  async '/components/turning-medal'() {
    return (await import('./samples/turning-medal-sample')).TurningMedalSample
  },
  async '/components/location-picker'() {
    return (await import('./samples/location-picker-sample'))
      .LocationPickerSample
  },
  async '/components/section-list'() {
    return (await import('./samples/section-list-sample')).SectionListSample
  },
  async '/components/pill-pack'() {
    return (await import('./samples/pill-pack-sample')).PillPackSample
  },
  async '/components/body-map'() {
    return (await import('./samples/body-map-sample')).BodyMapSample
  },
  async '/components/radio-tuner'() {
    return (await import('./samples/radio-tuner-sample')).RadioTunerSample
  },
  async '/components/floor-plan'() {
    return (await import('./samples/floor-plan-sample')).FloorPlanSample
  },
  async '/components/breath-pacer'() {
    return (await import('./samples/breath-pacer-sample')).BreathPacerSample
  },
  async '/components/candle-timer'() {
    return (await import('./samples/candle-timer-sample')).CandleTimerSample
  },
  async '/components/waiting-shutter'() {
    return (await import('./samples/waiting-shutter-sample'))
      .WaitingShutterSample
  },
  async '/components/developing-photo'() {
    return (await import('./samples/developing-photo-sample'))
      .DevelopingPhotoSample
  },
  async '/components/sticker-peel'() {
    return (await import('./samples/sticker-peel-sample')).StickerPeelSample
  },
  async '/components/choice-card'() {
    return (await import('./samples/choice-card-sample')).ChoiceCardSample
  },
  async '/components/password-field'() {
    return (await import('./samples/password-field-sample')).PasswordFieldSample
  },
  async '/components/cascade-picker'() {
    return (await import('./samples/cascade-picker-sample')).CascadePickerSample
  },
  async '/components/category-tree'() {
    return (await import('./samples/category-tree-sample')).CategoryTreeSample
  },
  async '/components/emoji-picker'() {
    return (await import('./samples/emoji-picker-sample')).EmojiPickerSample
  },
  async '/components/week-strip'() {
    return (await import('./samples/week-strip-sample')).WeekStripSample
  },
  async '/components/image-cropper'() {
    return (await import('./samples/image-cropper-sample')).ImageCropperSample
  },
  async '/components/story-viewer'() {
    return (await import('./samples/story-viewer-sample')).StoryViewerSample
  },
  async '/components/masonry'() {
    return (await import('./samples/masonry-sample')).MasonrySample
  },
  async '/components/expanding-card'() {
    return (await import('./samples/expanding-card-sample')).ExpandingCardSample
  },
  async '/components/share-sheet'() {
    return (await import('./samples/share-sheet-sample')).ShareSheetSample
  },
  async '/components/selection-bar'() {
    return (await import('./samples/selection-bar-sample')).SelectionBarSample
  },
  async '/components/drop-to-add'() {
    return (await import('./samples/drop-to-add-sample')).DropToAddSample
  },
  async '/components/reorder-list'() {
    return (await import('./samples/reorder-list-sample')).ReorderListSample
  },
  async '/components/streak-map'() {
    return (await import('./samples/streak-map-sample')).StreakMapSample
  },
  async '/components/day-agenda'() {
    return (await import('./samples/day-agenda-sample')).DayAgendaSample
  },
  async '/components/task-to-hour'() {
    return (await import('./samples/task-to-hour-sample')).TaskToHourSample
  },
  async '/components/tape-measure'() {
    return (await import('./samples/tape-measure-sample')).TapeMeasureSample
  },
  async '/components/day-ring'() {
    return (await import('./samples/day-ring-sample')).DayRingSample
  },
  async '/components/seat-map'() {
    return (await import('./samples/seat-map-sample')).SeatMapSample
  },
  async '/components/thumb-menu'() {
    return (await import('./samples/thumb-menu-sample')).ThumbMenuSample
  },
  async '/components/offline-outbox'() {
    return (await import('./samples/offline-outbox-sample')).OfflineOutboxSample
  },
  async '/components/permission-preview'() {
    return (await import('./samples/permission-preview-sample'))
      .PermissionPreviewSample
  },
  async '/components/sort-deck'() {
    return (await import('./samples/sort-deck-sample')).SortDeckSample
  },
  async '/components/toss-bin'() {
    return (await import('./samples/toss-bin-sample')).TossBinSample
  },
  async '/components/receipt-printer'() {
    return (await import('./samples/receipt-printer-sample'))
      .ReceiptPrinterSample
  },
  async '/components/photo-pile'() {
    return (await import('./samples/photo-pile-sample')).PhotoPileSample
  },
  async '/components/journey-line'() {
    return (await import('./samples/journey-line-sample')).JourneyLineSample
  },
  async '/components/voice-note'() {
    return (await import('./samples/voice-note-sample')).VoiceNoteSample
  },
  async '/components/memory-shelf'() {
    return (await import('./samples/memory-shelf-sample')).MemoryShelfSample
  },
  async '/components/dial'() {
    return (await import('./samples/dial-sample')).DialSample
  },
  async '/components/shutter-wheel'() {
    return (await import('./samples/shutter-wheel-sample')).ShutterWheelSample
  },
  async '/components/mood-slider'() {
    return (await import('./samples/mood-slider-sample')).MoodSliderSample
  },
  async '/components/bill-splitter'() {
    return (await import('./samples/bill-splitter-sample')).BillSplitterSample
  },
  async '/components/time-zone-ribbon'() {
    return (await import('./samples/time-zone-ribbon-sample'))
      .TimeZoneRibbonSample
  },
  async '/components/price-tug'() {
    return (await import('./samples/price-tug-sample')).PriceTugSample
  },
  async '/components/weighing-scale'() {
    return (await import('./samples/weighing-scale-sample')).WeighingScaleSample
  },
  async '/components/teleprompter'() {
    return (await import('./samples/teleprompter-sample')).TeleprompterSample
  },
  async '/components/moon-dial'() {
    return (await import('./samples/moon-dial-sample')).MoonDialSample
  },
  async '/components/undo-button'() {
    return (await import('./samples/undo-button-sample')).UndoButtonSample
  },
  async '/components/live-pill'() {
    return (await import('./samples/live-pill-sample')).LivePillSample
  },
  async '/components/card-wallet'() {
    return (await import('./samples/card-wallet-sample')).CardWalletSample
  },
  async '/components/tear-ticket'() {
    return (await import('./samples/tear-ticket-sample')).TearTicketSample
  },
  async '/components/passport-stamps'() {
    return (await import('./samples/passport-stamps-sample'))
      .PassportStampsSample
  },
  async '/components/scratch-card'() {
    return (await import('./samples/scratch-card-sample')).ScratchCardSample
  },
  async '/components/envelope'() {
    return (await import('./samples/envelope-sample')).EnvelopeSample
  },
  async '/components/habit-garden'() {
    return (await import('./samples/habit-garden-sample')).HabitGardenSample
  },
  async '/components/peek'() {
    return (await import('./samples/peek-sample')).PeekSample
  },
  async '/components/savings-jar'() {
    return (await import('./samples/savings-jar-sample')).SavingsJarSample
  },
  async '/components/sun-path'() {
    return (await import('./samples/sun-path-sample')).SunPathSample
  },
  async '/components/tide-chart'() {
    return (await import('./samples/tide-chart-sample')).TideChartSample
  },
  async '/components/punch-card'() {
    return (await import('./samples/punch-card-sample')).PunchCardSample
  },
  async '/components/departure-board'() {
    return (await import('./samples/departure-board-sample'))
      .DepartureBoardSample
  },
  async '/components/approval-card'() {
    return (await import('./samples/approval-card-sample')).ApprovalCardSample
  },
  async '/components/thinking-trail'() {
    return (await import('./samples/thinking-trail-sample')).ThinkingTrailSample
  },
  async '/components/voice-orb'() {
    return (await import('./samples/voice-orb-sample')).VoiceOrbSample
  },
  async '/components/one-line'() {
    return (await import('./samples/one-line-sample')).OneLineSample
  },
  async '/components/sand-plate'() {
    return (await import('./samples/sand-plate-sample')).SandPlateSample
  },
  async '/components/compass-field'() {
    return (await import('./samples/compass-field-sample')).CompassFieldSample
  },
  async '/components/flock'() {
    return (await import('./samples/flock-sample')).FlockSample
  },
  async '/components/mercury'() {
    return (await import('./samples/mercury-sample')).MercurySample
  },
  async '/components/eclipse'() {
    return (await import('./samples/eclipse-sample')).EclipseSample
  },
  async '/components/folded-paper'() {
    return (await import('./samples/folded-paper-sample')).FoldedPaperSample
  },
  async '/components/listener'() {
    return (await import('./samples/listener-sample')).ListenerSample
  },
  async '/components/source-peek'() {
    return (await import('./samples/source-peek-sample')).SourcePeekSample
  },
  async '/components/confidence-text'() {
    return (await import('./samples/confidence-text-sample'))
      .ConfidenceTextSample
  },
  async '/components/floating-button'() {
    return (await import('./samples/floating-button-sample'))
      .FloatingButtonSample
  },
  async '/components/form'() {
    return (await import('./samples/form-sample')).FormSample
  },
  async '/components/gradient-picker'() {
    return (await import('./samples/gradient-picker-sample'))
      .GradientPickerSample
  },
  async '/components/header-navigation'() {
    return (await import('./samples/header-navigation-sample'))
      .HeaderNavigationSample
  },
  async '/components/hint'() {
    return (await import('./samples/hint-sample')).HintSample
  },
  async '/components/hover-card'() {
    return (await import('./samples/hover-card-sample')).HoverCardSample
  },
  async '/components/icon'() {
    return (await import('./samples/icon-sample')).IconSample
  },
  async '/components/illustrations'() {
    return (await import('./samples/illustration-sample')).IllustrationSample
  },
  async '/components/image-comparison'() {
    return (await import('./samples/image-comparison-sample'))
      .ImageComparisonSample
  },
  async '/components/image-picker'() {
    return (await import('./samples/image-picker-sample')).ImagePickerSample
  },
  async '/components/image-viewer'() {
    return (await import('./samples/image-viewer-sample')).ImageViewerSample
  },
  async '/components/index-bar'() {
    return (await import('./samples/index-bar-sample')).IndexBarSample
  },
  async '/components/inline-cta'() {
    return (await import('./samples/inline-cta-sample')).InlineCtaSample
  },
  async '/components/input-group'() {
    return (await import('./samples/input-group-sample')).InputGroupSample
  },
  async '/components/input-otp'() {
    return (await import('./samples/input-otp-sample')).InputOtpSample
  },
  async '/components/item'() {
    return (await import('./samples/item-sample')).ItemSample
  },
  async '/components/kbd'() {
    return (await import('./samples/kbd-sample')).KbdSample
  },
  async '/components/label'() {
    return (await import('./samples/label-sample')).LabelSample
  },
  async '/components/list-footer'() {
    return (await import('./samples/list-footer-sample')).ListFooterSample
  },
  async '/components/marker'() {
    return (await import('./samples/marker-sample')).MarkerSample
  },
  async '/components/marquee'() {
    return (await import('./samples/marquee-sample')).MarqueeSample
  },
  async '/components/masked-field'() {
    return (await import('./samples/masked-field-sample')).MaskedFieldSample
  },
  async '/components/menu-button'() {
    return (await import('./samples/menu-button-sample')).MenuButtonSample
  },
  async '/components/menubar'() {
    return (await import('./samples/menubar-sample')).MenubarSample
  },
  async '/components/message'() {
    return (await import('./samples/message-sample')).MessageSample
  },
  async '/components/message-scroller'() {
    return (await import('./samples/message-scroller-sample'))
      .MessageScrollerSample
  },
  async '/components/metric'() {
    return (await import('./samples/metric-sample')).MetricSample
  },
  async '/components/mobile-app-store-buttons'() {
    return (await import('./samples/mobile-app-store-button-sample'))
      .MobileAppStoreButtonSample
  },
  async '/components/native-select'() {
    return (await import('./samples/native-select-sample')).NativeSelectSample
  },
  async '/components/nav-bar'() {
    return (await import('./samples/nav-bar-sample')).NavBarSample
  },
  async '/components/navigation-menu'() {
    return (await import('./samples/navigation-menu-sample'))
      .NavigationMenuSample
  },
  async '/components/notice-bar'() {
    return (await import('./samples/notice-bar-sample')).NoticeBarSample
  },
  async '/components/number-keypad'() {
    return (await import('./samples/number-keypad-sample')).NumberKeypadSample
  },
  async '/components/number-ticker'() {
    return (await import('./samples/number-ticker-sample')).NumberTickerSample
  },
  async '/components/page-header'() {
    return (await import('./samples/page-header-sample')).PageHeaderSample
  },
  async '/components/pagination'() {
    return (await import('./samples/pagination-sample')).PaginationSample
  },
  async '/components/pie-chart'() {
    return (await import('./samples/pie-chart-sample')).PieChartSample
  },
  async '/components/play-button'() {
    return (await import('./samples/play-button-sample')).PlayButtonSample
  },
  async '/components/popover'() {
    return (await import('./samples/popover-sample')).PopoverSample
  },
  async '/components/progress'() {
    return (await import('./samples/progress-sample')).ProgressSample
  },
  async '/components/progress-steps'() {
    return (await import('./samples/progress-steps-sample')).ProgressStepsSample
  },
  async '/components/pull-to-refresh'() {
    return (await import('./samples/pull-to-refresh-sample'))
      .PullToRefreshSample
  },
  async '/components/qr-code'() {
    return (await import('./samples/qr-code-sample')).QrCodeSample
  },
  async '/components/ripple-code'() {
    return (await import('./samples/ripple-code-sample')).RippleCodeSample
  },
  async '/components/questionnaire'() {
    return (await import('./samples/questionnaire-sample')).QuestionnaireSample
  },
  async '/components/radar-chart'() {
    return (await import('./samples/radar-chart-sample')).RadarChartSample
  },
  async '/components/radio-group'() {
    return (await import('./samples/radio-group-sample')).RadioGroupSample
  },
  async '/components/rating'() {
    return (await import('./samples/rating-sample')).RatingSample
  },
  async '/components/resizable'() {
    return (await import('./samples/resizable-sample')).ResizableSample
  },
  async '/components/scroll-area'() {
    return (await import('./samples/scroll-area-sample')).ScrollAreaSample
  },
  async '/components/search-bar'() {
    return (await import('./samples/search-bar-sample')).SearchBarSample
  },
  async '/components/section-footer'() {
    return (await import('./samples/section-footer-sample')).SectionFooterSample
  },
  async '/components/section-header'() {
    return (await import('./samples/section-header-sample')).SectionHeaderSample
  },
  async '/components/select'() {
    return (await import('./samples/select-sample')).SelectSample
  },
  async '/components/separator'() {
    return (await import('./samples/separator-sample')).SeparatorSample
  },
  async '/components/sheet'() {
    return (await import('./samples/sheet-sample')).SheetSample
  },
  async '/components/step-tray'() {
    return (await import('./samples/step-tray-sample')).StepTraySample
  },
  async '/components/show-more'() {
    return (await import('./samples/show-more-sample')).ShowMoreSample
  },
  async '/components/shimmer-text'() {
    return (await import('./samples/shimmer-text-sample')).ShimmerTextSample
  },
  async '/components/sidebar'() {
    return (await import('./samples/sidebar-sample')).SidebarSample
  },
  async '/components/sign-in-screen'() {
    return (await import('./samples/sign-in-screen-sample')).SignInScreenSample
  },
  async '/components/sign-up-screen'() {
    return (await import('./samples/sign-up-screen-sample')).SignUpScreenSample
  },
  async '/components/forgot-password-screen'() {
    return (await import('./samples/forgot-password-screen-sample'))
      .ForgotPasswordScreenSample
  },
  async '/components/email-code-screen'() {
    return (await import('./samples/email-code-screen-sample'))
      .EmailCodeScreenSample
  },
  async '/components/new-password-screen'() {
    return (await import('./samples/new-password-screen-sample'))
      .NewPasswordScreenSample
  },
  async '/components/check-email-screen'() {
    return (await import('./samples/check-email-screen-sample'))
      .CheckEmailScreenSample
  },
  async '/components/unlock-screen'() {
    return (await import('./samples/unlock-screen-sample')).UnlockScreenSample
  },
  async '/components/paywall-screen'() {
    return (await import('./samples/paywall-screen-sample')).PaywallScreenSample
  },
  async '/components/whats-new-screen'() {
    return (await import('./samples/whats-new-screen-sample'))
      .WhatsNewScreenSample
  },
  async '/components/article-screen'() {
    return (await import('./samples/article-screen-sample')).ArticleScreenSample
  },
  async '/components/help-screen'() {
    return (await import('./samples/help-screen-sample')).HelpScreenSample
  },
  async '/components/legal-screen'() {
    return (await import('./samples/legal-screen-sample')).LegalScreenSample
  },
  async '/components/delete-account-screen'() {
    return (await import('./samples/delete-account-screen-sample'))
      .DeleteAccountScreenSample
  },
  async '/components/welcome-screen'() {
    return (await import('./samples/welcome-screen-sample')).WelcomeScreenSample
  },
  async '/components/questions-screen'() {
    return (await import('./samples/questions-screen-sample'))
      .QuestionsScreenSample
  },
  async '/components/ask-permission-screen'() {
    return (await import('./samples/ask-permission-screen-sample'))
      .AskPermissionScreenSample
  },
  async '/components/settings-screen'() {
    return (await import('./samples/settings-screen-sample'))
      .SettingsScreenSample
  },
  async '/components/profile-screen'() {
    return (await import('./samples/profile-screen-sample')).ProfileScreenSample
  },
  async '/components/edit-profile-screen'() {
    return (await import('./samples/edit-profile-screen-sample'))
      .EditProfileScreenSample
  },
  async '/components/invite-screen'() {
    return (await import('./samples/invite-screen-sample')).InviteScreenSample
  },
  async '/components/feedback-screen'() {
    return (await import('./samples/feedback-screen-sample'))
      .FeedbackScreenSample
  },
  async '/components/identity-check-screen'() {
    return (await import('./samples/identity-check-screen-sample'))
      .IdentityCheckScreenSample
  },
  async '/components/dashboard-screen'() {
    return (await import('./samples/dashboard-screen-sample'))
      .DashboardScreenSample
  },
  async '/components/search-screen'() {
    return (await import('./samples/search-screen-sample')).SearchScreenSample
  },
  async '/components/inbox-screen'() {
    return (await import('./samples/inbox-screen-sample')).InboxScreenSample
  },
  async '/components/conversation-screen'() {
    return (await import('./samples/conversation-screen-sample'))
      .ConversationScreenSample
  },
  async '/components/incoming-call-screen'() {
    return (await import('./samples/incoming-call-screen-sample'))
      .IncomingCallScreenSample
  },
  async '/components/call-screen'() {
    return (await import('./samples/call-screen-sample')).CallScreenSample
  },
  async '/components/cart-screen'() {
    return (await import('./samples/cart-screen-sample')).CartScreenSample
  },
  async '/components/checkout-screen'() {
    return (await import('./samples/checkout-screen-sample'))
      .CheckoutScreenSample
  },
  async '/components/order-tracking-screen'() {
    return (await import('./samples/order-tracking-screen-sample'))
      .OrderTrackingScreenSample
  },
  async '/components/success-screen'() {
    return (await import('./samples/success-screen-sample')).SuccessScreenSample
  },
  async '/components/problem-screen'() {
    return (await import('./samples/problem-screen-sample')).ProblemScreenSample
  },
  async '/components/signature-pad'() {
    return (await import('./samples/signature-pad-sample')).SignaturePadSample
  },
  async '/components/skeleton'() {
    return (await import('./samples/skeleton-sample')).SkeletonSample
  },
  async '/components/slider'() {
    return (await import('./samples/slider-sample')).SliderSample
  },
  async '/components/social-button'() {
    return (await import('./samples/social-button-sample')).SocialButtonSample
  },
  async '/components/data-table'() {
    return (await import('./samples/data-table-sample')).DataTableSample
  },
  async '/components/speed-dial'() {
    return (await import('./samples/speed-dial-sample')).SpeedDialSample
  },
  async '/components/spinner'() {
    return (await import('./samples/spinner-sample')).SpinnerSample
  },
  async '/components/stepper'() {
    return (await import('./samples/stepper-sample')).StepperSample
  },
  async '/components/swipe-action'() {
    return (await import('./samples/swipe-action-sample')).SwipeActionSample
  },
  async '/components/switch'() {
    return (await import('./samples/switch-sample')).SwitchSample
  },
  async '/components/tab-bar'() {
    return (await import('./samples/tab-bar-sample')).TabBarSample
  },
  async '/components/table'() {
    return (await import('./samples/table-sample')).TableSample
  },
  async '/components/tabs'() {
    return (await import('./samples/tabs-sample')).TabsSample
  },
  async '/components/tag'() {
    return (await import('./samples/tag-sample')).TagSample
  },
  async '/components/tags-input'() {
    return (await import('./samples/tags-input-sample')).TagsInputSample
  },
  async '/components/text-editors'() {
    return (await import('./samples/text-editors-sample')).TextEditorsSample
  },
  async '/components/text-field'() {
    return (await import('./samples/text-field-sample')).TextFieldSample
  },
  async '/components/textarea'() {
    return (await import('./samples/textarea-sample')).TextareaSample
  },
  async '/components/theme-toggle'() {
    return (await import('./samples/theme-toggle-sample')).ThemeToggleSample
  },
  async '/components/timeline'() {
    return (await import('./samples/timeline-sample')).TimelineSample
  },
  async '/components/toast'() {
    return (await import('./samples/toast-sample')).ToastSample
  },
  async '/components/toggle'() {
    return (await import('./samples/toggle-sample')).ToggleSample
  },
  async '/components/toggle-group'() {
    return (await import('./samples/toggle-group-sample')).ToggleGroupSample
  },
  async '/components/tooltip'() {
    return (await import('./samples/tooltip-sample')).TooltipSample
  },
  async '/components/trace'() {
    return (await import('./samples/trace-sample')).TraceSample
  },
  async '/components/tree-view'() {
    return (await import('./samples/tree-view-sample')).TreeViewSample
  },
  async '/components/typewriter'() {
    return (await import('./samples/typewriter-sample')).TypewriterSample
  },
  async '/components/utility-buttons'() {
    return (await import('./samples/utility-buttons-sample'))
      .UtilityButtonsSample
  },
  async '/components/video-player'() {
    return (await import('./samples/video-player-sample')).VideoPlayerSample
  },
  async '/components/wheel-picker'() {
    return (await import('./samples/wheel-picker-sample')).WheelPickerSample
  },
}
