// Written by scripts/wall-parts.mjs. Run it after adding a showcase.
import type { ComponentType } from 'react'

export const showcaseLoaders: Record<string, () => Promise<ComponentType>> = {
  async '/components/accordion'() {
    return (await import('@/examples/layout/accordion-showcase'))
      .AccordionShowcase
  },
  async '/components/account-switcher'() {
    return (await import('@/examples/people/account-switcher-showcase'))
      .AccountSwitcherShowcase
  },
  async '/components/action-sheet'() {
    return (await import('@/examples/overlays/action-sheet-showcase'))
      .ActionSheetShowcase
  },
  async '/components/activity-feed'() {
    return (await import('@/examples/lists-and-tables/activity-feed-showcase'))
      .ActivityFeedShowcase
  },
  async '/components/activity-gauge'() {
    return (await import('@/examples/charts/activity-gauge-showcase'))
      .ActivityGaugeShowcase
  },
  async '/components/add-to-calendar'() {
    return (await import('@/examples/dates-and-times/add-to-calendar-showcase'))
      .AddToCalendarShowcase
  },
  async '/components/address-book'() {
    return (await import('@/examples/maps-and-places/address-book-showcase'))
      .AddressBookShowcase
  },
  async '/components/address-search'() {
    return (await import('@/examples/maps-and-places/address-search-showcase'))
      .AddressSearchShowcase
  },
  async '/components/alert'() {
    return (await import('@/examples/feedback/alert-showcase')).AlertShowcase
  },
  async '/components/alert-dialog'() {
    return (await import('@/examples/overlays/alert-dialog-showcase'))
      .AlertDialogShowcase
  },
  async '/components/app-bar'() {
    return (await import('@/examples/navigation/app-bar-showcase'))
      .AppBarShowcase
  },
  async '/components/approval-card'() {
    return (await import('@/examples/ai/approval-card-showcase'))
      .ApprovalCardShowcase
  },
  async '/components/article-screen'() {
    return (await import('@/examples/screens/article-screen-showcase'))
      .ArticleScreenShowcase
  },
  async '/components/aspect-ratio'() {
    return (await import('@/examples/layout/aspect-ratio-showcase'))
      .AspectRatioShowcase
  },
  async '/components/attachment'() {
    return (await import('@/examples/chat/attachment-showcase'))
      .AttachmentShowcase
  },
  async '/components/audio-player'() {
    return (await import('@/examples/media/audio-player-showcase'))
      .AudioPlayerShowcase
  },
  async '/components/avatar'() {
    return (await import('@/examples/people/avatar-showcase')).AvatarShowcase
  },
  async '/components/background-pattern'() {
    return (await import('@/examples/layout/background-pattern-showcase'))
      .BackgroundPatternShowcase
  },
  async '/components/badge'() {
    return (await import('@/examples/words-and-labels/badge-showcase'))
      .BadgeShowcase
  },
  async '/components/badge-link'() {
    return (await import('@/examples/words-and-labels/badge-link-showcase'))
      .BadgeLinkShowcase
  },
  async '/components/bars-with-line'() {
    return (await import('@/examples/charts/bars-with-line-showcase'))
      .BarsWithLineShowcase
  },
  async '/components/bill-splitter'() {
    return (await import('@/examples/shop/bill-splitter-showcase'))
      .BillSplitterShowcase
  },
  async '/components/body-map'() {
    return (await import('@/examples/choices/body-map-showcase'))
      .BodyMapShowcase
  },
  async '/components/brand-icon'() {
    return (await import('@/examples/icons/brand-icon-showcase'))
      .BrandIconShowcase
  },
  async '/components/breadcrumb'() {
    return (await import('@/examples/navigation/breadcrumb-showcase'))
      .BreadcrumbShowcase
  },
  async '/components/breath-pacer'() {
    return (await import('@/examples/play/breath-pacer-showcase'))
      .BreathPacerShowcase
  },
  async '/components/bubble'() {
    return (await import('@/examples/chat/bubble-showcase')).BubbleShowcase
  },
  async '/components/bubble-choice'() {
    return (await import('@/examples/choices/bubble-choice-showcase'))
      .BubbleChoiceShowcase
  },
  async '/components/button'() {
    return (await import('@/examples/buttons/button-showcase')).ButtonShowcase
  },
  async '/components/button-group'() {
    return (await import('@/examples/buttons/button-group-showcase'))
      .ButtonGroupShowcase
  },
  async '/components/buy-bar'() {
    return (await import('@/examples/shop/buy-bar-showcase')).BuyBarShowcase
  },
  async '/components/calendar'() {
    return (await import('@/examples/dates-and-times/calendar-showcase'))
      .CalendarShowcase
  },
  async '/components/call-screen'() {
    return (await import('@/examples/screens/call-screen-showcase'))
      .CallScreenShowcase
  },
  async '/components/camera-capture'() {
    return (await import('@/examples/media/camera-capture-showcase'))
      .CameraCaptureShowcase
  },
  async '/components/candle-timer'() {
    return (await import('@/examples/dates-and-times/candle-timer-showcase'))
      .CandleTimerShowcase
  },
  async '/components/candlestick-chart'() {
    return (await import('@/examples/charts/candlestick-chart-showcase'))
      .CandlestickChartShowcase
  },
  async '/components/card'() {
    return (await import('@/examples/layout/card-showcase')).CardShowcase
  },
  async '/components/card-wallet'() {
    return (await import('@/examples/play/card-wallet-showcase'))
      .CardWalletShowcase
  },
  async '/components/carousel'() {
    return (await import('@/examples/layout/carousel-showcase'))
      .CarouselShowcase
  },
  async '/components/cascade-picker'() {
    return (await import('@/examples/choices/cascade-picker-showcase'))
      .CascadePickerShowcase
  },
  async '/components/category-tree'() {
    return (await import('@/examples/lists-and-tables/category-tree-showcase'))
      .CategoryTreeShowcase
  },
  async '/components/chart'() {
    return (await import('@/examples/charts/chart-showcase')).ChartShowcase
  },
  async '/components/chat-input'() {
    return (await import('@/examples/chat/chat-input-showcase'))
      .ChatInputShowcase
  },
  async '/components/check-email-screen'() {
    return (await import('@/examples/screens/check-email-screen-showcase'))
      .CheckEmailScreenShowcase
  },
  async '/components/checkbox'() {
    return (await import('@/examples/choices/checkbox-showcase'))
      .CheckboxShowcase
  },
  async '/components/chip-group'() {
    return (await import('@/examples/choices/chip-group-showcase'))
      .ChipGroupShowcase
  },
  async '/components/choice-card'() {
    return (await import('@/examples/choices/choice-card-showcase'))
      .ChoiceCardShowcase
  },
  async '/components/code-block'() {
    return (await import('@/examples/words-and-labels/code-block-showcase'))
      .CodeBlockShowcase
  },
  async '/components/code-scanner'() {
    return (await import('@/examples/media/code-scanner-showcase'))
      .CodeScannerShowcase
  },
  async '/components/collapsible'() {
    return (await import('@/examples/layout/collapsible-showcase'))
      .CollapsibleShowcase
  },
  async '/components/color-picker'() {
    return (await import('@/examples/choices/color-picker-showcase'))
      .ColorPickerShowcase
  },
  async '/components/combobox'() {
    return (await import('@/examples/choices/combobox-showcase'))
      .ComboboxShowcase
  },
  async '/components/command'() {
    return (await import('@/examples/overlays/command-showcase'))
      .CommandShowcase
  },
  async '/components/comment-thread'() {
    return (await import('@/examples/chat/comment-thread-showcase'))
      .CommentThreadShowcase
  },
  async '/components/compare-changes'() {
    return (
      await import('@/examples/words-and-labels/compare-changes-showcase')
    ).CompareChangesShowcase
  },
  async '/components/compass-field'() {
    return (await import('@/examples/ai/compass-field-showcase'))
      .CompassFieldShowcase
  },
  async '/components/confetti'() {
    return (await import('@/examples/feedback/confetti-showcase'))
      .ConfettiShowcase
  },
  async '/components/confidence-text'() {
    return (await import('@/examples/ai/confidence-text-showcase'))
      .ConfidenceTextShowcase
  },
  async '/components/confirm-slider'() {
    return (await import('@/examples/buttons/confirm-slider-showcase'))
      .ConfirmSliderShowcase
  },
  async '/components/context-menu'() {
    return (await import('@/examples/overlays/context-menu-showcase'))
      .ContextMenuShowcase
  },
  async '/components/copy-button'() {
    return (await import('@/examples/buttons/copy-button-showcase'))
      .CopyButtonShowcase
  },
  async '/components/countdown'() {
    return (await import('@/examples/dates-and-times/countdown-showcase'))
      .CountdownShowcase
  },
  async '/components/coupon-field'() {
    return (await import('@/examples/shop/coupon-field-showcase'))
      .CouponFieldShowcase
  },
  async '/components/coupon-wallet'() {
    return (await import('@/examples/shop/coupon-wallet-showcase'))
      .CouponWalletShowcase
  },
  async '/components/credit-card'() {
    return (await import('@/examples/shop/credit-card-showcase'))
      .CreditCardShowcase
  },
  async '/components/dashboard-screen'() {
    return (await import('@/examples/screens/dashboard-screen-showcase'))
      .DashboardScreenShowcase
  },
  async '/components/data-table'() {
    return (await import('@/examples/lists-and-tables/data-table-showcase'))
      .DataTableShowcase
  },
  async '/components/date-picker'() {
    return (await import('@/examples/dates-and-times/date-picker-showcase'))
      .DatePickerShowcase
  },
  async '/components/day-agenda'() {
    return (await import('@/examples/dates-and-times/day-agenda-showcase'))
      .DayAgendaShowcase
  },
  async '/components/day-ring'() {
    return (await import('@/examples/dates-and-times/day-ring-showcase'))
      .DayRingShowcase
  },
  async '/components/deep-carousel'() {
    return (await import('@/examples/layout/deep-carousel-showcase'))
      .DeepCarouselShowcase
  },
  async '/components/departure-board'() {
    return (await import('@/examples/motion/departure-board-showcase'))
      .DepartureBoardShowcase
  },
  async '/components/detail-list'() {
    return (await import('@/examples/lists-and-tables/detail-list-showcase'))
      .DetailListShowcase
  },
  async '/components/developing-photo'() {
    return (await import('@/examples/play/developing-photo-showcase'))
      .DevelopingPhotoShowcase
  },
  async '/components/dial'() {
    return (await import('@/examples/sliders/dial-showcase')).DialShowcase
  },
  async '/components/dialog'() {
    return (await import('@/examples/overlays/dialog-showcase')).DialogShowcase
  },
  async '/components/dictation-button'() {
    return (await import('@/examples/chat/dictation-button-showcase'))
      .DictationButtonShowcase
  },
  async '/components/direction'() {
    return (await import('@/examples/design/direction-showcase'))
      .DirectionShowcase
  },
  async '/components/document-viewer'() {
    return (await import('@/examples/media/document-viewer-showcase'))
      .DocumentViewerShowcase
  },
  async '/components/dot'() {
    return (await import('@/examples/words-and-labels/dot-showcase'))
      .DotShowcase
  },
  async '/components/dot-globe'() {
    return (await import('@/examples/maps-and-places/dot-globe-showcase'))
      .DotGlobeShowcase
  },
  async '/components/double-tap-like'() {
    return (await import('@/examples/media/double-tap-like-showcase'))
      .DoubleTapLikeShowcase
  },
  async '/components/download-list'() {
    return (await import('@/examples/feedback/download-list-showcase'))
      .DownloadListShowcase
  },
  async '/components/drop-to-add'() {
    return (await import('@/examples/lists-and-tables/drop-to-add-showcase'))
      .DropToAddShowcase
  },
  async '/components/dropdown-menu'() {
    return (await import('@/examples/overlays/dropdown-menu-showcase'))
      .DropdownMenuShowcase
  },
  async '/components/eclipse'() {
    return (await import('@/examples/ai/eclipse-showcase')).EclipseShowcase
  },
  async '/components/editable-text'() {
    return (await import('@/examples/fields/editable-text-showcase'))
      .EditableTextShowcase
  },
  async '/components/emoji-picker'() {
    return (await import('@/examples/choices/emoji-picker-showcase'))
      .EmojiPickerShowcase
  },
  async '/components/empty'() {
    return (await import('@/examples/feedback/empty-showcase')).EmptyShowcase
  },
  async '/components/entrance'() {
    return (await import('@/examples/motion/entrance-showcase'))
      .EntranceShowcase
  },
  async '/components/envelope'() {
    return (await import('@/examples/play/envelope-showcase')).EnvelopeShowcase
  },
  async '/components/event-calendar'() {
    return (await import('@/examples/dates-and-times/event-calendar-showcase'))
      .EventCalendarShowcase
  },
  async '/components/expanding-card'() {
    return (await import('@/examples/overlays/expanding-card-showcase'))
      .ExpandingCardShowcase
  },
  async '/components/feature-tour'() {
    return (await import('@/examples/overlays/feature-tour-showcase'))
      .FeatureTourShowcase
  },
  async '/components/featured-icon'() {
    return (await import('@/examples/icons/featured-icon-showcase'))
      .FeaturedIconShowcase
  },
  async '/components/field'() {
    return (await import('@/examples/fields/field-showcase')).FieldShowcase
  },
  async '/components/file-browser'() {
    return (await import('@/examples/lists-and-tables/file-browser-showcase'))
      .FileBrowserShowcase
  },
  async '/components/file-icon'() {
    return (await import('@/examples/icons/file-icon-showcase'))
      .FileIconShowcase
  },
  async '/components/file-upload'() {
    return (await import('@/examples/media/file-upload-showcase'))
      .FileUploadShowcase
  },
  async '/components/filter-bar'() {
    return (await import('@/examples/choices/filter-bar-showcase'))
      .FilterBarShowcase
  },
  async '/components/flag'() {
    return (await import('@/examples/icons/flag-showcase')).FlagShowcase
  },
  async '/components/flashcards'() {
    return (await import('@/examples/play/flashcards-showcase'))
      .FlashcardsShowcase
  },
  async '/components/flip-card'() {
    return (await import('@/examples/motion/flip-card-showcase'))
      .FlipCardShowcase
  },
  async '/components/floating-bubble'() {
    return (await import('@/examples/buttons/floating-bubble-showcase'))
      .FloatingBubbleShowcase
  },
  async '/components/floating-button'() {
    return (await import('@/examples/buttons/floating-button-showcase'))
      .FloatingButtonShowcase
  },
  async '/components/floating-toolbar'() {
    return (await import('@/examples/buttons/floating-toolbar-showcase'))
      .FloatingToolbarShowcase
  },
  async '/components/flock'() {
    return (await import('@/examples/ai/flock-showcase')).FlockShowcase
  },
  async '/components/floor-plan'() {
    return (await import('@/examples/maps-and-places/floor-plan-showcase'))
      .FloorPlanShowcase
  },
  async '/components/flying-comments'() {
    return (await import('@/examples/chat/flying-comments-showcase'))
      .FlyingCommentsShowcase
  },
  async '/components/flying-progress'() {
    return (await import('@/examples/feedback/flying-progress-showcase'))
      .FlyingProgressShowcase
  },
  async '/components/folded-paper'() {
    return (await import('@/examples/ai/folded-paper-showcase'))
      .FoldedPaperShowcase
  },
  async '/components/form'() {
    return (await import('@/examples/fields/form-showcase')).FormShowcase
  },
  async '/components/frozen-card'() {
    return (await import('@/examples/play/frozen-card-showcase'))
      .FrozenCardShowcase
  },
  async '/components/funnel-chart'() {
    return (await import('@/examples/charts/funnel-chart-showcase'))
      .FunnelChartShowcase
  },
  async '/components/gauge'() {
    return (await import('@/examples/charts/gauge-showcase')).GaugeShowcase
  },
  async '/components/gift-card'() {
    return (await import('@/examples/shop/gift-card-showcase')).GiftCardShowcase
  },
  async '/components/glass'() {
    return (await import('@/examples/layout/glass-showcase')).GlassShowcase
  },
  async '/components/glow-border'() {
    return (await import('@/examples/motion/glow-border-showcase'))
      .GlowBorderShowcase
  },
  async '/components/goal-bar'() {
    return (await import('@/examples/charts/goal-bar-showcase')).GoalBarShowcase
  },
  async '/components/gradient-picker'() {
    return (await import('@/examples/choices/gradient-picker-showcase'))
      .GradientPickerShowcase
  },
  async '/components/grouped-bars'() {
    return (await import('@/examples/charts/grouped-bars-showcase'))
      .GroupedBarsShowcase
  },
  async '/components/guest-picker'() {
    return (await import('@/examples/choices/guest-picker-showcase'))
      .GuestPickerShowcase
  },
  async '/components/habit-garden'() {
    return (await import('@/examples/play/habit-garden-showcase'))
      .HabitGardenShowcase
  },
  async '/components/header-navigation'() {
    return (await import('@/examples/navigation/header-navigation-showcase'))
      .HeaderNavigationShowcase
  },
  async '/components/heat-map'() {
    return (await import('@/examples/charts/heat-map-showcase')).HeatMapShowcase
  },
  async '/components/highlight-text'() {
    return (await import('@/examples/words-and-labels/highlight-text-showcase'))
      .HighlightTextShowcase
  },
  async '/components/hint'() {
    return (await import('@/examples/overlays/hint-showcase')).HintShowcase
  },
  async '/components/hover-card'() {
    return (await import('@/examples/overlays/hover-card-showcase'))
      .HoverCardShowcase
  },
  async '/components/hundred-squares'() {
    return (await import('@/examples/charts/hundred-squares-showcase'))
      .HundredSquaresShowcase
  },
  async '/components/icon'() {
    return (await import('@/examples/icons/icon-showcase')).IconShowcase
  },
  async '/components/identity-check-screen'() {
    return (await import('@/examples/screens/identity-check-screen-showcase'))
      .IdentityCheckScreenShowcase
  },
  async '/components/illustrations'() {
    return (await import('@/examples/illustrations/illustrations-showcase'))
      .IllustrationsShowcase
  },
  async '/components/image-comparison'() {
    return (await import('@/examples/media/image-comparison-showcase'))
      .ImageComparisonShowcase
  },
  async '/components/image-cropper'() {
    return (await import('@/examples/media/image-cropper-showcase'))
      .ImageCropperShowcase
  },
  async '/components/image-picker'() {
    return (await import('@/examples/media/image-picker-showcase'))
      .ImagePickerShowcase
  },
  async '/components/image-viewer'() {
    return (await import('@/examples/media/image-viewer-showcase'))
      .ImageViewerShowcase
  },
  async '/components/index-bar'() {
    return (await import('@/examples/navigation/index-bar-showcase'))
      .IndexBarShowcase
  },
  async '/components/inline-cta'() {
    return (await import('@/examples/layout/inline-cta-showcase'))
      .InlineCtaShowcase
  },
  async '/components/input-group'() {
    return (await import('@/examples/fields/input-group-showcase'))
      .InputGroupShowcase
  },
  async '/components/input-otp'() {
    return (await import('@/examples/fields/input-otp-showcase'))
      .InputOTPShowcase
  },
  async '/components/interval-timer'() {
    return (await import('@/examples/dates-and-times/interval-timer-showcase'))
      .IntervalTimerShowcase
  },
  async '/components/item'() {
    return (await import('@/examples/lists-and-tables/item-showcase'))
      .ItemShowcase
  },
  async '/components/journey-line'() {
    return (await import('@/examples/maps-and-places/journey-line-showcase'))
      .JourneyLineShowcase
  },
  async '/components/kanban-board'() {
    return (await import('@/examples/lists-and-tables/kanban-board-showcase'))
      .KanbanBoardShowcase
  },
  async '/components/kbd'() {
    return (await import('@/examples/words-and-labels/kbd-showcase'))
      .KbdShowcase
  },
  async '/components/keyboard-form'() {
    return (await import('@/examples/fields/keyboard-form-showcase'))
      .KeyboardFormShowcase
  },
  async '/components/label'() {
    return (await import('@/examples/fields/label-showcase')).LabelShowcase
  },
  async '/components/language-picker'() {
    return (await import('@/examples/choices/language-picker-showcase'))
      .LanguagePickerShowcase
  },
  async '/components/leaderboard'() {
    return (await import('@/examples/play/leaderboard-showcase'))
      .LeaderboardShowcase
  },
  async '/components/lesson-path'() {
    return (await import('@/examples/play/lesson-path-showcase'))
      .LessonPathShowcase
  },
  async '/components/link-preview'() {
    return (await import('@/examples/chat/link-preview-showcase'))
      .LinkPreviewShowcase
  },
  async '/components/list-footer'() {
    return (await import('@/examples/lists-and-tables/list-footer-showcase'))
      .ListFooterShowcase
  },
  async '/components/listener'() {
    return (await import('@/examples/ai/listener-showcase')).ListenerShowcase
  },
  async '/components/live-chart'() {
    return (await import('@/examples/charts/live-chart-showcase'))
      .LiveChartShowcase
  },
  async '/components/live-pill'() {
    return (await import('@/examples/feedback/live-pill-showcase'))
      .LivePillShowcase
  },
  async '/components/loading-cover'() {
    return (await import('@/examples/feedback/loading-cover-showcase'))
      .LoadingCoverShowcase
  },
  async '/components/location-picker'() {
    return (await import('@/examples/maps-and-places/location-picker-showcase'))
      .LocationPickerShowcase
  },
  async '/components/lyrics'() {
    return (await import('@/examples/media/lyrics-showcase')).LyricsShowcase
  },
  async '/components/map-stops'() {
    return (await import('@/examples/maps-and-places/map-stops-showcase'))
      .MapStopsShowcase
  },
  async '/components/markdown'() {
    return (await import('@/examples/words-and-labels/markdown-showcase'))
      .MarkdownShowcase
  },
  async '/components/marker'() {
    return (await import('@/examples/words-and-labels/marker-showcase'))
      .MarkerShowcase
  },
  async '/components/marquee'() {
    return (await import('@/examples/motion/marquee-showcase')).MarqueeShowcase
  },
  async '/components/masked-field'() {
    return (await import('@/examples/fields/masked-field-showcase'))
      .MaskedFieldShowcase
  },
  async '/components/masonry'() {
    return (await import('@/examples/layout/masonry-showcase')).MasonryShowcase
  },
  async '/components/match-score'() {
    return (await import('@/examples/play/match-score-showcase'))
      .MatchScoreShowcase
  },
  async '/components/memory-shelf'() {
    return (await import('@/examples/ai/memory-shelf-showcase'))
      .MemoryShelfShowcase
  },
  async '/components/mention-input'() {
    return (await import('@/examples/chat/mention-input-showcase'))
      .MentionInputShowcase
  },
  async '/components/menu-button'() {
    return (await import('@/examples/navigation/menu-button-showcase'))
      .MenuButtonShowcase
  },
  async '/components/menubar'() {
    return (await import('@/examples/navigation/menubar-showcase'))
      .MenubarShowcase
  },
  async '/components/mercury'() {
    return (await import('@/examples/ai/mercury-showcase')).MercuryShowcase
  },
  async '/components/message'() {
    return (await import('@/examples/chat/message-showcase')).MessageShowcase
  },
  async '/components/message-scroller'() {
    return (await import('@/examples/chat/message-scroller-showcase'))
      .MessageScrollerShowcase
  },
  async '/components/metric'() {
    return (await import('@/examples/charts/metric-showcase')).MetricShowcase
  },
  async '/components/mini-player'() {
    return (await import('@/examples/media/mini-player-showcase'))
      .MiniPlayerShowcase
  },
  async '/components/mobile-app-store-buttons'() {
    return (
      await import('@/examples/buttons/mobile-app-store-buttons-showcase')
    ).MobileAppStoreButtonsShowcase
  },
  async '/components/model-selector'() {
    return (await import('@/examples/ai/model-selector-showcase'))
      .ModelSelectorShowcase
  },
  async '/components/money-field'() {
    return (await import('@/examples/fields/money-field-showcase'))
      .MoneyFieldShowcase
  },
  async '/components/money-flow'() {
    return (await import('@/examples/charts/money-flow-showcase'))
      .MoneyFlowShowcase
  },
  async '/components/month-picker'() {
    return (await import('@/examples/dates-and-times/month-picker-showcase'))
      .MonthPickerShowcase
  },
  async '/components/mood-slider'() {
    return (await import('@/examples/sliders/mood-slider-showcase'))
      .MoodSliderShowcase
  },
  async '/components/moon-dial'() {
    return (await import('@/examples/dates-and-times/moon-dial-showcase'))
      .MoonDialShowcase
  },
  async '/components/morph-button'() {
    return (await import('@/examples/buttons/morph-button-showcase'))
      .MorphButtonShowcase
  },
  async '/components/moving-background'() {
    return (await import('@/examples/motion/moving-background-showcase'))
      .MovingBackgroundShowcase
  },
  async '/components/multi-select'() {
    return (await import('@/examples/choices/multi-select-showcase'))
      .MultiSelectShowcase
  },
  async '/components/native-select'() {
    return (await import('@/examples/choices/native-select-showcase'))
      .NativeSelectShowcase
  },
  async '/components/nav-bar'() {
    return (await import('@/examples/navigation/nav-bar-showcase'))
      .NavBarShowcase
  },
  async '/components/navigation-menu'() {
    return (await import('@/examples/navigation/navigation-menu-showcase'))
      .NavigationMenuShowcase
  },
  async '/components/notice-bar'() {
    return (await import('@/examples/feedback/notice-bar-showcase'))
      .NoticeBarShowcase
  },
  async '/components/notification-stack'() {
    return (await import('@/examples/feedback/notification-stack-showcase'))
      .NotificationStackShowcase
  },
  async '/components/number-field'() {
    return (await import('@/examples/fields/number-field-showcase'))
      .NumberFieldShowcase
  },
  async '/components/number-keypad'() {
    return (await import('@/examples/fields/number-keypad-showcase'))
      .NumberKeypadShowcase
  },
  async '/components/number-ticker'() {
    return (await import('@/examples/motion/number-ticker-showcase'))
      .NumberTickerShowcase
  },
  async '/components/offline-outbox'() {
    return (await import('@/examples/feedback/offline-outbox-showcase'))
      .OfflineOutboxShowcase
  },
  async '/components/one-line'() {
    return (await import('@/examples/ai/one-line-showcase')).OneLineShowcase
  },
  async '/components/order-summary'() {
    return (await import('@/examples/shop/order-summary-showcase'))
      .OrderSummaryShowcase
  },
  async '/components/page-header'() {
    return (await import('@/examples/navigation/page-header-showcase'))
      .PageHeaderShowcase
  },
  async '/components/pagination'() {
    return (await import('@/examples/navigation/pagination-showcase'))
      .PaginationShowcase
  },
  async '/components/parallax-header'() {
    return (await import('@/examples/motion/parallax-header-showcase'))
      .ParallaxHeaderShowcase
  },
  async '/components/passport-stamps'() {
    return (await import('@/examples/play/passport-stamps-showcase'))
      .PassportStampsShowcase
  },
  async '/components/password-field'() {
    return (await import('@/examples/fields/password-field-showcase'))
      .PasswordFieldShowcase
  },
  async '/components/pay-in-parts'() {
    return (await import('@/examples/shop/pay-in-parts-showcase'))
      .PayInPartsShowcase
  },
  async '/components/peek'() {
    return (await import('@/examples/overlays/peek-showcase')).PeekShowcase
  },
  async '/components/permission-preview'() {
    return (await import('@/examples/feedback/permission-preview-showcase'))
      .PermissionPreviewShowcase
  },
  async '/components/phone-field'() {
    return (await import('@/examples/fields/phone-field-showcase'))
      .PhoneFieldShowcase
  },
  async '/components/photo-grid'() {
    return (await import('@/examples/media/photo-grid-showcase'))
      .PhotoGridShowcase
  },
  async '/components/photo-pile'() {
    return (await import('@/examples/play/photo-pile-showcase'))
      .PhotoPileShowcase
  },
  async '/components/picture'() {
    return (await import('@/examples/media/picture-showcase')).PictureShowcase
  },
  async '/components/pie-chart'() {
    return (await import('@/examples/charts/pie-chart-showcase'))
      .PieChartShowcase
  },
  async '/components/pill-pack'() {
    return (await import('@/examples/play/pill-pack-showcase')).PillPackShowcase
  },
  async '/components/places-map'() {
    return (await import('@/examples/maps-and-places/places-map-showcase'))
      .PlacesMapShowcase
  },
  async '/components/plan-comparison'() {
    return (await import('@/examples/shop/plan-comparison-showcase'))
      .PlanComparisonShowcase
  },
  async '/components/play-button'() {
    return (await import('@/examples/media/play-button-showcase'))
      .PlayButtonShowcase
  },
  async '/components/poll'() {
    return (await import('@/examples/choices/poll-showcase')).PollShowcase
  },
  async '/components/popover'() {
    return (await import('@/examples/overlays/popover-showcase'))
      .PopoverShowcase
  },
  async '/components/price-range'() {
    return (await import('@/examples/sliders/price-range-showcase'))
      .PriceRangeShowcase
  },
  async '/components/price-tug'() {
    return (await import('@/examples/sliders/price-tug-showcase'))
      .PriceTugShowcase
  },
  async '/components/problem-screen'() {
    return (await import('@/examples/screens/problem-screen-showcase'))
      .ProblemScreenShowcase
  },
  async '/components/product-options'() {
    return (await import('@/examples/shop/product-options-showcase'))
      .ProductOptionsShowcase
  },
  async '/components/profile-header'() {
    return (await import('@/examples/layout/profile-header-showcase'))
      .ProfileHeaderShowcase
  },
  async '/components/progress'() {
    return (await import('@/examples/feedback/progress-showcase'))
      .ProgressShowcase
  },
  async '/components/progress-steps'() {
    return (await import('@/examples/navigation/progress-steps-showcase'))
      .ProgressStepsShowcase
  },
  async '/components/project-timeline'() {
    return (
      await import('@/examples/dates-and-times/project-timeline-showcase')
    ).ProjectTimelineShowcase
  },
  async '/components/prompt-suggestions'() {
    return (await import('@/examples/ai/prompt-suggestions-showcase'))
      .PromptSuggestionsShowcase
  },
  async '/components/pull-to-refresh'() {
    return (await import('@/examples/feedback/pull-to-refresh-showcase'))
      .PullToRefreshShowcase
  },
  async '/components/punch-card'() {
    return (await import('@/examples/play/punch-card-showcase'))
      .PunchCardShowcase
  },
  async '/components/qr-code'() {
    return (await import('@/examples/media/qr-code-showcase')).QrCodeShowcase
  },
  async '/components/questionnaire'() {
    return (await import('@/examples/choices/questionnaire-showcase'))
      .QuestionnaireShowcase
  },
  async '/components/radar-chart'() {
    return (await import('@/examples/charts/radar-chart-showcase'))
      .RadarChartShowcase
  },
  async '/components/radio-group'() {
    return (await import('@/examples/choices/radio-group-showcase'))
      .RadioGroupShowcase
  },
  async '/components/radio-tuner'() {
    return (await import('@/examples/sliders/radio-tuner-showcase'))
      .RadioTunerShowcase
  },
  async '/components/ranked-list'() {
    return (await import('@/examples/charts/ranked-list-showcase'))
      .RankedListShowcase
  },
  async '/components/rate-app'() {
    return (await import('@/examples/feedback/rate-app-showcase'))
      .RateAppShowcase
  },
  async '/components/rating'() {
    return (await import('@/examples/choices/rating-showcase')).RatingShowcase
  },
  async '/components/reaction-picker'() {
    return (await import('@/examples/chat/reaction-picker-showcase'))
      .ReactionPickerShowcase
  },
  async '/components/receipt-printer'() {
    return (await import('@/examples/play/receipt-printer-showcase'))
      .ReceiptPrinterShowcase
  },
  async '/components/reorder-list'() {
    return (await import('@/examples/lists-and-tables/reorder-list-showcase'))
      .ReorderListShowcase
  },
  async '/components/repeat-picker'() {
    return (await import('@/examples/dates-and-times/repeat-picker-showcase'))
      .RepeatPickerShowcase
  },
  async '/components/reply-actions'() {
    return (await import('@/examples/ai/reply-actions-showcase'))
      .ReplyActionsShowcase
  },
  async '/components/resizable'() {
    return (await import('@/examples/layout/resizable-showcase'))
      .ResizableShowcase
  },
  async '/components/return-items'() {
    return (await import('@/examples/shop/return-items-showcase'))
      .ReturnItemsShowcase
  },
  async '/components/review-summary'() {
    return (await import('@/examples/shop/review-summary-showcase'))
      .ReviewSummaryShowcase
  },
  async '/components/ripple-code'() {
    return (await import('@/examples/words-and-labels/ripple-code-showcase'))
      .RippleCodeShowcase
  },
  async '/components/rotating-words'() {
    return (await import('@/examples/motion/rotating-words-showcase'))
      .RotatingWordsShowcase
  },
  async '/components/run-splits'() {
    return (await import('@/examples/maps-and-places/run-splits-showcase'))
      .RunSplitsShowcase
  },
  async '/components/sand-plate'() {
    return (await import('@/examples/ai/sand-plate-showcase')).SandPlateShowcase
  },
  async '/components/saved-cards'() {
    return (await import('@/examples/shop/saved-cards-showcase'))
      .SavedCardsShowcase
  },
  async '/components/savings-jar'() {
    return (await import('@/examples/play/savings-jar-showcase'))
      .SavingsJarShowcase
  },
  async '/components/scatter-chart'() {
    return (await import('@/examples/charts/scatter-chart-showcase'))
      .ScatterChartShowcase
  },
  async '/components/scratch-card'() {
    return (await import('@/examples/play/scratch-card-showcase'))
      .ScratchCardShowcase
  },
  async '/components/scroll-area'() {
    return (await import('@/examples/layout/scroll-area-showcase'))
      .ScrollAreaShowcase
  },
  async '/components/scroll-fade'() {
    return (await import('@/examples/layout/scroll-fade-showcase'))
      .ScrollFadeShowcase
  },
  async '/components/scroll-progress'() {
    return (await import('@/examples/navigation/scroll-progress-showcase'))
      .ScrollProgressShowcase
  },
  async '/components/search-bar'() {
    return (await import('@/examples/fields/search-bar-showcase'))
      .SearchBarShowcase
  },
  async '/components/search-screen'() {
    return (await import('@/examples/screens/search-screen-showcase'))
      .SearchScreenShowcase
  },
  async '/components/seat-map'() {
    return (await import('@/examples/maps-and-places/seat-map-showcase'))
      .SeatMapShowcase
  },
  async '/components/section-footer'() {
    return (await import('@/examples/layout/section-footer-showcase'))
      .SectionFooterShowcase
  },
  async '/components/section-header'() {
    return (await import('@/examples/layout/section-header-showcase'))
      .SectionHeaderShowcase
  },
  async '/components/section-list'() {
    return (await import('@/examples/lists-and-tables/section-list-showcase'))
      .SectionListShowcase
  },
  async '/components/select'() {
    return (await import('@/examples/choices/select-showcase')).SelectShowcase
  },
  async '/components/selection-bar'() {
    return (await import('@/examples/buttons/selection-bar-showcase'))
      .SelectionBarShowcase
  },
  async '/components/separator'() {
    return (await import('@/examples/layout/separator-showcase'))
      .SeparatorShowcase
  },
  async '/components/shape-loader'() {
    return (await import('@/examples/feedback/shape-loader-showcase'))
      .ShapeLoaderShowcase
  },
  async '/components/share-sheet'() {
    return (await import('@/examples/overlays/share-sheet-showcase'))
      .ShareSheetShowcase
  },
  async '/components/sheet'() {
    return (await import('@/examples/overlays/sheet-showcase')).SheetShowcase
  },
  async '/components/shimmer-text'() {
    return (await import('@/examples/motion/shimmer-text-showcase'))
      .ShimmerTextShowcase
  },
  async '/components/show-more'() {
    return (await import('@/examples/words-and-labels/show-more-showcase'))
      .ShowMoreShowcase
  },
  async '/components/shredder'() {
    return (await import('@/examples/play/shredder-showcase')).ShredderShowcase
  },
  async '/components/shutter-wheel'() {
    return (await import('@/examples/dates-and-times/shutter-wheel-showcase'))
      .ShutterWheelShowcase
  },
  async '/components/sidebar'() {
    return (await import('@/examples/navigation/sidebar-showcase'))
      .SidebarShowcase
  },
  async '/components/signature-pad'() {
    return (await import('@/examples/fields/signature-pad-showcase'))
      .SignaturePadShowcase
  },
  async '/components/signed-in-devices'() {
    return (
      await import('@/examples/lists-and-tables/signed-in-devices-showcase')
    ).SignedInDevicesShowcase
  },
  async '/components/size-guide'() {
    return (await import('@/examples/shop/size-guide-showcase'))
      .SizeGuideShowcase
  },
  async '/components/skeleton'() {
    return (await import('@/examples/feedback/skeleton-showcase'))
      .SkeletonShowcase
  },
  async '/components/slider'() {
    return (await import('@/examples/sliders/slider-showcase')).SliderShowcase
  },
  async '/components/social-button'() {
    return (await import('@/examples/buttons/social-button-showcase'))
      .SocialButtonShowcase
  },
  async '/components/sort-deck'() {
    return (await import('@/examples/play/sort-deck-showcase')).SortDeckShowcase
  },
  async '/components/sortable-grid'() {
    return (await import('@/examples/layout/sortable-grid-showcase'))
      .SortableGridShowcase
  },
  async '/components/source-peek'() {
    return (await import('@/examples/ai/source-peek-showcase'))
      .SourcePeekShowcase
  },
  async '/components/speed-dial'() {
    return (await import('@/examples/buttons/speed-dial-showcase'))
      .SpeedDialShowcase
  },
  async '/components/spinner'() {
    return (await import('@/examples/feedback/spinner-showcase'))
      .SpinnerShowcase
  },
  async '/components/split-button'() {
    return (await import('@/examples/buttons/split-button-showcase'))
      .SplitButtonShowcase
  },
  async '/components/split-view'() {
    return (await import('@/examples/layout/split-view-showcase'))
      .SplitViewShowcase
  },
  async '/components/stacked-meter'() {
    return (await import('@/examples/charts/stacked-meter-showcase'))
      .StackedMeterShowcase
  },
  async '/components/step-tray'() {
    return (await import('@/examples/overlays/step-tray-showcase'))
      .StepTrayShowcase
  },
  async '/components/stepper'() {
    return (await import('@/examples/navigation/stepper-showcase'))
      .StepperShowcase
  },
  async '/components/sticker-peel'() {
    return (await import('@/examples/play/sticker-peel-showcase'))
      .StickerPeelShowcase
  },
  async '/components/story-viewer'() {
    return (await import('@/examples/media/story-viewer-showcase'))
      .StoryViewerShowcase
  },
  async '/components/streak-map'() {
    return (await import('@/examples/charts/streak-map-showcase'))
      .StreakMapShowcase
  },
  async '/components/streaming-text'() {
    return (await import('@/examples/ai/streaming-text-showcase'))
      .StreamingTextShowcase
  },
  async '/components/success-screen'() {
    return (await import('@/examples/screens/success-screen-showcase'))
      .SuccessScreenShowcase
  },
  async '/components/sun-path'() {
    return (await import('@/examples/maps-and-places/sun-path-showcase'))
      .SunPathShowcase
  },
  async '/components/swipe-action'() {
    return (await import('@/examples/lists-and-tables/swipe-action-showcase'))
      .SwipeActionShowcase
  },
  async '/components/swipe-reply'() {
    return (await import('@/examples/chat/swipe-reply-showcase'))
      .SwipeReplyShowcase
  },
  async '/components/switch'() {
    return (await import('@/examples/choices/switch-showcase')).SwitchShowcase
  },
  async '/components/tab-bar'() {
    return (await import('@/examples/navigation/tab-bar-showcase'))
      .TabBarShowcase
  },
  async '/components/table'() {
    return (await import('@/examples/lists-and-tables/table-showcase'))
      .TableShowcase
  },
  async '/components/tabs'() {
    return (await import('@/examples/navigation/tabs-showcase')).TabsShowcase
  },
  async '/components/tag'() {
    return (await import('@/examples/words-and-labels/tag-showcase'))
      .TagShowcase
  },
  async '/components/tags-input'() {
    return (await import('@/examples/fields/tags-input-showcase'))
      .TagsInputShowcase
  },
  async '/components/tape-measure'() {
    return (await import('@/examples/sliders/tape-measure-showcase'))
      .TapeMeasureShowcase
  },
  async '/components/task-to-hour'() {
    return (await import('@/examples/dates-and-times/task-to-hour-showcase'))
      .TaskToHourShowcase
  },
  async '/components/tear-ticket'() {
    return (await import('@/examples/play/tear-ticket-showcase'))
      .TearTicketShowcase
  },
  async '/components/teleprompter'() {
    return (await import('@/examples/media/teleprompter-showcase'))
      .TeleprompterShowcase
  },
  async '/components/text-editors'() {
    return (await import('@/examples/fields/text-editors-showcase'))
      .TextEditorsShowcase
  },
  async '/components/text-field'() {
    return (await import('@/examples/fields/text-field-showcase'))
      .TextFieldShowcase
  },
  async '/components/text-link'() {
    return (await import('@/examples/words-and-labels/text-link-showcase'))
      .TextLinkShowcase
  },
  async '/components/textarea'() {
    return (await import('@/examples/fields/textarea-showcase'))
      .TextareaShowcase
  },
  async '/components/theme-toggle'() {
    return (await import('@/examples/theme/theme-toggle-showcase'))
      .ThemeToggleShowcase
  },
  async '/components/thinking-trail'() {
    return (await import('@/examples/ai/thinking-trail-showcase'))
      .ThinkingTrailShowcase
  },
  async '/components/thumb-menu'() {
    return (await import('@/examples/buttons/thumb-menu-showcase'))
      .ThumbMenuShowcase
  },
  async '/components/tide-chart'() {
    return (await import('@/examples/charts/tide-chart-showcase'))
      .TideChartShowcase
  },
  async '/components/tilt-card'() {
    return (await import('@/examples/motion/tilt-card-showcase'))
      .TiltCardShowcase
  },
  async '/components/time-picker'() {
    return (await import('@/examples/dates-and-times/time-picker-showcase'))
      .TimePickerShowcase
  },
  async '/components/time-slots'() {
    return (await import('@/examples/dates-and-times/time-slots-showcase'))
      .TimeSlotsShowcase
  },
  async '/components/time-zone-ribbon'() {
    return (
      await import('@/examples/dates-and-times/time-zone-ribbon-showcase')
    ).TimeZoneRibbonShowcase
  },
  async '/components/timeline'() {
    return (await import('@/examples/lists-and-tables/timeline-showcase'))
      .TimelineShowcase
  },
  async '/components/toast'() {
    return (await import('@/examples/feedback/toast-showcase')).ToastShowcase
  },
  async '/components/toggle'() {
    return (await import('@/examples/choices/toggle-showcase')).ToggleShowcase
  },
  async '/components/toggle-group'() {
    return (await import('@/examples/choices/toggle-group-showcase'))
      .ToggleGroupShowcase
  },
  async '/components/tooltip'() {
    return (await import('@/examples/overlays/tooltip-showcase'))
      .TooltipShowcase
  },
  async '/components/toss-bin'() {
    return (await import('@/examples/play/toss-bin-showcase')).TossBinShowcase
  },
  async '/components/tournament-bracket'() {
    return (await import('@/examples/play/tournament-bracket-showcase'))
      .TournamentBracketShowcase
  },
  async '/components/trace'() {
    return (await import('@/examples/ai/trace-showcase')).TraceShowcase
  },
  async '/components/tree-view'() {
    return (await import('@/examples/lists-and-tables/tree-view-showcase'))
      .TreeViewShowcase
  },
  async '/components/treemap'() {
    return (await import('@/examples/charts/treemap-showcase')).TreemapShowcase
  },
  async '/components/trend-line'() {
    return (await import('@/examples/charts/trend-line-showcase'))
      .TrendLineShowcase
  },
  async '/components/turning-medal'() {
    return (await import('@/examples/play/turning-medal-showcase'))
      .TurningMedalShowcase
  },
  async '/components/typewriter'() {
    return (await import('@/examples/motion/typewriter-showcase'))
      .TypewriterShowcase
  },
  async '/components/typing-dots'() {
    return (await import('@/examples/chat/typing-dots-showcase'))
      .TypingDotsShowcase
  },
  async '/components/undo-button'() {
    return (await import('@/examples/buttons/undo-button-showcase'))
      .UndoButtonShowcase
  },
  async '/components/utility-buttons'() {
    return (await import('@/examples/buttons/utility-buttons-showcase'))
      .UtilityButtonsShowcase
  },
  async '/components/video-feed'() {
    return (await import('@/examples/media/video-feed-showcase'))
      .VideoFeedShowcase
  },
  async '/components/video-player'() {
    return (await import('@/examples/media/video-player-showcase'))
      .VideoPlayerShowcase
  },
  async '/components/video-trimmer'() {
    return (await import('@/examples/media/video-trimmer-showcase'))
      .VideoTrimmerShowcase
  },
  async '/components/voice-note'() {
    return (await import('@/examples/chat/voice-note-showcase'))
      .VoiceNoteShowcase
  },
  async '/components/voice-orb'() {
    return (await import('@/examples/ai/voice-orb-showcase')).VoiceOrbShowcase
  },
  async '/components/waiting-shutter'() {
    return (await import('@/examples/play/waiting-shutter-showcase'))
      .WaitingShutterShowcase
  },
  async '/components/waterfall-chart'() {
    return (await import('@/examples/charts/waterfall-chart-showcase'))
      .WaterfallChartShowcase
  },
  async '/components/wave-progress'() {
    return (await import('@/examples/feedback/wave-progress-showcase'))
      .WaveProgressShowcase
  },
  async '/components/week-strip'() {
    return (await import('@/examples/dates-and-times/week-strip-showcase'))
      .WeekStripShowcase
  },
  async '/components/weekly-hours'() {
    return (await import('@/examples/dates-and-times/weekly-hours-showcase'))
      .WeeklyHoursShowcase
  },
  async '/components/weighing-scale'() {
    return (await import('@/examples/play/weighing-scale-showcase'))
      .WeighingScaleShowcase
  },
  async '/components/whats-new-screen'() {
    return (await import('@/examples/screens/whats-new-screen-showcase'))
      .WhatsNewScreenShowcase
  },
  async '/components/wheel-picker'() {
    return (await import('@/examples/sliders/wheel-picker-showcase'))
      .WheelPickerShowcase
  },
}
