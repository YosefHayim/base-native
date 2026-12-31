// Written by built-site/catalogue-files.mjs, never by hand.
import type { ComponentType } from 'react'
import { AccordionCardPicture } from '@/docs/card-pictures/layout/accordion-card-picture'
import { AccountSwitcherCardPicture } from '@/docs/card-pictures/people/account-switcher-card-picture'
import { ActionSheetCardPicture } from '@/docs/card-pictures/overlays/action-sheet-card-picture'
import { ActivityFeedCardPicture } from '@/docs/card-pictures/lists-and-tables/activity-feed-card-picture'
import { ActivityGaugeCardPicture } from '@/docs/card-pictures/charts/activity-gauge-card-picture'
import { AddToCalendarCardPicture } from '@/docs/card-pictures/dates-and-times/add-to-calendar-card-picture'
import { AddressBookCardPicture } from '@/docs/card-pictures/maps-and-places/address-book-card-picture'
import { AddressSearchCardPicture } from '@/docs/card-pictures/maps-and-places/address-search-card-picture'
import { AlertCardPicture } from '@/docs/card-pictures/feedback/alert-card-picture'
import { AlertDialogCardPicture } from '@/docs/card-pictures/overlays/alert-dialog-card-picture'
import { AppBarCardPicture } from '@/docs/card-pictures/navigation/app-bar-card-picture'
import { ApprovalCardCardPicture } from '@/docs/card-pictures/ai/approval-card-card-picture'
import { ArticleScreenCardPicture } from '@/docs/card-pictures/screens/article-screen-card-picture'
import { AskPermissionScreenCardPicture } from '@/docs/card-pictures/screens/ask-permission-screen-card-picture'
import { AspectRatioCardPicture } from '@/docs/card-pictures/layout/aspect-ratio-card-picture'
import { AttachmentCardPicture } from '@/docs/card-pictures/chat/attachment-card-picture'
import { AudioPlayerCardPicture } from '@/docs/card-pictures/media/audio-player-card-picture'
import { AvatarCardPicture } from '@/docs/card-pictures/people/avatar-card-picture'
import { BackgroundPatternCardPicture } from '@/docs/card-pictures/layout/background-pattern-card-picture'
import { BadgeCardPicture } from '@/docs/card-pictures/words-and-labels/badge-card-picture'
import { BadgeLinkCardPicture } from '@/docs/card-pictures/words-and-labels/badge-link-card-picture'
import { BarsWithLineCardPicture } from '@/docs/card-pictures/charts/bars-with-line-card-picture'
import { BillSplitterCardPicture } from '@/docs/card-pictures/shop/bill-splitter-card-picture'
import { BodyMapCardPicture } from '@/docs/card-pictures/choices/body-map-card-picture'
import { BrandIconCardPicture } from '@/docs/card-pictures/icons/brand-icon-card-picture'
import { BreadcrumbCardPicture } from '@/docs/card-pictures/navigation/breadcrumb-card-picture'
import { BreathPacerCardPicture } from '@/docs/card-pictures/play/breath-pacer-card-picture'
import { BubbleCardPicture } from '@/docs/card-pictures/chat/bubble-card-picture'
import { BubbleChoiceCardPicture } from '@/docs/card-pictures/choices/bubble-choice-card-picture'
import { ButtonCardPicture } from '@/docs/card-pictures/buttons/button-card-picture'
import { ButtonGroupCardPicture } from '@/docs/card-pictures/buttons/button-group-card-picture'
import { BuyBarCardPicture } from '@/docs/card-pictures/shop/buy-bar-card-picture'
import { CalendarCardPicture } from '@/docs/card-pictures/dates-and-times/calendar-card-picture'
import { CallScreenCardPicture } from '@/docs/card-pictures/screens/call-screen-card-picture'
import { CameraCaptureCardPicture } from '@/docs/card-pictures/media/camera-capture-card-picture'
import { CandleTimerCardPicture } from '@/docs/card-pictures/dates-and-times/candle-timer-card-picture'
import { CandlestickChartCardPicture } from '@/docs/card-pictures/charts/candlestick-chart-card-picture'
import { CardCardPicture } from '@/docs/card-pictures/layout/card-card-picture'
import { CardWalletCardPicture } from '@/docs/card-pictures/play/card-wallet-card-picture'
import { CarouselCardPicture } from '@/docs/card-pictures/layout/carousel-card-picture'
import { CartScreenCardPicture } from '@/docs/card-pictures/screens/cart-screen-card-picture'
import { CascadePickerCardPicture } from '@/docs/card-pictures/choices/cascade-picker-card-picture'
import { CategoryTreeCardPicture } from '@/docs/card-pictures/lists-and-tables/category-tree-card-picture'
import { ChartCardPicture } from '@/docs/card-pictures/charts/chart-card-picture'
import { ChatInputCardPicture } from '@/docs/card-pictures/chat/chat-input-card-picture'
import { CheckEmailScreenCardPicture } from '@/docs/card-pictures/screens/check-email-screen-card-picture'
import { CheckboxCardPicture } from '@/docs/card-pictures/choices/checkbox-card-picture'
import { CheckoutScreenCardPicture } from '@/docs/card-pictures/screens/checkout-screen-card-picture'
import { ChipGroupCardPicture } from '@/docs/card-pictures/choices/chip-group-card-picture'
import { ChoiceCardCardPicture } from '@/docs/card-pictures/choices/choice-card-card-picture'
import { CodeBlockCardPicture } from '@/docs/card-pictures/words-and-labels/code-block-card-picture'
import { CodeScannerCardPicture } from '@/docs/card-pictures/media/code-scanner-card-picture'
import { CollapsibleCardPicture } from '@/docs/card-pictures/layout/collapsible-card-picture'
import { ColorPickerCardPicture } from '@/docs/card-pictures/choices/color-picker-card-picture'
import { ComboboxCardPicture } from '@/docs/card-pictures/choices/combobox-card-picture'
import { CommandCardPicture } from '@/docs/card-pictures/overlays/command-card-picture'
import { CommentThreadCardPicture } from '@/docs/card-pictures/chat/comment-thread-card-picture'
import { CompareChangesCardPicture } from '@/docs/card-pictures/words-and-labels/compare-changes-card-picture'
import { CompassFieldCardPicture } from '@/docs/card-pictures/ai/compass-field-card-picture'
import { ConfettiCardPicture } from '@/docs/card-pictures/feedback/confetti-card-picture'
import { ConfidenceTextCardPicture } from '@/docs/card-pictures/ai/confidence-text-card-picture'
import { ConfirmSliderCardPicture } from '@/docs/card-pictures/buttons/confirm-slider-card-picture'
import { ContextMenuCardPicture } from '@/docs/card-pictures/overlays/context-menu-card-picture'
import { ConversationScreenCardPicture } from '@/docs/card-pictures/screens/conversation-screen-card-picture'
import { CopyButtonCardPicture } from '@/docs/card-pictures/buttons/copy-button-card-picture'
import { CountdownCardPicture } from '@/docs/card-pictures/dates-and-times/countdown-card-picture'
import { CouponFieldCardPicture } from '@/docs/card-pictures/shop/coupon-field-card-picture'
import { CouponWalletCardPicture } from '@/docs/card-pictures/shop/coupon-wallet-card-picture'
import { CreditCardCardPicture } from '@/docs/card-pictures/shop/credit-card-card-picture'
import { DashboardScreenCardPicture } from '@/docs/card-pictures/screens/dashboard-screen-card-picture'
import { DataTableCardPicture } from '@/docs/card-pictures/lists-and-tables/data-table-card-picture'
import { DatePickerCardPicture } from '@/docs/card-pictures/dates-and-times/date-picker-card-picture'
import { DayAgendaCardPicture } from '@/docs/card-pictures/dates-and-times/day-agenda-card-picture'
import { DayRingCardPicture } from '@/docs/card-pictures/dates-and-times/day-ring-card-picture'
import { DeepCarouselCardPicture } from '@/docs/card-pictures/layout/deep-carousel-card-picture'
import { DeleteAccountScreenCardPicture } from '@/docs/card-pictures/screens/delete-account-screen-card-picture'
import { DepartureBoardCardPicture } from '@/docs/card-pictures/motion/departure-board-card-picture'
import { DetailListCardPicture } from '@/docs/card-pictures/lists-and-tables/detail-list-card-picture'
import { DevelopingPhotoCardPicture } from '@/docs/card-pictures/play/developing-photo-card-picture'
import { DialCardPicture } from '@/docs/card-pictures/sliders/dial-card-picture'
import { DialogCardPicture } from '@/docs/card-pictures/overlays/dialog-card-picture'
import { DictationButtonCardPicture } from '@/docs/card-pictures/chat/dictation-button-card-picture'
import { DirectionCardPicture } from '@/docs/card-pictures/design/direction-card-picture'
import { DocumentViewerCardPicture } from '@/docs/card-pictures/media/document-viewer-card-picture'
import { DotCardPicture } from '@/docs/card-pictures/words-and-labels/dot-card-picture'
import { DotGlobeCardPicture } from '@/docs/card-pictures/maps-and-places/dot-globe-card-picture'
import { DoubleTapLikeCardPicture } from '@/docs/card-pictures/media/double-tap-like-card-picture'
import { DownloadListCardPicture } from '@/docs/card-pictures/feedback/download-list-card-picture'
import { DropToAddCardPicture } from '@/docs/card-pictures/lists-and-tables/drop-to-add-card-picture'
import { DropdownMenuCardPicture } from '@/docs/card-pictures/overlays/dropdown-menu-card-picture'
import { EclipseCardPicture } from '@/docs/card-pictures/ai/eclipse-card-picture'
import { EditProfileScreenCardPicture } from '@/docs/card-pictures/screens/edit-profile-screen-card-picture'
import { EditableTextCardPicture } from '@/docs/card-pictures/fields/editable-text-card-picture'
import { EmailCodeScreenCardPicture } from '@/docs/card-pictures/screens/email-code-screen-card-picture'
import { EmojiPickerCardPicture } from '@/docs/card-pictures/choices/emoji-picker-card-picture'
import { EmptyCardPicture } from '@/docs/card-pictures/feedback/empty-card-picture'
import { EntranceCardPicture } from '@/docs/card-pictures/motion/entrance-card-picture'
import { EnvelopeCardPicture } from '@/docs/card-pictures/play/envelope-card-picture'
import { EventCalendarCardPicture } from '@/docs/card-pictures/dates-and-times/event-calendar-card-picture'
import { ExpandingCardCardPicture } from '@/docs/card-pictures/overlays/expanding-card-card-picture'
import { FeatureTourCardPicture } from '@/docs/card-pictures/overlays/feature-tour-card-picture'
import { FeaturedIconCardPicture } from '@/docs/card-pictures/icons/featured-icon-card-picture'
import { FeedbackScreenCardPicture } from '@/docs/card-pictures/screens/feedback-screen-card-picture'
import { FieldCardPicture } from '@/docs/card-pictures/fields/field-card-picture'
import { FileBrowserCardPicture } from '@/docs/card-pictures/lists-and-tables/file-browser-card-picture'
import { FileIconCardPicture } from '@/docs/card-pictures/icons/file-icon-card-picture'
import { FileUploadCardPicture } from '@/docs/card-pictures/media/file-upload-card-picture'
import { FilterBarCardPicture } from '@/docs/card-pictures/choices/filter-bar-card-picture'
import { FlagCardPicture } from '@/docs/card-pictures/icons/flag-card-picture'
import { FlashcardsCardPicture } from '@/docs/card-pictures/play/flashcards-card-picture'
import { FlipCardCardPicture } from '@/docs/card-pictures/motion/flip-card-card-picture'
import { FloatingBubbleCardPicture } from '@/docs/card-pictures/buttons/floating-bubble-card-picture'
import { FloatingButtonCardPicture } from '@/docs/card-pictures/buttons/floating-button-card-picture'
import { FloatingToolbarCardPicture } from '@/docs/card-pictures/buttons/floating-toolbar-card-picture'
import { FlockCardPicture } from '@/docs/card-pictures/ai/flock-card-picture'
import { FloorPlanCardPicture } from '@/docs/card-pictures/maps-and-places/floor-plan-card-picture'
import { FlyingCommentsCardPicture } from '@/docs/card-pictures/chat/flying-comments-card-picture'
import { FlyingProgressCardPicture } from '@/docs/card-pictures/feedback/flying-progress-card-picture'
import { FoldedPaperCardPicture } from '@/docs/card-pictures/ai/folded-paper-card-picture'
import { ForgotPasswordScreenCardPicture } from '@/docs/card-pictures/screens/forgot-password-screen-card-picture'
import { FormCardPicture } from '@/docs/card-pictures/fields/form-card-picture'
import { FrozenCardCardPicture } from '@/docs/card-pictures/play/frozen-card-card-picture'
import { FunnelChartCardPicture } from '@/docs/card-pictures/charts/funnel-chart-card-picture'
import { GaugeCardPicture } from '@/docs/card-pictures/charts/gauge-card-picture'
import { GiftCardCardPicture } from '@/docs/card-pictures/shop/gift-card-card-picture'
import { GlassCardPicture } from '@/docs/card-pictures/layout/glass-card-picture'
import { GlowBorderCardPicture } from '@/docs/card-pictures/motion/glow-border-card-picture'
import { GoalBarCardPicture } from '@/docs/card-pictures/charts/goal-bar-card-picture'
import { GradientPickerCardPicture } from '@/docs/card-pictures/choices/gradient-picker-card-picture'
import { GroupedBarsCardPicture } from '@/docs/card-pictures/charts/grouped-bars-card-picture'
import { GuestPickerCardPicture } from '@/docs/card-pictures/choices/guest-picker-card-picture'
import { HabitGardenCardPicture } from '@/docs/card-pictures/play/habit-garden-card-picture'
import { HeaderNavigationCardPicture } from '@/docs/card-pictures/navigation/header-navigation-card-picture'
import { HeatMapCardPicture } from '@/docs/card-pictures/charts/heat-map-card-picture'
import { HelpScreenCardPicture } from '@/docs/card-pictures/screens/help-screen-card-picture'
import { HighlightTextCardPicture } from '@/docs/card-pictures/words-and-labels/highlight-text-card-picture'
import { HintCardPicture } from '@/docs/card-pictures/overlays/hint-card-picture'
import { HoverCardCardPicture } from '@/docs/card-pictures/overlays/hover-card-card-picture'
import { HundredSquaresCardPicture } from '@/docs/card-pictures/charts/hundred-squares-card-picture'
import { IconCardPicture } from '@/docs/card-pictures/icons/icon-card-picture'
import { IdentityCheckScreenCardPicture } from '@/docs/card-pictures/screens/identity-check-screen-card-picture'
import { IllustrationsCardPicture } from '@/docs/card-pictures/illustrations/illustrations-card-picture'
import { ImageComparisonCardPicture } from '@/docs/card-pictures/media/image-comparison-card-picture'
import { ImageCropperCardPicture } from '@/docs/card-pictures/media/image-cropper-card-picture'
import { ImagePickerCardPicture } from '@/docs/card-pictures/media/image-picker-card-picture'
import { ImageViewerCardPicture } from '@/docs/card-pictures/media/image-viewer-card-picture'
import { InboxScreenCardPicture } from '@/docs/card-pictures/screens/inbox-screen-card-picture'
import { IncomingCallScreenCardPicture } from '@/docs/card-pictures/screens/incoming-call-screen-card-picture'
import { IndexBarCardPicture } from '@/docs/card-pictures/navigation/index-bar-card-picture'
import { InlineCtaCardPicture } from '@/docs/card-pictures/layout/inline-cta-card-picture'
import { InputGroupCardPicture } from '@/docs/card-pictures/fields/input-group-card-picture'
import { InputOtpCardPicture } from '@/docs/card-pictures/fields/input-otp-card-picture'
import { IntervalTimerCardPicture } from '@/docs/card-pictures/dates-and-times/interval-timer-card-picture'
import { InviteScreenCardPicture } from '@/docs/card-pictures/screens/invite-screen-card-picture'
import { ItemCardPicture } from '@/docs/card-pictures/lists-and-tables/item-card-picture'
import { JourneyLineCardPicture } from '@/docs/card-pictures/maps-and-places/journey-line-card-picture'
import { KanbanBoardCardPicture } from '@/docs/card-pictures/lists-and-tables/kanban-board-card-picture'
import { KbdCardPicture } from '@/docs/card-pictures/words-and-labels/kbd-card-picture'
import { KeyboardFormCardPicture } from '@/docs/card-pictures/fields/keyboard-form-card-picture'
import { LabelCardPicture } from '@/docs/card-pictures/fields/label-card-picture'
import { LanguagePickerCardPicture } from '@/docs/card-pictures/choices/language-picker-card-picture'
import { LeaderboardCardPicture } from '@/docs/card-pictures/play/leaderboard-card-picture'
import { LegalScreenCardPicture } from '@/docs/card-pictures/screens/legal-screen-card-picture'
import { LessonPathCardPicture } from '@/docs/card-pictures/play/lesson-path-card-picture'
import { LinkPreviewCardPicture } from '@/docs/card-pictures/chat/link-preview-card-picture'
import { ListFooterCardPicture } from '@/docs/card-pictures/lists-and-tables/list-footer-card-picture'
import { ListenerCardPicture } from '@/docs/card-pictures/ai/listener-card-picture'
import { LiveChartCardPicture } from '@/docs/card-pictures/charts/live-chart-card-picture'
import { LivePillCardPicture } from '@/docs/card-pictures/feedback/live-pill-card-picture'
import { LoadingCoverCardPicture } from '@/docs/card-pictures/feedback/loading-cover-card-picture'
import { LocationPickerCardPicture } from '@/docs/card-pictures/maps-and-places/location-picker-card-picture'
import { LyricsCardPicture } from '@/docs/card-pictures/media/lyrics-card-picture'
import { MapStopsCardPicture } from '@/docs/card-pictures/maps-and-places/map-stops-card-picture'
import { MarkdownCardPicture } from '@/docs/card-pictures/words-and-labels/markdown-card-picture'
import { MarkerCardPicture } from '@/docs/card-pictures/words-and-labels/marker-card-picture'
import { MarqueeCardPicture } from '@/docs/card-pictures/motion/marquee-card-picture'
import { MaskedFieldCardPicture } from '@/docs/card-pictures/fields/masked-field-card-picture'
import { MasonryCardPicture } from '@/docs/card-pictures/layout/masonry-card-picture'
import { MatchScoreCardPicture } from '@/docs/card-pictures/play/match-score-card-picture'
import { MemoryShelfCardPicture } from '@/docs/card-pictures/ai/memory-shelf-card-picture'
import { MentionInputCardPicture } from '@/docs/card-pictures/chat/mention-input-card-picture'
import { MenuButtonCardPicture } from '@/docs/card-pictures/navigation/menu-button-card-picture'
import { MenubarCardPicture } from '@/docs/card-pictures/navigation/menubar-card-picture'
import { MercuryCardPicture } from '@/docs/card-pictures/ai/mercury-card-picture'
import { MessageCardPicture } from '@/docs/card-pictures/chat/message-card-picture'
import { MessageScrollerCardPicture } from '@/docs/card-pictures/chat/message-scroller-card-picture'
import { MetricCardPicture } from '@/docs/card-pictures/charts/metric-card-picture'
import { MiniPlayerCardPicture } from '@/docs/card-pictures/media/mini-player-card-picture'
import { MobileAppStoreButtonsCardPicture } from '@/docs/card-pictures/buttons/mobile-app-store-buttons-card-picture'
import { ModelSelectorCardPicture } from '@/docs/card-pictures/ai/model-selector-card-picture'
import { MoneyFieldCardPicture } from '@/docs/card-pictures/fields/money-field-card-picture'
import { MoneyFlowCardPicture } from '@/docs/card-pictures/charts/money-flow-card-picture'
import { MonthPickerCardPicture } from '@/docs/card-pictures/dates-and-times/month-picker-card-picture'
import { MoodSliderCardPicture } from '@/docs/card-pictures/sliders/mood-slider-card-picture'
import { MoonDialCardPicture } from '@/docs/card-pictures/dates-and-times/moon-dial-card-picture'
import { MorphButtonCardPicture } from '@/docs/card-pictures/buttons/morph-button-card-picture'
import { MovingBackgroundCardPicture } from '@/docs/card-pictures/motion/moving-background-card-picture'
import { MultiSelectCardPicture } from '@/docs/card-pictures/choices/multi-select-card-picture'
import { NativeSelectCardPicture } from '@/docs/card-pictures/choices/native-select-card-picture'
import { NavBarCardPicture } from '@/docs/card-pictures/navigation/nav-bar-card-picture'
import { NavigationMenuCardPicture } from '@/docs/card-pictures/navigation/navigation-menu-card-picture'
import { NewPasswordScreenCardPicture } from '@/docs/card-pictures/screens/new-password-screen-card-picture'
import { NoticeBarCardPicture } from '@/docs/card-pictures/feedback/notice-bar-card-picture'
import { NotificationStackCardPicture } from '@/docs/card-pictures/feedback/notification-stack-card-picture'
import { NotificationsScreenCardPicture } from '@/docs/card-pictures/screens/notifications-screen-card-picture'
import { NumberFieldCardPicture } from '@/docs/card-pictures/fields/number-field-card-picture'
import { NumberKeypadCardPicture } from '@/docs/card-pictures/fields/number-keypad-card-picture'
import { NumberTickerCardPicture } from '@/docs/card-pictures/motion/number-ticker-card-picture'
import { OfflineOutboxCardPicture } from '@/docs/card-pictures/feedback/offline-outbox-card-picture'
import { OneLineCardPicture } from '@/docs/card-pictures/ai/one-line-card-picture'
import { OrderSummaryCardPicture } from '@/docs/card-pictures/shop/order-summary-card-picture'
import { OrderTrackingScreenCardPicture } from '@/docs/card-pictures/screens/order-tracking-screen-card-picture'
import { PageHeaderCardPicture } from '@/docs/card-pictures/navigation/page-header-card-picture'
import { PaginationCardPicture } from '@/docs/card-pictures/navigation/pagination-card-picture'
import { ParallaxHeaderCardPicture } from '@/docs/card-pictures/motion/parallax-header-card-picture'
import { PassportStampsCardPicture } from '@/docs/card-pictures/play/passport-stamps-card-picture'
import { PasswordFieldCardPicture } from '@/docs/card-pictures/fields/password-field-card-picture'
import { PayInPartsCardPicture } from '@/docs/card-pictures/shop/pay-in-parts-card-picture'
import { PaywallScreenCardPicture } from '@/docs/card-pictures/screens/paywall-screen-card-picture'
import { PeekCardPicture } from '@/docs/card-pictures/overlays/peek-card-picture'
import { PermissionPreviewCardPicture } from '@/docs/card-pictures/feedback/permission-preview-card-picture'
import { PhoneFieldCardPicture } from '@/docs/card-pictures/fields/phone-field-card-picture'
import { PhotoGridCardPicture } from '@/docs/card-pictures/media/photo-grid-card-picture'
import { PhotoPileCardPicture } from '@/docs/card-pictures/play/photo-pile-card-picture'
import { PictureCardPicture } from '@/docs/card-pictures/media/picture-card-picture'
import { PieChartCardPicture } from '@/docs/card-pictures/charts/pie-chart-card-picture'
import { PillPackCardPicture } from '@/docs/card-pictures/play/pill-pack-card-picture'
import { PlacesMapCardPicture } from '@/docs/card-pictures/maps-and-places/places-map-card-picture'
import { PlanComparisonCardPicture } from '@/docs/card-pictures/shop/plan-comparison-card-picture'
import { PlayButtonCardPicture } from '@/docs/card-pictures/media/play-button-card-picture'
import { PollCardPicture } from '@/docs/card-pictures/choices/poll-card-picture'
import { PopoverCardPicture } from '@/docs/card-pictures/overlays/popover-card-picture'
import { PriceRangeCardPicture } from '@/docs/card-pictures/sliders/price-range-card-picture'
import { PriceTugCardPicture } from '@/docs/card-pictures/sliders/price-tug-card-picture'
import { PrivacyChoicesScreenCardPicture } from '@/docs/card-pictures/screens/privacy-choices-screen-card-picture'
import { ProblemScreenCardPicture } from '@/docs/card-pictures/screens/problem-screen-card-picture'
import { ProductOptionsCardPicture } from '@/docs/card-pictures/shop/product-options-card-picture'
import { ProfileHeaderCardPicture } from '@/docs/card-pictures/layout/profile-header-card-picture'
import { ProfileScreenCardPicture } from '@/docs/card-pictures/screens/profile-screen-card-picture'
import { ProgressCardPicture } from '@/docs/card-pictures/feedback/progress-card-picture'
import { ProgressStepsCardPicture } from '@/docs/card-pictures/navigation/progress-steps-card-picture'
import { ProjectTimelineCardPicture } from '@/docs/card-pictures/dates-and-times/project-timeline-card-picture'
import { PromptSuggestionsCardPicture } from '@/docs/card-pictures/ai/prompt-suggestions-card-picture'
import { PullToRefreshCardPicture } from '@/docs/card-pictures/feedback/pull-to-refresh-card-picture'
import { PunchCardCardPicture } from '@/docs/card-pictures/play/punch-card-card-picture'
import { QrCodeCardPicture } from '@/docs/card-pictures/media/qr-code-card-picture'
import { QuestionnaireCardPicture } from '@/docs/card-pictures/choices/questionnaire-card-picture'
import { QuestionsScreenCardPicture } from '@/docs/card-pictures/screens/questions-screen-card-picture'
import { RadarChartCardPicture } from '@/docs/card-pictures/charts/radar-chart-card-picture'
import { RadioGroupCardPicture } from '@/docs/card-pictures/choices/radio-group-card-picture'
import { RadioTunerCardPicture } from '@/docs/card-pictures/sliders/radio-tuner-card-picture'
import { RankedListCardPicture } from '@/docs/card-pictures/charts/ranked-list-card-picture'
import { RateAppCardPicture } from '@/docs/card-pictures/feedback/rate-app-card-picture'
import { RatingCardPicture } from '@/docs/card-pictures/choices/rating-card-picture'
import { ReactionPickerCardPicture } from '@/docs/card-pictures/chat/reaction-picker-card-picture'
import { ReceiptPrinterCardPicture } from '@/docs/card-pictures/play/receipt-printer-card-picture'
import { ReorderListCardPicture } from '@/docs/card-pictures/lists-and-tables/reorder-list-card-picture'
import { RepeatPickerCardPicture } from '@/docs/card-pictures/dates-and-times/repeat-picker-card-picture'
import { ReplyActionsCardPicture } from '@/docs/card-pictures/ai/reply-actions-card-picture'
import { ResizableCardPicture } from '@/docs/card-pictures/layout/resizable-card-picture'
import { ReturnItemsCardPicture } from '@/docs/card-pictures/shop/return-items-card-picture'
import { ReviewSummaryCardPicture } from '@/docs/card-pictures/shop/review-summary-card-picture'
import { RippleCodeCardPicture } from '@/docs/card-pictures/words-and-labels/ripple-code-card-picture'
import { RotatingWordsCardPicture } from '@/docs/card-pictures/motion/rotating-words-card-picture'
import { RunSplitsCardPicture } from '@/docs/card-pictures/maps-and-places/run-splits-card-picture'
import { SandPlateCardPicture } from '@/docs/card-pictures/ai/sand-plate-card-picture'
import { SavedCardsCardPicture } from '@/docs/card-pictures/shop/saved-cards-card-picture'
import { SavingsJarCardPicture } from '@/docs/card-pictures/play/savings-jar-card-picture'
import { ScatterChartCardPicture } from '@/docs/card-pictures/charts/scatter-chart-card-picture'
import { ScratchCardCardPicture } from '@/docs/card-pictures/play/scratch-card-card-picture'
import { ScrollAreaCardPicture } from '@/docs/card-pictures/layout/scroll-area-card-picture'
import { ScrollFadeCardPicture } from '@/docs/card-pictures/layout/scroll-fade-card-picture'
import { ScrollProgressCardPicture } from '@/docs/card-pictures/navigation/scroll-progress-card-picture'
import { SearchBarCardPicture } from '@/docs/card-pictures/fields/search-bar-card-picture'
import { SearchScreenCardPicture } from '@/docs/card-pictures/screens/search-screen-card-picture'
import { SeatMapCardPicture } from '@/docs/card-pictures/maps-and-places/seat-map-card-picture'
import { SectionFooterCardPicture } from '@/docs/card-pictures/layout/section-footer-card-picture'
import { SectionHeaderCardPicture } from '@/docs/card-pictures/layout/section-header-card-picture'
import { SectionListCardPicture } from '@/docs/card-pictures/lists-and-tables/section-list-card-picture'
import { SelectCardPicture } from '@/docs/card-pictures/choices/select-card-picture'
import { SelectionBarCardPicture } from '@/docs/card-pictures/buttons/selection-bar-card-picture'
import { SeparatorCardPicture } from '@/docs/card-pictures/layout/separator-card-picture'
import { SettingsScreenCardPicture } from '@/docs/card-pictures/screens/settings-screen-card-picture'
import { ShapeLoaderCardPicture } from '@/docs/card-pictures/feedback/shape-loader-card-picture'
import { ShareSheetCardPicture } from '@/docs/card-pictures/overlays/share-sheet-card-picture'
import { SheetCardPicture } from '@/docs/card-pictures/overlays/sheet-card-picture'
import { ShimmerTextCardPicture } from '@/docs/card-pictures/motion/shimmer-text-card-picture'
import { ShowMoreCardPicture } from '@/docs/card-pictures/words-and-labels/show-more-card-picture'
import { ShredderCardPicture } from '@/docs/card-pictures/play/shredder-card-picture'
import { ShutterWheelCardPicture } from '@/docs/card-pictures/dates-and-times/shutter-wheel-card-picture'
import { SidebarCardPicture } from '@/docs/card-pictures/navigation/sidebar-card-picture'
import { SignInScreenCardPicture } from '@/docs/card-pictures/screens/sign-in-screen-card-picture'
import { SignUpScreenCardPicture } from '@/docs/card-pictures/screens/sign-up-screen-card-picture'
import { SignaturePadCardPicture } from '@/docs/card-pictures/fields/signature-pad-card-picture'
import { SignedInDevicesCardPicture } from '@/docs/card-pictures/lists-and-tables/signed-in-devices-card-picture'
import { SizeGuideCardPicture } from '@/docs/card-pictures/shop/size-guide-card-picture'
import { SkeletonCardPicture } from '@/docs/card-pictures/feedback/skeleton-card-picture'
import { SliderCardPicture } from '@/docs/card-pictures/sliders/slider-card-picture'
import { SocialButtonCardPicture } from '@/docs/card-pictures/buttons/social-button-card-picture'
import { SortDeckCardPicture } from '@/docs/card-pictures/play/sort-deck-card-picture'
import { SortableGridCardPicture } from '@/docs/card-pictures/layout/sortable-grid-card-picture'
import { SourcePeekCardPicture } from '@/docs/card-pictures/ai/source-peek-card-picture'
import { SpeedDialCardPicture } from '@/docs/card-pictures/buttons/speed-dial-card-picture'
import { SpinnerCardPicture } from '@/docs/card-pictures/feedback/spinner-card-picture'
import { SplitButtonCardPicture } from '@/docs/card-pictures/buttons/split-button-card-picture'
import { SplitViewCardPicture } from '@/docs/card-pictures/layout/split-view-card-picture'
import { StackedMeterCardPicture } from '@/docs/card-pictures/charts/stacked-meter-card-picture'
import { StepTrayCardPicture } from '@/docs/card-pictures/overlays/step-tray-card-picture'
import { StepperCardPicture } from '@/docs/card-pictures/navigation/stepper-card-picture'
import { StickerPeelCardPicture } from '@/docs/card-pictures/play/sticker-peel-card-picture'
import { StoryViewerCardPicture } from '@/docs/card-pictures/media/story-viewer-card-picture'
import { StreakMapCardPicture } from '@/docs/card-pictures/charts/streak-map-card-picture'
import { StreamingTextCardPicture } from '@/docs/card-pictures/ai/streaming-text-card-picture'
import { SuccessScreenCardPicture } from '@/docs/card-pictures/screens/success-screen-card-picture'
import { SunPathCardPicture } from '@/docs/card-pictures/maps-and-places/sun-path-card-picture'
import { SwipeActionCardPicture } from '@/docs/card-pictures/lists-and-tables/swipe-action-card-picture'
import { SwipeReplyCardPicture } from '@/docs/card-pictures/chat/swipe-reply-card-picture'
import { SwitchCardPicture } from '@/docs/card-pictures/choices/switch-card-picture'
import { TabBarCardPicture } from '@/docs/card-pictures/navigation/tab-bar-card-picture'
import { TableCardPicture } from '@/docs/card-pictures/lists-and-tables/table-card-picture'
import { TabsCardPicture } from '@/docs/card-pictures/navigation/tabs-card-picture'
import { TagCardPicture } from '@/docs/card-pictures/words-and-labels/tag-card-picture'
import { TagsInputCardPicture } from '@/docs/card-pictures/fields/tags-input-card-picture'
import { TapeMeasureCardPicture } from '@/docs/card-pictures/sliders/tape-measure-card-picture'
import { TaskToHourCardPicture } from '@/docs/card-pictures/dates-and-times/task-to-hour-card-picture'
import { TearTicketCardPicture } from '@/docs/card-pictures/play/tear-ticket-card-picture'
import { TeleprompterCardPicture } from '@/docs/card-pictures/media/teleprompter-card-picture'
import { TextEditorsCardPicture } from '@/docs/card-pictures/fields/text-editors-card-picture'
import { TextFieldCardPicture } from '@/docs/card-pictures/fields/text-field-card-picture'
import { TextLinkCardPicture } from '@/docs/card-pictures/words-and-labels/text-link-card-picture'
import { TextareaCardPicture } from '@/docs/card-pictures/fields/textarea-card-picture'
import { ThemeToggleCardPicture } from '@/docs/card-pictures/theme/theme-toggle-card-picture'
import { ThinkingTrailCardPicture } from '@/docs/card-pictures/ai/thinking-trail-card-picture'
import { ThumbMenuCardPicture } from '@/docs/card-pictures/buttons/thumb-menu-card-picture'
import { TideChartCardPicture } from '@/docs/card-pictures/charts/tide-chart-card-picture'
import { TiltCardCardPicture } from '@/docs/card-pictures/motion/tilt-card-card-picture'
import { TimePickerCardPicture } from '@/docs/card-pictures/dates-and-times/time-picker-card-picture'
import { TimeSlotsCardPicture } from '@/docs/card-pictures/dates-and-times/time-slots-card-picture'
import { TimeZoneRibbonCardPicture } from '@/docs/card-pictures/dates-and-times/time-zone-ribbon-card-picture'
import { TimelineCardPicture } from '@/docs/card-pictures/lists-and-tables/timeline-card-picture'
import { ToastCardPicture } from '@/docs/card-pictures/feedback/toast-card-picture'
import { ToggleCardPicture } from '@/docs/card-pictures/choices/toggle-card-picture'
import { ToggleGroupCardPicture } from '@/docs/card-pictures/choices/toggle-group-card-picture'
import { TooltipCardPicture } from '@/docs/card-pictures/overlays/tooltip-card-picture'
import { TossBinCardPicture } from '@/docs/card-pictures/play/toss-bin-card-picture'
import { TournamentBracketCardPicture } from '@/docs/card-pictures/play/tournament-bracket-card-picture'
import { TraceCardPicture } from '@/docs/card-pictures/ai/trace-card-picture'
import { TreeViewCardPicture } from '@/docs/card-pictures/lists-and-tables/tree-view-card-picture'
import { TreemapCardPicture } from '@/docs/card-pictures/charts/treemap-card-picture'
import { TrendLineCardPicture } from '@/docs/card-pictures/charts/trend-line-card-picture'
import { TurningMedalCardPicture } from '@/docs/card-pictures/play/turning-medal-card-picture'
import { TwoFactorScreenCardPicture } from '@/docs/card-pictures/screens/two-factor-screen-card-picture'
import { TypewriterCardPicture } from '@/docs/card-pictures/motion/typewriter-card-picture'
import { TypingDotsCardPicture } from '@/docs/card-pictures/chat/typing-dots-card-picture'
import { UndoButtonCardPicture } from '@/docs/card-pictures/buttons/undo-button-card-picture'
import { UnlockScreenCardPicture } from '@/docs/card-pictures/screens/unlock-screen-card-picture'
import { UtilityButtonsCardPicture } from '@/docs/card-pictures/buttons/utility-buttons-card-picture'
import { VideoFeedCardPicture } from '@/docs/card-pictures/media/video-feed-card-picture'
import { VideoPlayerCardPicture } from '@/docs/card-pictures/media/video-player-card-picture'
import { VideoTrimmerCardPicture } from '@/docs/card-pictures/media/video-trimmer-card-picture'
import { VoiceNoteCardPicture } from '@/docs/card-pictures/chat/voice-note-card-picture'
import { VoiceOrbCardPicture } from '@/docs/card-pictures/ai/voice-orb-card-picture'
import { WaitingShutterCardPicture } from '@/docs/card-pictures/play/waiting-shutter-card-picture'
import { WaterfallChartCardPicture } from '@/docs/card-pictures/charts/waterfall-chart-card-picture'
import { WaveProgressCardPicture } from '@/docs/card-pictures/feedback/wave-progress-card-picture'
import { WeekStripCardPicture } from '@/docs/card-pictures/dates-and-times/week-strip-card-picture'
import { WeeklyHoursCardPicture } from '@/docs/card-pictures/dates-and-times/weekly-hours-card-picture'
import { WeighingScaleCardPicture } from '@/docs/card-pictures/play/weighing-scale-card-picture'
import { WelcomeScreenCardPicture } from '@/docs/card-pictures/screens/welcome-screen-card-picture'
import { WhatsNewScreenCardPicture } from '@/docs/card-pictures/screens/whats-new-screen-card-picture'
import { WheelPickerCardPicture } from '@/docs/card-pictures/sliders/wheel-picker-card-picture'
import type { CatalogueHref } from './component-groups'

export const catalogueCardPictures: Record<CatalogueHref, ComponentType> = {
  '/components/accordion': AccordionCardPicture,
  '/components/account-switcher': AccountSwitcherCardPicture,
  '/components/action-sheet': ActionSheetCardPicture,
  '/components/activity-feed': ActivityFeedCardPicture,
  '/components/activity-gauge': ActivityGaugeCardPicture,
  '/components/add-to-calendar': AddToCalendarCardPicture,
  '/components/address-book': AddressBookCardPicture,
  '/components/address-search': AddressSearchCardPicture,
  '/components/alert': AlertCardPicture,
  '/components/alert-dialog': AlertDialogCardPicture,
  '/components/app-bar': AppBarCardPicture,
  '/components/approval-card': ApprovalCardCardPicture,
  '/components/article-screen': ArticleScreenCardPicture,
  '/components/ask-permission-screen': AskPermissionScreenCardPicture,
  '/components/aspect-ratio': AspectRatioCardPicture,
  '/components/attachment': AttachmentCardPicture,
  '/components/audio-player': AudioPlayerCardPicture,
  '/components/avatar': AvatarCardPicture,
  '/components/background-pattern': BackgroundPatternCardPicture,
  '/components/badge': BadgeCardPicture,
  '/components/badge-link': BadgeLinkCardPicture,
  '/components/bars-with-line': BarsWithLineCardPicture,
  '/components/bill-splitter': BillSplitterCardPicture,
  '/components/body-map': BodyMapCardPicture,
  '/components/brand-icon': BrandIconCardPicture,
  '/components/breadcrumb': BreadcrumbCardPicture,
  '/components/breath-pacer': BreathPacerCardPicture,
  '/components/bubble': BubbleCardPicture,
  '/components/bubble-choice': BubbleChoiceCardPicture,
  '/components/button': ButtonCardPicture,
  '/components/button-group': ButtonGroupCardPicture,
  '/components/buy-bar': BuyBarCardPicture,
  '/components/calendar': CalendarCardPicture,
  '/components/call-screen': CallScreenCardPicture,
  '/components/camera-capture': CameraCaptureCardPicture,
  '/components/candle-timer': CandleTimerCardPicture,
  '/components/candlestick-chart': CandlestickChartCardPicture,
  '/components/card': CardCardPicture,
  '/components/card-wallet': CardWalletCardPicture,
  '/components/carousel': CarouselCardPicture,
  '/components/cart-screen': CartScreenCardPicture,
  '/components/cascade-picker': CascadePickerCardPicture,
  '/components/category-tree': CategoryTreeCardPicture,
  '/components/chart': ChartCardPicture,
  '/components/chat-input': ChatInputCardPicture,
  '/components/check-email-screen': CheckEmailScreenCardPicture,
  '/components/checkbox': CheckboxCardPicture,
  '/components/checkout-screen': CheckoutScreenCardPicture,
  '/components/chip-group': ChipGroupCardPicture,
  '/components/choice-card': ChoiceCardCardPicture,
  '/components/code-block': CodeBlockCardPicture,
  '/components/code-scanner': CodeScannerCardPicture,
  '/components/collapsible': CollapsibleCardPicture,
  '/components/color-picker': ColorPickerCardPicture,
  '/components/combobox': ComboboxCardPicture,
  '/components/command': CommandCardPicture,
  '/components/comment-thread': CommentThreadCardPicture,
  '/components/compare-changes': CompareChangesCardPicture,
  '/components/compass-field': CompassFieldCardPicture,
  '/components/confetti': ConfettiCardPicture,
  '/components/confidence-text': ConfidenceTextCardPicture,
  '/components/confirm-slider': ConfirmSliderCardPicture,
  '/components/context-menu': ContextMenuCardPicture,
  '/components/conversation-screen': ConversationScreenCardPicture,
  '/components/copy-button': CopyButtonCardPicture,
  '/components/countdown': CountdownCardPicture,
  '/components/coupon-field': CouponFieldCardPicture,
  '/components/coupon-wallet': CouponWalletCardPicture,
  '/components/credit-card': CreditCardCardPicture,
  '/components/dashboard-screen': DashboardScreenCardPicture,
  '/components/data-table': DataTableCardPicture,
  '/components/date-picker': DatePickerCardPicture,
  '/components/day-agenda': DayAgendaCardPicture,
  '/components/day-ring': DayRingCardPicture,
  '/components/deep-carousel': DeepCarouselCardPicture,
  '/components/delete-account-screen': DeleteAccountScreenCardPicture,
  '/components/departure-board': DepartureBoardCardPicture,
  '/components/detail-list': DetailListCardPicture,
  '/components/developing-photo': DevelopingPhotoCardPicture,
  '/components/dial': DialCardPicture,
  '/components/dialog': DialogCardPicture,
  '/components/dictation-button': DictationButtonCardPicture,
  '/components/direction': DirectionCardPicture,
  '/components/document-viewer': DocumentViewerCardPicture,
  '/components/dot': DotCardPicture,
  '/components/dot-globe': DotGlobeCardPicture,
  '/components/double-tap-like': DoubleTapLikeCardPicture,
  '/components/download-list': DownloadListCardPicture,
  '/components/drop-to-add': DropToAddCardPicture,
  '/components/dropdown-menu': DropdownMenuCardPicture,
  '/components/eclipse': EclipseCardPicture,
  '/components/edit-profile-screen': EditProfileScreenCardPicture,
  '/components/editable-text': EditableTextCardPicture,
  '/components/email-code-screen': EmailCodeScreenCardPicture,
  '/components/emoji-picker': EmojiPickerCardPicture,
  '/components/empty': EmptyCardPicture,
  '/components/entrance': EntranceCardPicture,
  '/components/envelope': EnvelopeCardPicture,
  '/components/event-calendar': EventCalendarCardPicture,
  '/components/expanding-card': ExpandingCardCardPicture,
  '/components/feature-tour': FeatureTourCardPicture,
  '/components/featured-icon': FeaturedIconCardPicture,
  '/components/feedback-screen': FeedbackScreenCardPicture,
  '/components/field': FieldCardPicture,
  '/components/file-browser': FileBrowserCardPicture,
  '/components/file-icon': FileIconCardPicture,
  '/components/file-upload': FileUploadCardPicture,
  '/components/filter-bar': FilterBarCardPicture,
  '/components/flag': FlagCardPicture,
  '/components/flashcards': FlashcardsCardPicture,
  '/components/flip-card': FlipCardCardPicture,
  '/components/floating-bubble': FloatingBubbleCardPicture,
  '/components/floating-button': FloatingButtonCardPicture,
  '/components/floating-toolbar': FloatingToolbarCardPicture,
  '/components/flock': FlockCardPicture,
  '/components/floor-plan': FloorPlanCardPicture,
  '/components/flying-comments': FlyingCommentsCardPicture,
  '/components/flying-progress': FlyingProgressCardPicture,
  '/components/folded-paper': FoldedPaperCardPicture,
  '/components/forgot-password-screen': ForgotPasswordScreenCardPicture,
  '/components/form': FormCardPicture,
  '/components/frozen-card': FrozenCardCardPicture,
  '/components/funnel-chart': FunnelChartCardPicture,
  '/components/gauge': GaugeCardPicture,
  '/components/gift-card': GiftCardCardPicture,
  '/components/glass': GlassCardPicture,
  '/components/glow-border': GlowBorderCardPicture,
  '/components/goal-bar': GoalBarCardPicture,
  '/components/gradient-picker': GradientPickerCardPicture,
  '/components/grouped-bars': GroupedBarsCardPicture,
  '/components/guest-picker': GuestPickerCardPicture,
  '/components/habit-garden': HabitGardenCardPicture,
  '/components/header-navigation': HeaderNavigationCardPicture,
  '/components/heat-map': HeatMapCardPicture,
  '/components/help-screen': HelpScreenCardPicture,
  '/components/highlight-text': HighlightTextCardPicture,
  '/components/hint': HintCardPicture,
  '/components/hover-card': HoverCardCardPicture,
  '/components/hundred-squares': HundredSquaresCardPicture,
  '/components/icon': IconCardPicture,
  '/components/identity-check-screen': IdentityCheckScreenCardPicture,
  '/components/illustrations': IllustrationsCardPicture,
  '/components/image-comparison': ImageComparisonCardPicture,
  '/components/image-cropper': ImageCropperCardPicture,
  '/components/image-picker': ImagePickerCardPicture,
  '/components/image-viewer': ImageViewerCardPicture,
  '/components/inbox-screen': InboxScreenCardPicture,
  '/components/incoming-call-screen': IncomingCallScreenCardPicture,
  '/components/index-bar': IndexBarCardPicture,
  '/components/inline-cta': InlineCtaCardPicture,
  '/components/input-group': InputGroupCardPicture,
  '/components/input-otp': InputOtpCardPicture,
  '/components/interval-timer': IntervalTimerCardPicture,
  '/components/invite-screen': InviteScreenCardPicture,
  '/components/item': ItemCardPicture,
  '/components/journey-line': JourneyLineCardPicture,
  '/components/kanban-board': KanbanBoardCardPicture,
  '/components/kbd': KbdCardPicture,
  '/components/keyboard-form': KeyboardFormCardPicture,
  '/components/label': LabelCardPicture,
  '/components/language-picker': LanguagePickerCardPicture,
  '/components/leaderboard': LeaderboardCardPicture,
  '/components/legal-screen': LegalScreenCardPicture,
  '/components/lesson-path': LessonPathCardPicture,
  '/components/link-preview': LinkPreviewCardPicture,
  '/components/list-footer': ListFooterCardPicture,
  '/components/listener': ListenerCardPicture,
  '/components/live-chart': LiveChartCardPicture,
  '/components/live-pill': LivePillCardPicture,
  '/components/loading-cover': LoadingCoverCardPicture,
  '/components/location-picker': LocationPickerCardPicture,
  '/components/lyrics': LyricsCardPicture,
  '/components/map-stops': MapStopsCardPicture,
  '/components/markdown': MarkdownCardPicture,
  '/components/marker': MarkerCardPicture,
  '/components/marquee': MarqueeCardPicture,
  '/components/masked-field': MaskedFieldCardPicture,
  '/components/masonry': MasonryCardPicture,
  '/components/match-score': MatchScoreCardPicture,
  '/components/memory-shelf': MemoryShelfCardPicture,
  '/components/mention-input': MentionInputCardPicture,
  '/components/menu-button': MenuButtonCardPicture,
  '/components/menubar': MenubarCardPicture,
  '/components/mercury': MercuryCardPicture,
  '/components/message': MessageCardPicture,
  '/components/message-scroller': MessageScrollerCardPicture,
  '/components/metric': MetricCardPicture,
  '/components/mini-player': MiniPlayerCardPicture,
  '/components/mobile-app-store-buttons': MobileAppStoreButtonsCardPicture,
  '/components/model-selector': ModelSelectorCardPicture,
  '/components/money-field': MoneyFieldCardPicture,
  '/components/money-flow': MoneyFlowCardPicture,
  '/components/month-picker': MonthPickerCardPicture,
  '/components/mood-slider': MoodSliderCardPicture,
  '/components/moon-dial': MoonDialCardPicture,
  '/components/morph-button': MorphButtonCardPicture,
  '/components/moving-background': MovingBackgroundCardPicture,
  '/components/multi-select': MultiSelectCardPicture,
  '/components/native-select': NativeSelectCardPicture,
  '/components/nav-bar': NavBarCardPicture,
  '/components/navigation-menu': NavigationMenuCardPicture,
  '/components/new-password-screen': NewPasswordScreenCardPicture,
  '/components/notice-bar': NoticeBarCardPicture,
  '/components/notification-stack': NotificationStackCardPicture,
  '/components/notifications-screen': NotificationsScreenCardPicture,
  '/components/number-field': NumberFieldCardPicture,
  '/components/number-keypad': NumberKeypadCardPicture,
  '/components/number-ticker': NumberTickerCardPicture,
  '/components/offline-outbox': OfflineOutboxCardPicture,
  '/components/one-line': OneLineCardPicture,
  '/components/order-summary': OrderSummaryCardPicture,
  '/components/order-tracking-screen': OrderTrackingScreenCardPicture,
  '/components/page-header': PageHeaderCardPicture,
  '/components/pagination': PaginationCardPicture,
  '/components/parallax-header': ParallaxHeaderCardPicture,
  '/components/passport-stamps': PassportStampsCardPicture,
  '/components/password-field': PasswordFieldCardPicture,
  '/components/pay-in-parts': PayInPartsCardPicture,
  '/components/paywall-screen': PaywallScreenCardPicture,
  '/components/peek': PeekCardPicture,
  '/components/permission-preview': PermissionPreviewCardPicture,
  '/components/phone-field': PhoneFieldCardPicture,
  '/components/photo-grid': PhotoGridCardPicture,
  '/components/photo-pile': PhotoPileCardPicture,
  '/components/picture': PictureCardPicture,
  '/components/pie-chart': PieChartCardPicture,
  '/components/pill-pack': PillPackCardPicture,
  '/components/places-map': PlacesMapCardPicture,
  '/components/plan-comparison': PlanComparisonCardPicture,
  '/components/play-button': PlayButtonCardPicture,
  '/components/poll': PollCardPicture,
  '/components/popover': PopoverCardPicture,
  '/components/price-range': PriceRangeCardPicture,
  '/components/price-tug': PriceTugCardPicture,
  '/components/privacy-choices-screen': PrivacyChoicesScreenCardPicture,
  '/components/problem-screen': ProblemScreenCardPicture,
  '/components/product-options': ProductOptionsCardPicture,
  '/components/profile-header': ProfileHeaderCardPicture,
  '/components/profile-screen': ProfileScreenCardPicture,
  '/components/progress': ProgressCardPicture,
  '/components/progress-steps': ProgressStepsCardPicture,
  '/components/project-timeline': ProjectTimelineCardPicture,
  '/components/prompt-suggestions': PromptSuggestionsCardPicture,
  '/components/pull-to-refresh': PullToRefreshCardPicture,
  '/components/punch-card': PunchCardCardPicture,
  '/components/qr-code': QrCodeCardPicture,
  '/components/questionnaire': QuestionnaireCardPicture,
  '/components/questions-screen': QuestionsScreenCardPicture,
  '/components/radar-chart': RadarChartCardPicture,
  '/components/radio-group': RadioGroupCardPicture,
  '/components/radio-tuner': RadioTunerCardPicture,
  '/components/ranked-list': RankedListCardPicture,
  '/components/rate-app': RateAppCardPicture,
  '/components/rating': RatingCardPicture,
  '/components/reaction-picker': ReactionPickerCardPicture,
  '/components/receipt-printer': ReceiptPrinterCardPicture,
  '/components/reorder-list': ReorderListCardPicture,
  '/components/repeat-picker': RepeatPickerCardPicture,
  '/components/reply-actions': ReplyActionsCardPicture,
  '/components/resizable': ResizableCardPicture,
  '/components/return-items': ReturnItemsCardPicture,
  '/components/review-summary': ReviewSummaryCardPicture,
  '/components/ripple-code': RippleCodeCardPicture,
  '/components/rotating-words': RotatingWordsCardPicture,
  '/components/run-splits': RunSplitsCardPicture,
  '/components/sand-plate': SandPlateCardPicture,
  '/components/saved-cards': SavedCardsCardPicture,
  '/components/savings-jar': SavingsJarCardPicture,
  '/components/scatter-chart': ScatterChartCardPicture,
  '/components/scratch-card': ScratchCardCardPicture,
  '/components/scroll-area': ScrollAreaCardPicture,
  '/components/scroll-fade': ScrollFadeCardPicture,
  '/components/scroll-progress': ScrollProgressCardPicture,
  '/components/search-bar': SearchBarCardPicture,
  '/components/search-screen': SearchScreenCardPicture,
  '/components/seat-map': SeatMapCardPicture,
  '/components/section-footer': SectionFooterCardPicture,
  '/components/section-header': SectionHeaderCardPicture,
  '/components/section-list': SectionListCardPicture,
  '/components/select': SelectCardPicture,
  '/components/selection-bar': SelectionBarCardPicture,
  '/components/separator': SeparatorCardPicture,
  '/components/settings-screen': SettingsScreenCardPicture,
  '/components/shape-loader': ShapeLoaderCardPicture,
  '/components/share-sheet': ShareSheetCardPicture,
  '/components/sheet': SheetCardPicture,
  '/components/shimmer-text': ShimmerTextCardPicture,
  '/components/show-more': ShowMoreCardPicture,
  '/components/shredder': ShredderCardPicture,
  '/components/shutter-wheel': ShutterWheelCardPicture,
  '/components/sidebar': SidebarCardPicture,
  '/components/sign-in-screen': SignInScreenCardPicture,
  '/components/sign-up-screen': SignUpScreenCardPicture,
  '/components/signature-pad': SignaturePadCardPicture,
  '/components/signed-in-devices': SignedInDevicesCardPicture,
  '/components/size-guide': SizeGuideCardPicture,
  '/components/skeleton': SkeletonCardPicture,
  '/components/slider': SliderCardPicture,
  '/components/social-button': SocialButtonCardPicture,
  '/components/sort-deck': SortDeckCardPicture,
  '/components/sortable-grid': SortableGridCardPicture,
  '/components/source-peek': SourcePeekCardPicture,
  '/components/speed-dial': SpeedDialCardPicture,
  '/components/spinner': SpinnerCardPicture,
  '/components/split-button': SplitButtonCardPicture,
  '/components/split-view': SplitViewCardPicture,
  '/components/stacked-meter': StackedMeterCardPicture,
  '/components/step-tray': StepTrayCardPicture,
  '/components/stepper': StepperCardPicture,
  '/components/sticker-peel': StickerPeelCardPicture,
  '/components/story-viewer': StoryViewerCardPicture,
  '/components/streak-map': StreakMapCardPicture,
  '/components/streaming-text': StreamingTextCardPicture,
  '/components/success-screen': SuccessScreenCardPicture,
  '/components/sun-path': SunPathCardPicture,
  '/components/swipe-action': SwipeActionCardPicture,
  '/components/swipe-reply': SwipeReplyCardPicture,
  '/components/switch': SwitchCardPicture,
  '/components/tab-bar': TabBarCardPicture,
  '/components/table': TableCardPicture,
  '/components/tabs': TabsCardPicture,
  '/components/tag': TagCardPicture,
  '/components/tags-input': TagsInputCardPicture,
  '/components/tape-measure': TapeMeasureCardPicture,
  '/components/task-to-hour': TaskToHourCardPicture,
  '/components/tear-ticket': TearTicketCardPicture,
  '/components/teleprompter': TeleprompterCardPicture,
  '/components/text-editors': TextEditorsCardPicture,
  '/components/text-field': TextFieldCardPicture,
  '/components/text-link': TextLinkCardPicture,
  '/components/textarea': TextareaCardPicture,
  '/components/theme-toggle': ThemeToggleCardPicture,
  '/components/thinking-trail': ThinkingTrailCardPicture,
  '/components/thumb-menu': ThumbMenuCardPicture,
  '/components/tide-chart': TideChartCardPicture,
  '/components/tilt-card': TiltCardCardPicture,
  '/components/time-picker': TimePickerCardPicture,
  '/components/time-slots': TimeSlotsCardPicture,
  '/components/time-zone-ribbon': TimeZoneRibbonCardPicture,
  '/components/timeline': TimelineCardPicture,
  '/components/toast': ToastCardPicture,
  '/components/toggle': ToggleCardPicture,
  '/components/toggle-group': ToggleGroupCardPicture,
  '/components/tooltip': TooltipCardPicture,
  '/components/toss-bin': TossBinCardPicture,
  '/components/tournament-bracket': TournamentBracketCardPicture,
  '/components/trace': TraceCardPicture,
  '/components/tree-view': TreeViewCardPicture,
  '/components/treemap': TreemapCardPicture,
  '/components/trend-line': TrendLineCardPicture,
  '/components/turning-medal': TurningMedalCardPicture,
  '/components/two-factor-screen': TwoFactorScreenCardPicture,
  '/components/typewriter': TypewriterCardPicture,
  '/components/typing-dots': TypingDotsCardPicture,
  '/components/undo-button': UndoButtonCardPicture,
  '/components/unlock-screen': UnlockScreenCardPicture,
  '/components/utility-buttons': UtilityButtonsCardPicture,
  '/components/video-feed': VideoFeedCardPicture,
  '/components/video-player': VideoPlayerCardPicture,
  '/components/video-trimmer': VideoTrimmerCardPicture,
  '/components/voice-note': VoiceNoteCardPicture,
  '/components/voice-orb': VoiceOrbCardPicture,
  '/components/waiting-shutter': WaitingShutterCardPicture,
  '/components/waterfall-chart': WaterfallChartCardPicture,
  '/components/wave-progress': WaveProgressCardPicture,
  '/components/week-strip': WeekStripCardPicture,
  '/components/weekly-hours': WeeklyHoursCardPicture,
  '/components/weighing-scale': WeighingScaleCardPicture,
  '/components/welcome-screen': WelcomeScreenCardPicture,
  '/components/whats-new-screen': WhatsNewScreenCardPicture,
  '/components/wheel-picker': WheelPickerCardPicture,
}
