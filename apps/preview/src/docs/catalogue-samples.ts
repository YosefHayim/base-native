import type { ComponentType } from 'react'

import type { CatalogueHref } from './component-groups'
import { AccordionSample } from './samples/accordion-sample'
import { ActionSheetSample } from './samples/action-sheet-sample'
import { ActivityFeedSample } from './samples/activity-feed-sample'
import { ActivityGaugeSample } from './samples/activity-gauge-sample'
import { AddressBookSample } from './samples/address-book-sample'
import { AddressSearchSample } from './samples/address-search-sample'
import { AlertDialogSample } from './samples/alert-dialog-sample'
import { AlertSample } from './samples/alert-sample'
import { AppBarSample } from './samples/app-bar-sample'
import { ApprovalCardSample } from './samples/approval-card-sample'
import { ArticleScreenSample } from './samples/article-screen-sample'
import { AskPermissionScreenSample } from './samples/ask-permission-screen-sample'
import { AspectRatioSample } from './samples/aspect-ratio-sample'
import { AttachmentSample } from './samples/attachment-sample'
import { AudioPlayerSample } from './samples/audio-player-sample'
import { AvatarSample } from './samples/avatar-sample'
import { BackgroundPatternSample } from './samples/background-pattern-sample'
import { BadgeLinkSample } from './samples/badge-link-sample'
import { BadgeSample } from './samples/badge-sample'
import { BarsWithLineSample } from './samples/bars-with-line-sample'
import { BillSplitterSample } from './samples/bill-splitter-sample'
import { BodyMapSample } from './samples/body-map-sample'
import { BrandIconSample } from './samples/brand-icon-sample'
import { BreadcrumbSample } from './samples/breadcrumb-sample'
import { BreathPacerSample } from './samples/breath-pacer-sample'
import { BubbleChoiceSample } from './samples/bubble-choice-sample'
import { BubbleSample } from './samples/bubble-sample'
import { ButtonGroupSample } from './samples/button-group-sample'
import { ButtonSample } from './samples/button-sample'
import { BuyBarSample } from './samples/buy-bar-sample'
import { CalendarSample } from './samples/calendar-sample'
import { CallScreenSample } from './samples/call-screen-sample'
import { CameraCaptureSample } from './samples/camera-capture-sample'
import { CandleTimerSample } from './samples/candle-timer-sample'
import { CandlestickChartSample } from './samples/candlestick-chart-sample'
import { CardSample } from './samples/card-sample'
import { CardWalletSample } from './samples/card-wallet-sample'
import { CarouselSample } from './samples/carousel-sample'
import { CartScreenSample } from './samples/cart-screen-sample'
import { CascadePickerSample } from './samples/cascade-picker-sample'
import { CategoryTreeSample } from './samples/category-tree-sample'
import { ChartSample } from './samples/chart-sample'
import { ChatInputSample } from './samples/chat-input-sample'
import { CheckEmailScreenSample } from './samples/check-email-screen-sample'
import { CheckboxSample } from './samples/checkbox-sample'
import { CheckoutScreenSample } from './samples/checkout-screen-sample'
import { ChipGroupSample } from './samples/chip-group-sample'
import { ChoiceCardSample } from './samples/choice-card-sample'
import { CodeBlockSample } from './samples/code-block-sample'
import { CodeScannerSample } from './samples/code-scanner-sample'
import { CollapsibleSample } from './samples/collapsible-sample'
import { ColorPickerSample } from './samples/color-picker-sample'
import { ComboboxSample } from './samples/combobox-sample'
import { CommandSample } from './samples/command-sample'
import { CommentThreadSample } from './samples/comment-thread-sample'
import { CompareChangesSample } from './samples/compare-changes-sample'
import { CompassFieldSample } from './samples/compass-field-sample'
import { ConfettiSample } from './samples/confetti-sample'
import { ConfidenceTextSample } from './samples/confidence-text-sample'
import { ConfirmSliderSample } from './samples/confirm-slider-sample'
import { ContextMenuSample } from './samples/context-menu-sample'
import { ConversationScreenSample } from './samples/conversation-screen-sample'
import { CopyButtonSample } from './samples/copy-button-sample'
import { CountdownSample } from './samples/countdown-sample'
import { CouponFieldSample } from './samples/coupon-field-sample'
import { CouponWalletSample } from './samples/coupon-wallet-sample'
import { CreditCardSample } from './samples/credit-card-sample'
import { DashboardScreenSample } from './samples/dashboard-screen-sample'
import { DataTableSample } from './samples/data-table-sample'
import { DatePickerSample } from './samples/date-picker-sample'
import { DayAgendaSample } from './samples/day-agenda-sample'
import { DayRingSample } from './samples/day-ring-sample'
import { DeepCarouselSample } from './samples/deep-carousel-sample'
import { DeleteAccountScreenSample } from './samples/delete-account-screen-sample'
import { DepartureBoardSample } from './samples/departure-board-sample'
import { DetailListSample } from './samples/detail-list-sample'
import { DevelopingPhotoSample } from './samples/developing-photo-sample'
import { DialSample } from './samples/dial-sample'
import { DialogSample } from './samples/dialog-sample'
import { DictationButtonSample } from './samples/dictation-button-sample'
import { DirectionSample } from './samples/direction-sample'
import { DocumentViewerSample } from './samples/document-viewer-sample'
import { DotGlobeSample } from './samples/dot-globe-sample'
import { DotSample } from './samples/dot-sample'
import { DoubleTapLikeSample } from './samples/double-tap-like-sample'
import { DropToAddSample } from './samples/drop-to-add-sample'
import { DropdownMenuSample } from './samples/dropdown-menu-sample'
import { EclipseSample } from './samples/eclipse-sample'
import { EditProfileScreenSample } from './samples/edit-profile-screen-sample'
import { EditableTextSample } from './samples/editable-text-sample'
import { EmailCodeScreenSample } from './samples/email-code-screen-sample'
import { EmojiPickerSample } from './samples/emoji-picker-sample'
import { EmptySample } from './samples/empty-sample'
import { EntranceSample } from './samples/entrance-sample'
import { EnvelopeSample } from './samples/envelope-sample'
import { EventCalendarSample } from './samples/event-calendar-sample'
import { ExpandingCardSample } from './samples/expanding-card-sample'
import { FeatureTourSample } from './samples/feature-tour-sample'
import { FeaturedIconSample } from './samples/featured-icon-sample'
import { FeedbackScreenSample } from './samples/feedback-screen-sample'
import { FieldSample } from './samples/field-sample'
import { FileBrowserSample } from './samples/file-browser-sample'
import { FileIconSample } from './samples/file-icon-sample'
import { FileUploadSample } from './samples/file-upload-sample'
import { FilterBarSample } from './samples/filter-bar-sample'
import { FlagSample } from './samples/flag-sample'
import { FlashcardsSample } from './samples/flashcards-sample'
import { FlipCardSample } from './samples/flip-card-sample'
import { FloatingBubbleSample } from './samples/floating-bubble-sample'
import { FloatingButtonSample } from './samples/floating-button-sample'
import { FloatingToolbarSample } from './samples/floating-toolbar-sample'
import { FlockSample } from './samples/flock-sample'
import { FloorPlanSample } from './samples/floor-plan-sample'
import { FlyingCommentsSample } from './samples/flying-comments-sample'
import { FlyingProgressSample } from './samples/flying-progress-sample'
import { FoldedPaperSample } from './samples/folded-paper-sample'
import { ForgotPasswordScreenSample } from './samples/forgot-password-screen-sample'
import { FormSample } from './samples/form-sample'
import { FrozenCardSample } from './samples/frozen-card-sample'
import { FunnelChartSample } from './samples/funnel-chart-sample'
import { GaugeSample } from './samples/gauge-sample'
import { GiftCardSample } from './samples/gift-card-sample'
import { GlassSample } from './samples/glass-sample'
import { GlowBorderSample } from './samples/glow-border-sample'
import { GoalBarSample } from './samples/goal-bar-sample'
import { GradientPickerSample } from './samples/gradient-picker-sample'
import { GroupedBarsSample } from './samples/grouped-bars-sample'
import { HabitGardenSample } from './samples/habit-garden-sample'
import { HeaderNavigationSample } from './samples/header-navigation-sample'
import { HeatMapSample } from './samples/heat-map-sample'
import { HelpScreenSample } from './samples/help-screen-sample'
import { HighlightTextSample } from './samples/highlight-text-sample'
import { HintSample } from './samples/hint-sample'
import { HoverCardSample } from './samples/hover-card-sample'
import { HundredSquaresSample } from './samples/hundred-squares-sample'
import { IconSample } from './samples/icon-sample'
import { IdentityCheckScreenSample } from './samples/identity-check-screen-sample'
import { IllustrationSample } from './samples/illustration-sample'
import { ImageComparisonSample } from './samples/image-comparison-sample'
import { ImageCropperSample } from './samples/image-cropper-sample'
import { ImagePickerSample } from './samples/image-picker-sample'
import { ImageViewerSample } from './samples/image-viewer-sample'
import { InboxScreenSample } from './samples/inbox-screen-sample'
import { IncomingCallScreenSample } from './samples/incoming-call-screen-sample'
import { IndexBarSample } from './samples/index-bar-sample'
import { InlineCtaSample } from './samples/inline-cta-sample'
import { InputGroupSample } from './samples/input-group-sample'
import { InputOtpSample } from './samples/input-otp-sample'
import { IntervalTimerSample } from './samples/interval-timer-sample'
import { InviteScreenSample } from './samples/invite-screen-sample'
import { ItemSample } from './samples/item-sample'
import { JourneyLineSample } from './samples/journey-line-sample'
import { KanbanBoardSample } from './samples/kanban-board-sample'
import { KbdSample } from './samples/kbd-sample'
import { KeyboardFormSample } from './samples/keyboard-form-sample'
import { LabelSample } from './samples/label-sample'
import { LanguagePickerSample } from './samples/language-picker-sample'
import { LeaderboardSample } from './samples/leaderboard-sample'
import { LegalScreenSample } from './samples/legal-screen-sample'
import { LessonPathSample } from './samples/lesson-path-sample'
import { LinkPreviewSample } from './samples/link-preview-sample'
import { ListFooterSample } from './samples/list-footer-sample'
import { ListenerSample } from './samples/listener-sample'
import { LiveChartSample } from './samples/live-chart-sample'
import { LivePillSample } from './samples/live-pill-sample'
import { LoadingCoverSample } from './samples/loading-cover-sample'
import { LocationPickerSample } from './samples/location-picker-sample'
import { LyricsSample } from './samples/lyrics-sample'
import { MapStopsSample } from './samples/map-stops-sample'
import { MarkdownSample } from './samples/markdown-sample'
import { MarkerSample } from './samples/marker-sample'
import { MarqueeSample } from './samples/marquee-sample'
import { MaskedFieldSample } from './samples/masked-field-sample'
import { MasonrySample } from './samples/masonry-sample'
import { MemoryShelfSample } from './samples/memory-shelf-sample'
import { MentionInputSample } from './samples/mention-input-sample'
import { MenuButtonSample } from './samples/menu-button-sample'
import { MenubarSample } from './samples/menubar-sample'
import { MercurySample } from './samples/mercury-sample'
import { MessageSample } from './samples/message-sample'
import { MessageScrollerSample } from './samples/message-scroller-sample'
import { MetricSample } from './samples/metric-sample'
import { MiniPlayerSample } from './samples/mini-player-sample'
import { MobileAppStoreButtonSample } from './samples/mobile-app-store-button-sample'
import { ModelSelectorSample } from './samples/model-selector-sample'
import { MoneyFieldSample } from './samples/money-field-sample'
import { MoneyFlowSample } from './samples/money-flow-sample'
import { MonthPickerSample } from './samples/month-picker-sample'
import { MoodSliderSample } from './samples/mood-slider-sample'
import { MoonDialSample } from './samples/moon-dial-sample'
import { MorphButtonSample } from './samples/morph-button-sample'
import { MovingBackgroundSample } from './samples/moving-background-sample'
import { MultiSelectSample } from './samples/multi-select-sample'
import { NativeSelectSample } from './samples/native-select-sample'
import { NavBarSample } from './samples/nav-bar-sample'
import { NavigationMenuSample } from './samples/navigation-menu-sample'
import { NewPasswordScreenSample } from './samples/new-password-screen-sample'
import { NoticeBarSample } from './samples/notice-bar-sample'
import { NotificationStackSample } from './samples/notification-stack-sample'
import { NotificationsScreenSample } from './samples/notifications-screen-sample'
import { NumberFieldSample } from './samples/number-field-sample'
import { NumberKeypadSample } from './samples/number-keypad-sample'
import { NumberTickerSample } from './samples/number-ticker-sample'
import { OfflineOutboxSample } from './samples/offline-outbox-sample'
import { OneLineSample } from './samples/one-line-sample'
import { OrderSummarySample } from './samples/order-summary-sample'
import { OrderTrackingScreenSample } from './samples/order-tracking-screen-sample'
import { PageHeaderSample } from './samples/page-header-sample'
import { PaginationSample } from './samples/pagination-sample'
import { ParallaxHeaderSample } from './samples/parallax-header-sample'
import { PassportStampsSample } from './samples/passport-stamps-sample'
import { PasswordFieldSample } from './samples/password-field-sample'
import { PaywallScreenSample } from './samples/paywall-screen-sample'
import { PeekSample } from './samples/peek-sample'
import { PermissionPreviewSample } from './samples/permission-preview-sample'
import { PhoneFieldSample } from './samples/phone-field-sample'
import { PhotoGridSample } from './samples/photo-grid-sample'
import { PhotoPileSample } from './samples/photo-pile-sample'
import { PictureSample } from './samples/picture-sample'
import { PieChartSample } from './samples/pie-chart-sample'
import { PillPackSample } from './samples/pill-pack-sample'
import { PlacesMapSample } from './samples/places-map-sample'
import { PlanComparisonSample } from './samples/plan-comparison-sample'
import { PlayButtonSample } from './samples/play-button-sample'
import { PollSample } from './samples/poll-sample'
import { PopoverSample } from './samples/popover-sample'
import { PriceRangeSample } from './samples/price-range-sample'
import { PriceTugSample } from './samples/price-tug-sample'
import { PrivacyChoicesScreenSample } from './samples/privacy-choices-screen-sample'
import { ProblemScreenSample } from './samples/problem-screen-sample'
import { ProductOptionsSample } from './samples/product-options-sample'
import { ProfileHeaderSample } from './samples/profile-header-sample'
import { ProfileScreenSample } from './samples/profile-screen-sample'
import { ProgressSample } from './samples/progress-sample'
import { ProgressStepsSample } from './samples/progress-steps-sample'
import { ProjectTimelineSample } from './samples/project-timeline-sample'
import { PromptSuggestionsSample } from './samples/prompt-suggestions-sample'
import { PullToRefreshSample } from './samples/pull-to-refresh-sample'
import { PunchCardSample } from './samples/punch-card-sample'
import { QrCodeSample } from './samples/qr-code-sample'
import { QuestionnaireSample } from './samples/questionnaire-sample'
import { QuestionsScreenSample } from './samples/questions-screen-sample'
import { RadarChartSample } from './samples/radar-chart-sample'
import { RadioGroupSample } from './samples/radio-group-sample'
import { RadioTunerSample } from './samples/radio-tuner-sample'
import { RankedListSample } from './samples/ranked-list-sample'
import { RatingSample } from './samples/rating-sample'
import { ReactionPickerSample } from './samples/reaction-picker-sample'
import { ReceiptPrinterSample } from './samples/receipt-printer-sample'
import { ReorderListSample } from './samples/reorder-list-sample'
import { ReplyActionsSample } from './samples/reply-actions-sample'
import { ResizableSample } from './samples/resizable-sample'
import { ReviewSummarySample } from './samples/review-summary-sample'
import { RippleCodeSample } from './samples/ripple-code-sample'
import { RotatingWordsSample } from './samples/rotating-words-sample'
import { RunSplitsSample } from './samples/run-splits-sample'
import { SandPlateSample } from './samples/sand-plate-sample'
import { SavedCardsSample } from './samples/saved-cards-sample'
import { SavingsJarSample } from './samples/savings-jar-sample'
import { ScatterChartSample } from './samples/scatter-chart-sample'
import { ScratchCardSample } from './samples/scratch-card-sample'
import { ScrollAreaSample } from './samples/scroll-area-sample'
import { ScrollFadeSample } from './samples/scroll-fade-sample'
import { ScrollProgressSample } from './samples/scroll-progress-sample'
import { SearchBarSample } from './samples/search-bar-sample'
import { SearchScreenSample } from './samples/search-screen-sample'
import { SeatMapSample } from './samples/seat-map-sample'
import { SectionFooterSample } from './samples/section-footer-sample'
import { SectionHeaderSample } from './samples/section-header-sample'
import { SectionListSample } from './samples/section-list-sample'
import { SelectSample } from './samples/select-sample'
import { SelectionBarSample } from './samples/selection-bar-sample'
import { SeparatorSample } from './samples/separator-sample'
import { SettingsScreenSample } from './samples/settings-screen-sample'
import { ShapeLoaderSample } from './samples/shape-loader-sample'
import { ShareSheetSample } from './samples/share-sheet-sample'
import { SheetSample } from './samples/sheet-sample'
import { ShimmerTextSample } from './samples/shimmer-text-sample'
import { ShowMoreSample } from './samples/show-more-sample'
import { ShredderSample } from './samples/shredder-sample'
import { ShutterWheelSample } from './samples/shutter-wheel-sample'
import { SidebarSample } from './samples/sidebar-sample'
import { SignInScreenSample } from './samples/sign-in-screen-sample'
import { SignUpScreenSample } from './samples/sign-up-screen-sample'
import { SignaturePadSample } from './samples/signature-pad-sample'
import { SkeletonSample } from './samples/skeleton-sample'
import { SliderSample } from './samples/slider-sample'
import { SocialButtonSample } from './samples/social-button-sample'
import { SortDeckSample } from './samples/sort-deck-sample'
import { SortableGridSample } from './samples/sortable-grid-sample'
import { SourcePeekSample } from './samples/source-peek-sample'
import { SpeedDialSample } from './samples/speed-dial-sample'
import { SpinnerSample } from './samples/spinner-sample'
import { SplitButtonSample } from './samples/split-button-sample'
import { SplitViewSample } from './samples/split-view-sample'
import { StackedMeterSample } from './samples/stacked-meter-sample'
import { StepTraySample } from './samples/step-tray-sample'
import { StepperSample } from './samples/stepper-sample'
import { StickerPeelSample } from './samples/sticker-peel-sample'
import { StoryViewerSample } from './samples/story-viewer-sample'
import { StreakMapSample } from './samples/streak-map-sample'
import { StreamingTextSample } from './samples/streaming-text-sample'
import { SuccessScreenSample } from './samples/success-screen-sample'
import { SunPathSample } from './samples/sun-path-sample'
import { SwipeActionSample } from './samples/swipe-action-sample'
import { SwipeReplySample } from './samples/swipe-reply-sample'
import { SwitchSample } from './samples/switch-sample'
import { TabBarSample } from './samples/tab-bar-sample'
import { TableSample } from './samples/table-sample'
import { TabsSample } from './samples/tabs-sample'
import { TagSample } from './samples/tag-sample'
import { TagsInputSample } from './samples/tags-input-sample'
import { TapeMeasureSample } from './samples/tape-measure-sample'
import { TaskToHourSample } from './samples/task-to-hour-sample'
import { TearTicketSample } from './samples/tear-ticket-sample'
import { TeleprompterSample } from './samples/teleprompter-sample'
import { TextEditorsSample } from './samples/text-editors-sample'
import { TextFieldSample } from './samples/text-field-sample'
import { TextLinkSample } from './samples/text-link-sample'
import { TextareaSample } from './samples/textarea-sample'
import { ThemeToggleSample } from './samples/theme-toggle-sample'
import { ThinkingTrailSample } from './samples/thinking-trail-sample'
import { ThumbMenuSample } from './samples/thumb-menu-sample'
import { TideChartSample } from './samples/tide-chart-sample'
import { TiltCardSample } from './samples/tilt-card-sample'
import { TimePickerSample } from './samples/time-picker-sample'
import { TimeSlotsSample } from './samples/time-slots-sample'
import { TimeZoneRibbonSample } from './samples/time-zone-ribbon-sample'
import { TimelineSample } from './samples/timeline-sample'
import { ToastSample } from './samples/toast-sample'
import { ToggleGroupSample } from './samples/toggle-group-sample'
import { ToggleSample } from './samples/toggle-sample'
import { TooltipSample } from './samples/tooltip-sample'
import { TossBinSample } from './samples/toss-bin-sample'
import { TraceSample } from './samples/trace-sample'
import { TreeViewSample } from './samples/tree-view-sample'
import { TreemapSample } from './samples/treemap-sample'
import { TrendLineSample } from './samples/trend-line-sample'
import { TurningMedalSample } from './samples/turning-medal-sample'
import { TwoFactorScreenSample } from './samples/two-factor-screen-sample'
import { TypewriterSample } from './samples/typewriter-sample'
import { TypingDotsSample } from './samples/typing-dots-sample'
import { UndoButtonSample } from './samples/undo-button-sample'
import { UnlockScreenSample } from './samples/unlock-screen-sample'
import { UtilityButtonsSample } from './samples/utility-buttons-sample'
import { VideoFeedSample } from './samples/video-feed-sample'
import { VideoPlayerSample } from './samples/video-player-sample'
import { VideoTrimmerSample } from './samples/video-trimmer-sample'
import { VoiceNoteSample } from './samples/voice-note-sample'
import { VoiceOrbSample } from './samples/voice-orb-sample'
import { WaitingShutterSample } from './samples/waiting-shutter-sample'
import { WaterfallChartSample } from './samples/waterfall-chart-sample'
import { WaveProgressSample } from './samples/wave-progress-sample'
import { WeekStripSample } from './samples/week-strip-sample'
import { WeeklyHoursSample } from './samples/weekly-hours-sample'
import { WeighingScaleSample } from './samples/weighing-scale-sample'
import { WelcomeScreenSample } from './samples/welcome-screen-sample'
import { WhatsNewScreenSample } from './samples/whats-new-screen-sample'
import { WheelPickerSample } from './samples/wheel-picker-sample'

export const catalogueSamples: Record<CatalogueHref, ComponentType> = {
  '/components/accordion': AccordionSample,
  '/components/action-sheet': ActionSheetSample,
  '/components/activity-feed': ActivityFeedSample,
  '/components/activity-gauge': ActivityGaugeSample,
  '/components/alert': AlertSample,
  '/components/alert-dialog': AlertDialogSample,
  '/components/app-bar': AppBarSample,
  '/components/aspect-ratio': AspectRatioSample,
  '/components/attachment': AttachmentSample,
  '/components/avatar': AvatarSample,
  '/components/background-pattern': BackgroundPatternSample,
  '/components/badge': BadgeSample,
  '/components/badge-link': BadgeLinkSample,
  '/components/brand-icon': BrandIconSample,
  '/components/breadcrumb': BreadcrumbSample,
  '/components/text-link': TextLinkSample,
  '/components/bubble': BubbleSample,
  '/components/button': ButtonSample,
  '/components/button-group': ButtonGroupSample,
  '/components/calendar': CalendarSample,
  '/components/card': CardSample,
  '/components/profile-header': ProfileHeaderSample,
  '/components/carousel': CarouselSample,
  '/components/deep-carousel': DeepCarouselSample,
  '/components/chart': ChartSample,
  '/components/chat-input': ChatInputSample,
  '/components/checkbox': CheckboxSample,
  '/components/code-block': CodeBlockSample,
  '/components/collapsible': CollapsibleSample,
  '/components/color-picker': ColorPickerSample,
  '/components/combobox': ComboboxSample,
  '/components/command': CommandSample,
  '/components/confetti': ConfettiSample,
  '/components/confirm-slider': ConfirmSliderSample,
  '/components/context-menu': ContextMenuSample,
  '/components/copy-button': CopyButtonSample,
  '/components/countdown': CountdownSample,
  '/components/credit-card': CreditCardSample,
  '/components/date-picker': DatePickerSample,
  '/components/dialog': DialogSample,
  '/components/direction': DirectionSample,
  '/components/dot': DotSample,
  '/components/dropdown-menu': DropdownMenuSample,
  '/components/empty': EmptySample,
  '/components/entrance': EntranceSample,
  '/components/feature-tour': FeatureTourSample,
  '/components/featured-icon': FeaturedIconSample,
  '/components/field': FieldSample,
  '/components/file-icon': FileIconSample,
  '/components/file-upload': FileUploadSample,
  '/components/filter-bar': FilterBarSample,
  '/components/flag': FlagSample,
  '/components/flip-card': FlipCardSample,
  '/components/markdown': MarkdownSample,
  '/components/streaming-text': StreamingTextSample,
  '/components/prompt-suggestions': PromptSuggestionsSample,
  '/components/reply-actions': ReplyActionsSample,
  '/components/typing-dots': TypingDotsSample,
  '/components/reaction-picker': ReactionPickerSample,
  '/components/swipe-reply': SwipeReplySample,
  '/components/mention-input': MentionInputSample,
  '/components/dictation-button': DictationButtonSample,
  '/components/link-preview': LinkPreviewSample,
  '/components/mini-player': MiniPlayerSample,
  '/components/audio-player': AudioPlayerSample,
  '/components/lyrics': LyricsSample,
  '/components/video-feed': VideoFeedSample,
  '/components/flying-comments': FlyingCommentsSample,
  '/components/double-tap-like': DoubleTapLikeSample,
  '/components/photo-grid': PhotoGridSample,
  '/components/code-scanner': CodeScannerSample,
  '/components/camera-capture': CameraCaptureSample,
  '/components/map-stops': MapStopsSample,
  '/components/places-map': PlacesMapSample,
  '/components/dot-globe': DotGlobeSample,
  '/components/run-splits': RunSplitsSample,
  '/components/poll': PollSample,
  '/components/leaderboard': LeaderboardSample,
  '/components/kanban-board': KanbanBoardSample,
  '/components/lesson-path': LessonPathSample,
  '/components/price-range': PriceRangeSample,
  '/components/trend-line': TrendLineSample,
  '/components/funnel-chart': FunnelChartSample,
  '/components/money-flow': MoneyFlowSample,
  '/components/hundred-squares': HundredSquaresSample,
  '/components/ranked-list': RankedListSample,
  '/components/plan-comparison': PlanComparisonSample,
  '/components/notification-stack': NotificationStackSample,
  '/components/glass': GlassSample,
  '/components/parallax-header': ParallaxHeaderSample,
  '/components/moving-background': MovingBackgroundSample,
  '/components/wave-progress': WaveProgressSample,
  '/components/flying-progress': FlyingProgressSample,
  '/components/shape-loader': ShapeLoaderSample,
  '/components/split-button': SplitButtonSample,
  '/components/keyboard-form': KeyboardFormSample,
  '/components/number-field': NumberFieldSample,
  '/components/money-field': MoneyFieldSample,
  '/components/phone-field': PhoneFieldSample,
  '/components/multi-select': MultiSelectSample,
  '/components/time-picker': TimePickerSample,
  '/components/editable-text': EditableTextSample,
  '/components/highlight-text': HighlightTextSample,
  '/components/loading-cover': LoadingCoverSample,
  '/components/detail-list': DetailListSample,
  '/components/compare-changes': CompareChangesSample,
  '/components/event-calendar': EventCalendarSample,
  '/components/project-timeline': ProjectTimelineSample,
  '/components/address-search': AddressSearchSample,
  '/components/coupon-field': CouponFieldSample,
  '/components/saved-cards': SavedCardsSample,
  '/components/buy-bar': BuyBarSample,
  '/components/address-book': AddressBookSample,
  '/components/coupon-wallet': CouponWalletSample,
  '/components/gift-card': GiftCardSample,
  '/components/order-summary': OrderSummarySample,
  '/components/heat-map': HeatMapSample,
  '/components/candlestick-chart': CandlestickChartSample,
  '/components/grouped-bars': GroupedBarsSample,
  '/components/file-browser': FileBrowserSample,
  '/components/comment-thread': CommentThreadSample,
  '/components/document-viewer': DocumentViewerSample,
  '/components/chip-group': ChipGroupSample,
  '/components/bubble-choice': BubbleChoiceSample,
  '/components/stacked-meter': StackedMeterSample,
  '/components/picture': PictureSample,
  '/components/sortable-grid': SortableGridSample,
  '/components/video-trimmer': VideoTrimmerSample,
  '/components/time-slots': TimeSlotsSample,
  '/components/weekly-hours': WeeklyHoursSample,
  '/components/month-picker': MonthPickerSample,
  '/components/language-picker': LanguagePickerSample,
  '/components/floating-toolbar': FloatingToolbarSample,
  '/components/morph-button': MorphButtonSample,
  '/components/floating-bubble': FloatingBubbleSample,
  '/components/glow-border': GlowBorderSample,
  '/components/tilt-card': TiltCardSample,
  '/components/rotating-words': RotatingWordsSample,
  '/components/scroll-fade': ScrollFadeSample,
  '/components/scroll-progress': ScrollProgressSample,
  '/components/split-view': SplitViewSample,
  '/components/notifications-screen': NotificationsScreenSample,
  '/components/privacy-choices-screen': PrivacyChoicesScreenSample,
  '/components/two-factor-screen': TwoFactorScreenSample,
  '/components/gauge': GaugeSample,
  '/components/live-chart': LiveChartSample,
  '/components/scatter-chart': ScatterChartSample,
  '/components/bars-with-line': BarsWithLineSample,
  '/components/waterfall-chart': WaterfallChartSample,
  '/components/goal-bar': GoalBarSample,
  '/components/treemap': TreemapSample,
  '/components/product-options': ProductOptionsSample,
  '/components/review-summary': ReviewSummarySample,
  '/components/model-selector': ModelSelectorSample,
  '/components/flashcards': FlashcardsSample,
  '/components/interval-timer': IntervalTimerSample,
  '/components/frozen-card': FrozenCardSample,
  '/components/shredder': ShredderSample,
  '/components/turning-medal': TurningMedalSample,
  '/components/location-picker': LocationPickerSample,
  '/components/section-list': SectionListSample,
  '/components/pill-pack': PillPackSample,
  '/components/body-map': BodyMapSample,
  '/components/radio-tuner': RadioTunerSample,
  '/components/floor-plan': FloorPlanSample,
  '/components/breath-pacer': BreathPacerSample,
  '/components/candle-timer': CandleTimerSample,
  '/components/waiting-shutter': WaitingShutterSample,
  '/components/developing-photo': DevelopingPhotoSample,
  '/components/sticker-peel': StickerPeelSample,
  '/components/choice-card': ChoiceCardSample,
  '/components/password-field': PasswordFieldSample,
  '/components/cascade-picker': CascadePickerSample,
  '/components/category-tree': CategoryTreeSample,
  '/components/emoji-picker': EmojiPickerSample,
  '/components/week-strip': WeekStripSample,
  '/components/image-cropper': ImageCropperSample,
  '/components/story-viewer': StoryViewerSample,
  '/components/masonry': MasonrySample,
  '/components/expanding-card': ExpandingCardSample,
  '/components/share-sheet': ShareSheetSample,
  '/components/selection-bar': SelectionBarSample,
  '/components/reorder-list': ReorderListSample,
  '/components/drop-to-add': DropToAddSample,
  '/components/streak-map': StreakMapSample,
  '/components/day-agenda': DayAgendaSample,
  '/components/task-to-hour': TaskToHourSample,
  '/components/tape-measure': TapeMeasureSample,
  '/components/day-ring': DayRingSample,
  '/components/seat-map': SeatMapSample,
  '/components/thumb-menu': ThumbMenuSample,
  '/components/offline-outbox': OfflineOutboxSample,
  '/components/permission-preview': PermissionPreviewSample,
  '/components/sort-deck': SortDeckSample,
  '/components/toss-bin': TossBinSample,
  '/components/receipt-printer': ReceiptPrinterSample,
  '/components/photo-pile': PhotoPileSample,
  '/components/journey-line': JourneyLineSample,
  '/components/voice-note': VoiceNoteSample,
  '/components/memory-shelf': MemoryShelfSample,
  '/components/dial': DialSample,
  '/components/shutter-wheel': ShutterWheelSample,
  '/components/mood-slider': MoodSliderSample,
  '/components/bill-splitter': BillSplitterSample,
  '/components/time-zone-ribbon': TimeZoneRibbonSample,
  '/components/price-tug': PriceTugSample,
  '/components/weighing-scale': WeighingScaleSample,
  '/components/teleprompter': TeleprompterSample,
  '/components/moon-dial': MoonDialSample,
  '/components/undo-button': UndoButtonSample,
  '/components/live-pill': LivePillSample,
  '/components/card-wallet': CardWalletSample,
  '/components/tear-ticket': TearTicketSample,
  '/components/passport-stamps': PassportStampsSample,
  '/components/scratch-card': ScratchCardSample,
  '/components/envelope': EnvelopeSample,
  '/components/habit-garden': HabitGardenSample,
  '/components/peek': PeekSample,
  '/components/savings-jar': SavingsJarSample,
  '/components/sun-path': SunPathSample,
  '/components/tide-chart': TideChartSample,
  '/components/punch-card': PunchCardSample,
  '/components/departure-board': DepartureBoardSample,
  '/components/approval-card': ApprovalCardSample,
  '/components/thinking-trail': ThinkingTrailSample,
  '/components/voice-orb': VoiceOrbSample,
  '/components/one-line': OneLineSample,
  '/components/sand-plate': SandPlateSample,
  '/components/compass-field': CompassFieldSample,
  '/components/flock': FlockSample,
  '/components/mercury': MercurySample,
  '/components/eclipse': EclipseSample,
  '/components/folded-paper': FoldedPaperSample,
  '/components/listener': ListenerSample,
  '/components/source-peek': SourcePeekSample,
  '/components/confidence-text': ConfidenceTextSample,
  '/components/floating-button': FloatingButtonSample,
  '/components/form': FormSample,
  '/components/gradient-picker': GradientPickerSample,
  '/components/header-navigation': HeaderNavigationSample,
  '/components/hint': HintSample,
  '/components/hover-card': HoverCardSample,
  '/components/icon': IconSample,
  '/components/illustrations': IllustrationSample,
  '/components/image-comparison': ImageComparisonSample,
  '/components/image-picker': ImagePickerSample,
  '/components/image-viewer': ImageViewerSample,
  '/components/index-bar': IndexBarSample,
  '/components/inline-cta': InlineCtaSample,
  '/components/input-group': InputGroupSample,
  '/components/input-otp': InputOtpSample,
  '/components/item': ItemSample,
  '/components/kbd': KbdSample,
  '/components/label': LabelSample,
  '/components/list-footer': ListFooterSample,
  '/components/marker': MarkerSample,
  '/components/marquee': MarqueeSample,
  '/components/masked-field': MaskedFieldSample,
  '/components/menu-button': MenuButtonSample,
  '/components/menubar': MenubarSample,
  '/components/message': MessageSample,
  '/components/message-scroller': MessageScrollerSample,
  '/components/metric': MetricSample,
  '/components/mobile-app-store-buttons': MobileAppStoreButtonSample,
  '/components/native-select': NativeSelectSample,
  '/components/nav-bar': NavBarSample,
  '/components/navigation-menu': NavigationMenuSample,
  '/components/notice-bar': NoticeBarSample,
  '/components/number-keypad': NumberKeypadSample,
  '/components/number-ticker': NumberTickerSample,
  '/components/page-header': PageHeaderSample,
  '/components/pagination': PaginationSample,
  '/components/pie-chart': PieChartSample,
  '/components/play-button': PlayButtonSample,
  '/components/popover': PopoverSample,
  '/components/progress': ProgressSample,
  '/components/progress-steps': ProgressStepsSample,
  '/components/pull-to-refresh': PullToRefreshSample,
  '/components/qr-code': QrCodeSample,
  '/components/ripple-code': RippleCodeSample,
  '/components/questionnaire': QuestionnaireSample,
  '/components/radar-chart': RadarChartSample,
  '/components/radio-group': RadioGroupSample,
  '/components/rating': RatingSample,
  '/components/resizable': ResizableSample,
  '/components/scroll-area': ScrollAreaSample,
  '/components/search-bar': SearchBarSample,
  '/components/section-footer': SectionFooterSample,
  '/components/section-header': SectionHeaderSample,
  '/components/select': SelectSample,
  '/components/separator': SeparatorSample,
  '/components/sheet': SheetSample,
  '/components/step-tray': StepTraySample,
  '/components/show-more': ShowMoreSample,
  '/components/shimmer-text': ShimmerTextSample,
  '/components/sidebar': SidebarSample,
  '/components/sign-in-screen': SignInScreenSample,
  '/components/sign-up-screen': SignUpScreenSample,
  '/components/forgot-password-screen': ForgotPasswordScreenSample,
  '/components/email-code-screen': EmailCodeScreenSample,
  '/components/new-password-screen': NewPasswordScreenSample,
  '/components/check-email-screen': CheckEmailScreenSample,
  '/components/unlock-screen': UnlockScreenSample,
  '/components/paywall-screen': PaywallScreenSample,
  '/components/whats-new-screen': WhatsNewScreenSample,
  '/components/article-screen': ArticleScreenSample,
  '/components/help-screen': HelpScreenSample,
  '/components/legal-screen': LegalScreenSample,
  '/components/delete-account-screen': DeleteAccountScreenSample,
  '/components/welcome-screen': WelcomeScreenSample,
  '/components/questions-screen': QuestionsScreenSample,
  '/components/ask-permission-screen': AskPermissionScreenSample,
  '/components/settings-screen': SettingsScreenSample,
  '/components/profile-screen': ProfileScreenSample,
  '/components/edit-profile-screen': EditProfileScreenSample,
  '/components/invite-screen': InviteScreenSample,
  '/components/feedback-screen': FeedbackScreenSample,
  '/components/identity-check-screen': IdentityCheckScreenSample,
  '/components/dashboard-screen': DashboardScreenSample,
  '/components/search-screen': SearchScreenSample,
  '/components/inbox-screen': InboxScreenSample,
  '/components/conversation-screen': ConversationScreenSample,
  '/components/incoming-call-screen': IncomingCallScreenSample,
  '/components/call-screen': CallScreenSample,
  '/components/cart-screen': CartScreenSample,
  '/components/checkout-screen': CheckoutScreenSample,
  '/components/order-tracking-screen': OrderTrackingScreenSample,
  '/components/success-screen': SuccessScreenSample,
  '/components/problem-screen': ProblemScreenSample,
  '/components/signature-pad': SignaturePadSample,
  '/components/skeleton': SkeletonSample,
  '/components/slider': SliderSample,
  '/components/social-button': SocialButtonSample,
  '/components/data-table': DataTableSample,
  '/components/speed-dial': SpeedDialSample,
  '/components/spinner': SpinnerSample,
  '/components/stepper': StepperSample,
  '/components/swipe-action': SwipeActionSample,
  '/components/switch': SwitchSample,
  '/components/tab-bar': TabBarSample,
  '/components/table': TableSample,
  '/components/tabs': TabsSample,
  '/components/tag': TagSample,
  '/components/tags-input': TagsInputSample,
  '/components/text-editors': TextEditorsSample,
  '/components/text-field': TextFieldSample,
  '/components/textarea': TextareaSample,
  '/components/theme-toggle': ThemeToggleSample,
  '/components/timeline': TimelineSample,
  '/components/toast': ToastSample,
  '/components/toggle': ToggleSample,
  '/components/toggle-group': ToggleGroupSample,
  '/components/tooltip': TooltipSample,
  '/components/trace': TraceSample,
  '/components/tree-view': TreeViewSample,
  '/components/typewriter': TypewriterSample,
  '/components/utility-buttons': UtilityButtonsSample,
  '/components/video-player': VideoPlayerSample,
  '/components/wheel-picker': WheelPickerSample,
}
