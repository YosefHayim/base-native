// Written by `pnpm --filter website facts`, never by hand.
import type { ComponentType } from 'react'
import type { CatalogueHref } from './component-groups'

type LoadCardPicture = () => Promise<ComponentType>

// Each card picture is a file of its own, so a page loads only the ones it shows.
export const sampleLoaders: Record<CatalogueHref, LoadCardPicture> = {
  async '/components/accordion'() {
    return (await import('@/components/layout/accordion/card-picture')).AccordionCardPicture
  },
  async '/components/account-switcher'() {
    return (await import('@/components/people/account-switcher/card-picture')).AccountSwitcherCardPicture
  },
  async '/components/action-sheet'() {
    return (await import('@/components/overlays/action-sheet/card-picture')).ActionSheetCardPicture
  },
  async '/components/activity-feed'() {
    return (await import('@/components/lists-and-tables/activity-feed/card-picture')).ActivityFeedCardPicture
  },
  async '/components/activity-gauge'() {
    return (await import('@/components/charts/activity-gauge/card-picture')).ActivityGaugeCardPicture
  },
  async '/components/add-to-calendar'() {
    return (await import('@/components/dates-and-times/add-to-calendar/card-picture')).AddToCalendarCardPicture
  },
  async '/components/address-book'() {
    return (await import('@/components/maps-and-places/address-book/card-picture')).AddressBookCardPicture
  },
  async '/components/address-search'() {
    return (await import('@/components/maps-and-places/address-search/card-picture')).AddressSearchCardPicture
  },
  async '/components/alert'() {
    return (await import('@/components/feedback/alert/card-picture')).AlertCardPicture
  },
  async '/components/alert-dialog'() {
    return (await import('@/components/overlays/alert-dialog/card-picture')).AlertDialogCardPicture
  },
  async '/components/app-bar'() {
    return (await import('@/components/navigation/app-bar/card-picture')).AppBarCardPicture
  },
  async '/components/approval-card'() {
    return (await import('@/components/ai/approval-card/card-picture')).ApprovalCardCardPicture
  },
  async '/components/article-screen'() {
    return (await import('@/components/screens/article-screen/card-picture')).ArticleScreenCardPicture
  },
  async '/components/ask-permission-screen'() {
    return (await import('@/components/screens/ask-permission-screen/card-picture')).AskPermissionScreenCardPicture
  },
  async '/components/aspect-ratio'() {
    return (await import('@/components/layout/aspect-ratio/card-picture')).AspectRatioCardPicture
  },
  async '/components/attachment'() {
    return (await import('@/components/chat/attachment/card-picture')).AttachmentCardPicture
  },
  async '/components/audio-player'() {
    return (await import('@/components/media/audio-player/card-picture')).AudioPlayerCardPicture
  },
  async '/components/avatar'() {
    return (await import('@/components/people/avatar/card-picture')).AvatarCardPicture
  },
  async '/components/background-pattern'() {
    return (await import('@/components/layout/background-pattern/card-picture')).BackgroundPatternCardPicture
  },
  async '/components/badge'() {
    return (await import('@/components/words-and-labels/badge/card-picture')).BadgeCardPicture
  },
  async '/components/badge-link'() {
    return (await import('@/components/words-and-labels/badge-link/card-picture')).BadgeLinkCardPicture
  },
  async '/components/bars-with-line'() {
    return (await import('@/components/charts/bars-with-line/card-picture')).BarsWithLineCardPicture
  },
  async '/components/bill-splitter'() {
    return (await import('@/components/shop/bill-splitter/card-picture')).BillSplitterCardPicture
  },
  async '/components/body-map'() {
    return (await import('@/components/choices/body-map/card-picture')).BodyMapCardPicture
  },
  async '/components/brand-icon'() {
    return (await import('@/components/icons/brand-icon/card-picture')).BrandIconCardPicture
  },
  async '/components/breadcrumb'() {
    return (await import('@/components/navigation/breadcrumb/card-picture')).BreadcrumbCardPicture
  },
  async '/components/breath-pacer'() {
    return (await import('@/components/play/breath-pacer/card-picture')).BreathPacerCardPicture
  },
  async '/components/bubble'() {
    return (await import('@/components/chat/bubble/card-picture')).BubbleCardPicture
  },
  async '/components/bubble-choice'() {
    return (await import('@/components/choices/bubble-choice/card-picture')).BubbleChoiceCardPicture
  },
  async '/components/button'() {
    return (await import('@/components/buttons/button/card-picture')).ButtonCardPicture
  },
  async '/components/button-group'() {
    return (await import('@/components/buttons/button-group/card-picture')).ButtonGroupCardPicture
  },
  async '/components/buy-bar'() {
    return (await import('@/components/shop/buy-bar/card-picture')).BuyBarCardPicture
  },
  async '/components/calendar'() {
    return (await import('@/components/dates-and-times/calendar/card-picture')).CalendarCardPicture
  },
  async '/components/call-screen'() {
    return (await import('@/components/screens/call-screen/card-picture')).CallScreenCardPicture
  },
  async '/components/camera-capture'() {
    return (await import('@/components/media/camera-capture/card-picture')).CameraCaptureCardPicture
  },
  async '/components/candle-timer'() {
    return (await import('@/components/dates-and-times/candle-timer/card-picture')).CandleTimerCardPicture
  },
  async '/components/candlestick-chart'() {
    return (await import('@/components/charts/candlestick-chart/card-picture')).CandlestickChartCardPicture
  },
  async '/components/card'() {
    return (await import('@/components/layout/card/card-picture')).CardCardPicture
  },
  async '/components/card-wallet'() {
    return (await import('@/components/play/card-wallet/card-picture')).CardWalletCardPicture
  },
  async '/components/carousel'() {
    return (await import('@/components/layout/carousel/card-picture')).CarouselCardPicture
  },
  async '/components/cart-screen'() {
    return (await import('@/components/screens/cart-screen/card-picture')).CartScreenCardPicture
  },
  async '/components/cascade-picker'() {
    return (await import('@/components/choices/cascade-picker/card-picture')).CascadePickerCardPicture
  },
  async '/components/category-tree'() {
    return (await import('@/components/lists-and-tables/category-tree/card-picture')).CategoryTreeCardPicture
  },
  async '/components/chart'() {
    return (await import('@/components/charts/chart/card-picture')).ChartCardPicture
  },
  async '/components/chat-input'() {
    return (await import('@/components/chat/chat-input/card-picture')).ChatInputCardPicture
  },
  async '/components/check-email-screen'() {
    return (await import('@/components/screens/check-email-screen/card-picture')).CheckEmailScreenCardPicture
  },
  async '/components/checkbox'() {
    return (await import('@/components/choices/checkbox/card-picture')).CheckboxCardPicture
  },
  async '/components/checkout-screen'() {
    return (await import('@/components/screens/checkout-screen/card-picture')).CheckoutScreenCardPicture
  },
  async '/components/chip-group'() {
    return (await import('@/components/choices/chip-group/card-picture')).ChipGroupCardPicture
  },
  async '/components/choice-card'() {
    return (await import('@/components/choices/choice-card/card-picture')).ChoiceCardCardPicture
  },
  async '/components/code-block'() {
    return (await import('@/components/words-and-labels/code-block/card-picture')).CodeBlockCardPicture
  },
  async '/components/code-scanner'() {
    return (await import('@/components/media/code-scanner/card-picture')).CodeScannerCardPicture
  },
  async '/components/collapsible'() {
    return (await import('@/components/layout/collapsible/card-picture')).CollapsibleCardPicture
  },
  async '/components/color-picker'() {
    return (await import('@/components/choices/color-picker/card-picture')).ColorPickerCardPicture
  },
  async '/components/combobox'() {
    return (await import('@/components/choices/combobox/card-picture')).ComboboxCardPicture
  },
  async '/components/command'() {
    return (await import('@/components/overlays/command/card-picture')).CommandCardPicture
  },
  async '/components/comment-thread'() {
    return (await import('@/components/chat/comment-thread/card-picture')).CommentThreadCardPicture
  },
  async '/components/compare-changes'() {
    return (await import('@/components/words-and-labels/compare-changes/card-picture')).CompareChangesCardPicture
  },
  async '/components/compass-field'() {
    return (await import('@/components/ai/compass-field/card-picture')).CompassFieldCardPicture
  },
  async '/components/confetti'() {
    return (await import('@/components/feedback/confetti/card-picture')).ConfettiCardPicture
  },
  async '/components/confidence-text'() {
    return (await import('@/components/ai/confidence-text/card-picture')).ConfidenceTextCardPicture
  },
  async '/components/confirm-slider'() {
    return (await import('@/components/buttons/confirm-slider/card-picture')).ConfirmSliderCardPicture
  },
  async '/components/context-menu'() {
    return (await import('@/components/overlays/context-menu/card-picture')).ContextMenuCardPicture
  },
  async '/components/conversation-screen'() {
    return (await import('@/components/screens/conversation-screen/card-picture')).ConversationScreenCardPicture
  },
  async '/components/copy-button'() {
    return (await import('@/components/buttons/copy-button/card-picture')).CopyButtonCardPicture
  },
  async '/components/countdown'() {
    return (await import('@/components/dates-and-times/countdown/card-picture')).CountdownCardPicture
  },
  async '/components/coupon-field'() {
    return (await import('@/components/shop/coupon-field/card-picture')).CouponFieldCardPicture
  },
  async '/components/coupon-wallet'() {
    return (await import('@/components/shop/coupon-wallet/card-picture')).CouponWalletCardPicture
  },
  async '/components/credit-card'() {
    return (await import('@/components/shop/credit-card/card-picture')).CreditCardCardPicture
  },
  async '/components/dashboard-screen'() {
    return (await import('@/components/screens/dashboard-screen/card-picture')).DashboardScreenCardPicture
  },
  async '/components/data-table'() {
    return (await import('@/components/lists-and-tables/data-table/card-picture')).DataTableCardPicture
  },
  async '/components/date-picker'() {
    return (await import('@/components/dates-and-times/date-picker/card-picture')).DatePickerCardPicture
  },
  async '/components/day-agenda'() {
    return (await import('@/components/dates-and-times/day-agenda/card-picture')).DayAgendaCardPicture
  },
  async '/components/day-ring'() {
    return (await import('@/components/dates-and-times/day-ring/card-picture')).DayRingCardPicture
  },
  async '/components/deep-carousel'() {
    return (await import('@/components/layout/deep-carousel/card-picture')).DeepCarouselCardPicture
  },
  async '/components/delete-account-screen'() {
    return (await import('@/components/screens/delete-account-screen/card-picture')).DeleteAccountScreenCardPicture
  },
  async '/components/departure-board'() {
    return (await import('@/components/motion/departure-board/card-picture')).DepartureBoardCardPicture
  },
  async '/components/detail-list'() {
    return (await import('@/components/lists-and-tables/detail-list/card-picture')).DetailListCardPicture
  },
  async '/components/developing-photo'() {
    return (await import('@/components/play/developing-photo/card-picture')).DevelopingPhotoCardPicture
  },
  async '/components/dial'() {
    return (await import('@/components/sliders/dial/card-picture')).DialCardPicture
  },
  async '/components/dialog'() {
    return (await import('@/components/overlays/dialog/card-picture')).DialogCardPicture
  },
  async '/components/dictation-button'() {
    return (await import('@/components/chat/dictation-button/card-picture')).DictationButtonCardPicture
  },
  async '/components/direction'() {
    return (await import('@/components/design/direction/card-picture')).DirectionCardPicture
  },
  async '/components/document-viewer'() {
    return (await import('@/components/media/document-viewer/card-picture')).DocumentViewerCardPicture
  },
  async '/components/dot'() {
    return (await import('@/components/words-and-labels/dot/card-picture')).DotCardPicture
  },
  async '/components/dot-globe'() {
    return (await import('@/components/maps-and-places/dot-globe/card-picture')).DotGlobeCardPicture
  },
  async '/components/double-tap-like'() {
    return (await import('@/components/media/double-tap-like/card-picture')).DoubleTapLikeCardPicture
  },
  async '/components/download-list'() {
    return (await import('@/components/feedback/download-list/card-picture')).DownloadListCardPicture
  },
  async '/components/drop-to-add'() {
    return (await import('@/components/lists-and-tables/drop-to-add/card-picture')).DropToAddCardPicture
  },
  async '/components/dropdown-menu'() {
    return (await import('@/components/overlays/dropdown-menu/card-picture')).DropdownMenuCardPicture
  },
  async '/components/eclipse'() {
    return (await import('@/components/ai/eclipse/card-picture')).EclipseCardPicture
  },
  async '/components/edit-profile-screen'() {
    return (await import('@/components/screens/edit-profile-screen/card-picture')).EditProfileScreenCardPicture
  },
  async '/components/editable-text'() {
    return (await import('@/components/fields/editable-text/card-picture')).EditableTextCardPicture
  },
  async '/components/email-code-screen'() {
    return (await import('@/components/screens/email-code-screen/card-picture')).EmailCodeScreenCardPicture
  },
  async '/components/emoji-picker'() {
    return (await import('@/components/choices/emoji-picker/card-picture')).EmojiPickerCardPicture
  },
  async '/components/empty'() {
    return (await import('@/components/feedback/empty/card-picture')).EmptyCardPicture
  },
  async '/components/entrance'() {
    return (await import('@/components/motion/entrance/card-picture')).EntranceCardPicture
  },
  async '/components/envelope'() {
    return (await import('@/components/play/envelope/card-picture')).EnvelopeCardPicture
  },
  async '/components/event-calendar'() {
    return (await import('@/components/dates-and-times/event-calendar/card-picture')).EventCalendarCardPicture
  },
  async '/components/expanding-card'() {
    return (await import('@/components/overlays/expanding-card/card-picture')).ExpandingCardCardPicture
  },
  async '/components/feature-tour'() {
    return (await import('@/components/overlays/feature-tour/card-picture')).FeatureTourCardPicture
  },
  async '/components/featured-icon'() {
    return (await import('@/components/icons/featured-icon/card-picture')).FeaturedIconCardPicture
  },
  async '/components/feedback-screen'() {
    return (await import('@/components/screens/feedback-screen/card-picture')).FeedbackScreenCardPicture
  },
  async '/components/field'() {
    return (await import('@/components/fields/field/card-picture')).FieldCardPicture
  },
  async '/components/file-browser'() {
    return (await import('@/components/lists-and-tables/file-browser/card-picture')).FileBrowserCardPicture
  },
  async '/components/file-icon'() {
    return (await import('@/components/icons/file-icon/card-picture')).FileIconCardPicture
  },
  async '/components/file-upload'() {
    return (await import('@/components/media/file-upload/card-picture')).FileUploadCardPicture
  },
  async '/components/filter-bar'() {
    return (await import('@/components/choices/filter-bar/card-picture')).FilterBarCardPicture
  },
  async '/components/flag'() {
    return (await import('@/components/icons/flag/card-picture')).FlagCardPicture
  },
  async '/components/flashcards'() {
    return (await import('@/components/play/flashcards/card-picture')).FlashcardsCardPicture
  },
  async '/components/flip-card'() {
    return (await import('@/components/motion/flip-card/card-picture')).FlipCardCardPicture
  },
  async '/components/floating-bubble'() {
    return (await import('@/components/buttons/floating-bubble/card-picture')).FloatingBubbleCardPicture
  },
  async '/components/floating-button'() {
    return (await import('@/components/buttons/floating-button/card-picture')).FloatingButtonCardPicture
  },
  async '/components/floating-toolbar'() {
    return (await import('@/components/buttons/floating-toolbar/card-picture')).FloatingToolbarCardPicture
  },
  async '/components/flock'() {
    return (await import('@/components/ai/flock/card-picture')).FlockCardPicture
  },
  async '/components/floor-plan'() {
    return (await import('@/components/maps-and-places/floor-plan/card-picture')).FloorPlanCardPicture
  },
  async '/components/flying-comments'() {
    return (await import('@/components/chat/flying-comments/card-picture')).FlyingCommentsCardPicture
  },
  async '/components/flying-progress'() {
    return (await import('@/components/feedback/flying-progress/card-picture')).FlyingProgressCardPicture
  },
  async '/components/folded-paper'() {
    return (await import('@/components/ai/folded-paper/card-picture')).FoldedPaperCardPicture
  },
  async '/components/forgot-password-screen'() {
    return (await import('@/components/screens/forgot-password-screen/card-picture')).ForgotPasswordScreenCardPicture
  },
  async '/components/form'() {
    return (await import('@/components/fields/form/card-picture')).FormCardPicture
  },
  async '/components/frozen-card'() {
    return (await import('@/components/play/frozen-card/card-picture')).FrozenCardCardPicture
  },
  async '/components/funnel-chart'() {
    return (await import('@/components/charts/funnel-chart/card-picture')).FunnelChartCardPicture
  },
  async '/components/gauge'() {
    return (await import('@/components/charts/gauge/card-picture')).GaugeCardPicture
  },
  async '/components/gift-card'() {
    return (await import('@/components/shop/gift-card/card-picture')).GiftCardCardPicture
  },
  async '/components/glass'() {
    return (await import('@/components/layout/glass/card-picture')).GlassCardPicture
  },
  async '/components/glow-border'() {
    return (await import('@/components/motion/glow-border/card-picture')).GlowBorderCardPicture
  },
  async '/components/goal-bar'() {
    return (await import('@/components/charts/goal-bar/card-picture')).GoalBarCardPicture
  },
  async '/components/gradient-picker'() {
    return (await import('@/components/choices/gradient-picker/card-picture')).GradientPickerCardPicture
  },
  async '/components/grouped-bars'() {
    return (await import('@/components/charts/grouped-bars/card-picture')).GroupedBarsCardPicture
  },
  async '/components/guest-picker'() {
    return (await import('@/components/choices/guest-picker/card-picture')).GuestPickerCardPicture
  },
  async '/components/habit-garden'() {
    return (await import('@/components/play/habit-garden/card-picture')).HabitGardenCardPicture
  },
  async '/components/header-navigation'() {
    return (await import('@/components/navigation/header-navigation/card-picture')).HeaderNavigationCardPicture
  },
  async '/components/heat-map'() {
    return (await import('@/components/charts/heat-map/card-picture')).HeatMapCardPicture
  },
  async '/components/help-screen'() {
    return (await import('@/components/screens/help-screen/card-picture')).HelpScreenCardPicture
  },
  async '/components/highlight-text'() {
    return (await import('@/components/words-and-labels/highlight-text/card-picture')).HighlightTextCardPicture
  },
  async '/components/hint'() {
    return (await import('@/components/overlays/hint/card-picture')).HintCardPicture
  },
  async '/components/hover-card'() {
    return (await import('@/components/overlays/hover-card/card-picture')).HoverCardCardPicture
  },
  async '/components/hundred-squares'() {
    return (await import('@/components/charts/hundred-squares/card-picture')).HundredSquaresCardPicture
  },
  async '/components/icon'() {
    return (await import('@/components/icons/icon/card-picture')).IconCardPicture
  },
  async '/components/identity-check-screen'() {
    return (await import('@/components/screens/identity-check-screen/card-picture')).IdentityCheckScreenCardPicture
  },
  async '/components/illustrations'() {
    return (await import('@/components/illustrations/illustrations/card-picture')).IllustrationsCardPicture
  },
  async '/components/image-comparison'() {
    return (await import('@/components/media/image-comparison/card-picture')).ImageComparisonCardPicture
  },
  async '/components/image-cropper'() {
    return (await import('@/components/media/image-cropper/card-picture')).ImageCropperCardPicture
  },
  async '/components/image-picker'() {
    return (await import('@/components/media/image-picker/card-picture')).ImagePickerCardPicture
  },
  async '/components/image-viewer'() {
    return (await import('@/components/media/image-viewer/card-picture')).ImageViewerCardPicture
  },
  async '/components/inbox-screen'() {
    return (await import('@/components/screens/inbox-screen/card-picture')).InboxScreenCardPicture
  },
  async '/components/incoming-call-screen'() {
    return (await import('@/components/screens/incoming-call-screen/card-picture')).IncomingCallScreenCardPicture
  },
  async '/components/index-bar'() {
    return (await import('@/components/navigation/index-bar/card-picture')).IndexBarCardPicture
  },
  async '/components/inline-cta'() {
    return (await import('@/components/layout/inline-cta/card-picture')).InlineCtaCardPicture
  },
  async '/components/input-group'() {
    return (await import('@/components/fields/input-group/card-picture')).InputGroupCardPicture
  },
  async '/components/input-otp'() {
    return (await import('@/components/fields/input-otp/card-picture')).InputOtpCardPicture
  },
  async '/components/interval-timer'() {
    return (await import('@/components/dates-and-times/interval-timer/card-picture')).IntervalTimerCardPicture
  },
  async '/components/invite-screen'() {
    return (await import('@/components/screens/invite-screen/card-picture')).InviteScreenCardPicture
  },
  async '/components/item'() {
    return (await import('@/components/lists-and-tables/item/card-picture')).ItemCardPicture
  },
  async '/components/journey-line'() {
    return (await import('@/components/maps-and-places/journey-line/card-picture')).JourneyLineCardPicture
  },
  async '/components/kanban-board'() {
    return (await import('@/components/lists-and-tables/kanban-board/card-picture')).KanbanBoardCardPicture
  },
  async '/components/kbd'() {
    return (await import('@/components/words-and-labels/kbd/card-picture')).KbdCardPicture
  },
  async '/components/keyboard-form'() {
    return (await import('@/components/fields/keyboard-form/card-picture')).KeyboardFormCardPicture
  },
  async '/components/label'() {
    return (await import('@/components/fields/label/card-picture')).LabelCardPicture
  },
  async '/components/language-picker'() {
    return (await import('@/components/choices/language-picker/card-picture')).LanguagePickerCardPicture
  },
  async '/components/leaderboard'() {
    return (await import('@/components/play/leaderboard/card-picture')).LeaderboardCardPicture
  },
  async '/components/legal-screen'() {
    return (await import('@/components/screens/legal-screen/card-picture')).LegalScreenCardPicture
  },
  async '/components/lesson-path'() {
    return (await import('@/components/play/lesson-path/card-picture')).LessonPathCardPicture
  },
  async '/components/link-preview'() {
    return (await import('@/components/chat/link-preview/card-picture')).LinkPreviewCardPicture
  },
  async '/components/list-footer'() {
    return (await import('@/components/lists-and-tables/list-footer/card-picture')).ListFooterCardPicture
  },
  async '/components/listener'() {
    return (await import('@/components/ai/listener/card-picture')).ListenerCardPicture
  },
  async '/components/live-chart'() {
    return (await import('@/components/charts/live-chart/card-picture')).LiveChartCardPicture
  },
  async '/components/live-pill'() {
    return (await import('@/components/feedback/live-pill/card-picture')).LivePillCardPicture
  },
  async '/components/loading-cover'() {
    return (await import('@/components/feedback/loading-cover/card-picture')).LoadingCoverCardPicture
  },
  async '/components/location-picker'() {
    return (await import('@/components/maps-and-places/location-picker/card-picture')).LocationPickerCardPicture
  },
  async '/components/lyrics'() {
    return (await import('@/components/media/lyrics/card-picture')).LyricsCardPicture
  },
  async '/components/map-stops'() {
    return (await import('@/components/maps-and-places/map-stops/card-picture')).MapStopsCardPicture
  },
  async '/components/markdown'() {
    return (await import('@/components/words-and-labels/markdown/card-picture')).MarkdownCardPicture
  },
  async '/components/marker'() {
    return (await import('@/components/words-and-labels/marker/card-picture')).MarkerCardPicture
  },
  async '/components/marquee'() {
    return (await import('@/components/motion/marquee/card-picture')).MarqueeCardPicture
  },
  async '/components/masked-field'() {
    return (await import('@/components/fields/masked-field/card-picture')).MaskedFieldCardPicture
  },
  async '/components/masonry'() {
    return (await import('@/components/layout/masonry/card-picture')).MasonryCardPicture
  },
  async '/components/match-score'() {
    return (await import('@/components/play/match-score/card-picture')).MatchScoreCardPicture
  },
  async '/components/memory-shelf'() {
    return (await import('@/components/ai/memory-shelf/card-picture')).MemoryShelfCardPicture
  },
  async '/components/mention-input'() {
    return (await import('@/components/chat/mention-input/card-picture')).MentionInputCardPicture
  },
  async '/components/menu-button'() {
    return (await import('@/components/navigation/menu-button/card-picture')).MenuButtonCardPicture
  },
  async '/components/menubar'() {
    return (await import('@/components/navigation/menubar/card-picture')).MenubarCardPicture
  },
  async '/components/mercury'() {
    return (await import('@/components/ai/mercury/card-picture')).MercuryCardPicture
  },
  async '/components/message'() {
    return (await import('@/components/chat/message/card-picture')).MessageCardPicture
  },
  async '/components/message-scroller'() {
    return (await import('@/components/chat/message-scroller/card-picture')).MessageScrollerCardPicture
  },
  async '/components/metric'() {
    return (await import('@/components/charts/metric/card-picture')).MetricCardPicture
  },
  async '/components/mini-player'() {
    return (await import('@/components/media/mini-player/card-picture')).MiniPlayerCardPicture
  },
  async '/components/mobile-app-store-buttons'() {
    return (await import('@/components/buttons/mobile-app-store-buttons/card-picture')).MobileAppStoreButtonsCardPicture
  },
  async '/components/model-selector'() {
    return (await import('@/components/ai/model-selector/card-picture')).ModelSelectorCardPicture
  },
  async '/components/money-field'() {
    return (await import('@/components/fields/money-field/card-picture')).MoneyFieldCardPicture
  },
  async '/components/money-flow'() {
    return (await import('@/components/charts/money-flow/card-picture')).MoneyFlowCardPicture
  },
  async '/components/month-picker'() {
    return (await import('@/components/dates-and-times/month-picker/card-picture')).MonthPickerCardPicture
  },
  async '/components/mood-slider'() {
    return (await import('@/components/sliders/mood-slider/card-picture')).MoodSliderCardPicture
  },
  async '/components/moon-dial'() {
    return (await import('@/components/dates-and-times/moon-dial/card-picture')).MoonDialCardPicture
  },
  async '/components/morph-button'() {
    return (await import('@/components/buttons/morph-button/card-picture')).MorphButtonCardPicture
  },
  async '/components/moving-background'() {
    return (await import('@/components/motion/moving-background/card-picture')).MovingBackgroundCardPicture
  },
  async '/components/multi-select'() {
    return (await import('@/components/choices/multi-select/card-picture')).MultiSelectCardPicture
  },
  async '/components/native-select'() {
    return (await import('@/components/choices/native-select/card-picture')).NativeSelectCardPicture
  },
  async '/components/nav-bar'() {
    return (await import('@/components/navigation/nav-bar/card-picture')).NavBarCardPicture
  },
  async '/components/navigation-menu'() {
    return (await import('@/components/navigation/navigation-menu/card-picture')).NavigationMenuCardPicture
  },
  async '/components/new-password-screen'() {
    return (await import('@/components/screens/new-password-screen/card-picture')).NewPasswordScreenCardPicture
  },
  async '/components/notice-bar'() {
    return (await import('@/components/feedback/notice-bar/card-picture')).NoticeBarCardPicture
  },
  async '/components/notification-stack'() {
    return (await import('@/components/feedback/notification-stack/card-picture')).NotificationStackCardPicture
  },
  async '/components/notifications-screen'() {
    return (await import('@/components/screens/notifications-screen/card-picture')).NotificationsScreenCardPicture
  },
  async '/components/number-field'() {
    return (await import('@/components/fields/number-field/card-picture')).NumberFieldCardPicture
  },
  async '/components/number-keypad'() {
    return (await import('@/components/fields/number-keypad/card-picture')).NumberKeypadCardPicture
  },
  async '/components/number-ticker'() {
    return (await import('@/components/motion/number-ticker/card-picture')).NumberTickerCardPicture
  },
  async '/components/offline-outbox'() {
    return (await import('@/components/feedback/offline-outbox/card-picture')).OfflineOutboxCardPicture
  },
  async '/components/one-line'() {
    return (await import('@/components/ai/one-line/card-picture')).OneLineCardPicture
  },
  async '/components/order-summary'() {
    return (await import('@/components/shop/order-summary/card-picture')).OrderSummaryCardPicture
  },
  async '/components/order-tracking-screen'() {
    return (await import('@/components/screens/order-tracking-screen/card-picture')).OrderTrackingScreenCardPicture
  },
  async '/components/page-header'() {
    return (await import('@/components/navigation/page-header/card-picture')).PageHeaderCardPicture
  },
  async '/components/pagination'() {
    return (await import('@/components/navigation/pagination/card-picture')).PaginationCardPicture
  },
  async '/components/parallax-header'() {
    return (await import('@/components/motion/parallax-header/card-picture')).ParallaxHeaderCardPicture
  },
  async '/components/passport-stamps'() {
    return (await import('@/components/play/passport-stamps/card-picture')).PassportStampsCardPicture
  },
  async '/components/password-field'() {
    return (await import('@/components/fields/password-field/card-picture')).PasswordFieldCardPicture
  },
  async '/components/pay-in-parts'() {
    return (await import('@/components/shop/pay-in-parts/card-picture')).PayInPartsCardPicture
  },
  async '/components/paywall-screen'() {
    return (await import('@/components/screens/paywall-screen/card-picture')).PaywallScreenCardPicture
  },
  async '/components/peek'() {
    return (await import('@/components/overlays/peek/card-picture')).PeekCardPicture
  },
  async '/components/permission-preview'() {
    return (await import('@/components/feedback/permission-preview/card-picture')).PermissionPreviewCardPicture
  },
  async '/components/phone-field'() {
    return (await import('@/components/fields/phone-field/card-picture')).PhoneFieldCardPicture
  },
  async '/components/photo-grid'() {
    return (await import('@/components/media/photo-grid/card-picture')).PhotoGridCardPicture
  },
  async '/components/photo-pile'() {
    return (await import('@/components/play/photo-pile/card-picture')).PhotoPileCardPicture
  },
  async '/components/picture'() {
    return (await import('@/components/media/picture/card-picture')).PictureCardPicture
  },
  async '/components/pie-chart'() {
    return (await import('@/components/charts/pie-chart/card-picture')).PieChartCardPicture
  },
  async '/components/pill-pack'() {
    return (await import('@/components/play/pill-pack/card-picture')).PillPackCardPicture
  },
  async '/components/places-map'() {
    return (await import('@/components/maps-and-places/places-map/card-picture')).PlacesMapCardPicture
  },
  async '/components/plan-comparison'() {
    return (await import('@/components/shop/plan-comparison/card-picture')).PlanComparisonCardPicture
  },
  async '/components/play-button'() {
    return (await import('@/components/media/play-button/card-picture')).PlayButtonCardPicture
  },
  async '/components/poll'() {
    return (await import('@/components/choices/poll/card-picture')).PollCardPicture
  },
  async '/components/popover'() {
    return (await import('@/components/overlays/popover/card-picture')).PopoverCardPicture
  },
  async '/components/price-range'() {
    return (await import('@/components/sliders/price-range/card-picture')).PriceRangeCardPicture
  },
  async '/components/price-tug'() {
    return (await import('@/components/sliders/price-tug/card-picture')).PriceTugCardPicture
  },
  async '/components/privacy-choices-screen'() {
    return (await import('@/components/screens/privacy-choices-screen/card-picture')).PrivacyChoicesScreenCardPicture
  },
  async '/components/problem-screen'() {
    return (await import('@/components/screens/problem-screen/card-picture')).ProblemScreenCardPicture
  },
  async '/components/product-options'() {
    return (await import('@/components/shop/product-options/card-picture')).ProductOptionsCardPicture
  },
  async '/components/profile-header'() {
    return (await import('@/components/layout/profile-header/card-picture')).ProfileHeaderCardPicture
  },
  async '/components/profile-screen'() {
    return (await import('@/components/screens/profile-screen/card-picture')).ProfileScreenCardPicture
  },
  async '/components/progress'() {
    return (await import('@/components/feedback/progress/card-picture')).ProgressCardPicture
  },
  async '/components/progress-steps'() {
    return (await import('@/components/navigation/progress-steps/card-picture')).ProgressStepsCardPicture
  },
  async '/components/project-timeline'() {
    return (await import('@/components/dates-and-times/project-timeline/card-picture')).ProjectTimelineCardPicture
  },
  async '/components/prompt-suggestions'() {
    return (await import('@/components/ai/prompt-suggestions/card-picture')).PromptSuggestionsCardPicture
  },
  async '/components/pull-to-refresh'() {
    return (await import('@/components/feedback/pull-to-refresh/card-picture')).PullToRefreshCardPicture
  },
  async '/components/punch-card'() {
    return (await import('@/components/play/punch-card/card-picture')).PunchCardCardPicture
  },
  async '/components/qr-code'() {
    return (await import('@/components/media/qr-code/card-picture')).QrCodeCardPicture
  },
  async '/components/questionnaire'() {
    return (await import('@/components/choices/questionnaire/card-picture')).QuestionnaireCardPicture
  },
  async '/components/questions-screen'() {
    return (await import('@/components/screens/questions-screen/card-picture')).QuestionsScreenCardPicture
  },
  async '/components/radar-chart'() {
    return (await import('@/components/charts/radar-chart/card-picture')).RadarChartCardPicture
  },
  async '/components/radio-group'() {
    return (await import('@/components/choices/radio-group/card-picture')).RadioGroupCardPicture
  },
  async '/components/radio-tuner'() {
    return (await import('@/components/sliders/radio-tuner/card-picture')).RadioTunerCardPicture
  },
  async '/components/ranked-list'() {
    return (await import('@/components/charts/ranked-list/card-picture')).RankedListCardPicture
  },
  async '/components/rate-app'() {
    return (await import('@/components/feedback/rate-app/card-picture')).RateAppCardPicture
  },
  async '/components/rating'() {
    return (await import('@/components/choices/rating/card-picture')).RatingCardPicture
  },
  async '/components/reaction-picker'() {
    return (await import('@/components/chat/reaction-picker/card-picture')).ReactionPickerCardPicture
  },
  async '/components/receipt-printer'() {
    return (await import('@/components/play/receipt-printer/card-picture')).ReceiptPrinterCardPicture
  },
  async '/components/reorder-list'() {
    return (await import('@/components/lists-and-tables/reorder-list/card-picture')).ReorderListCardPicture
  },
  async '/components/repeat-picker'() {
    return (await import('@/components/dates-and-times/repeat-picker/card-picture')).RepeatPickerCardPicture
  },
  async '/components/reply-actions'() {
    return (await import('@/components/ai/reply-actions/card-picture')).ReplyActionsCardPicture
  },
  async '/components/resizable'() {
    return (await import('@/components/layout/resizable/card-picture')).ResizableCardPicture
  },
  async '/components/return-items'() {
    return (await import('@/components/shop/return-items/card-picture')).ReturnItemsCardPicture
  },
  async '/components/review-summary'() {
    return (await import('@/components/shop/review-summary/card-picture')).ReviewSummaryCardPicture
  },
  async '/components/ripple-code'() {
    return (await import('@/components/words-and-labels/ripple-code/card-picture')).RippleCodeCardPicture
  },
  async '/components/rotating-words'() {
    return (await import('@/components/motion/rotating-words/card-picture')).RotatingWordsCardPicture
  },
  async '/components/run-splits'() {
    return (await import('@/components/maps-and-places/run-splits/card-picture')).RunSplitsCardPicture
  },
  async '/components/sand-plate'() {
    return (await import('@/components/ai/sand-plate/card-picture')).SandPlateCardPicture
  },
  async '/components/saved-cards'() {
    return (await import('@/components/shop/saved-cards/card-picture')).SavedCardsCardPicture
  },
  async '/components/savings-jar'() {
    return (await import('@/components/play/savings-jar/card-picture')).SavingsJarCardPicture
  },
  async '/components/scatter-chart'() {
    return (await import('@/components/charts/scatter-chart/card-picture')).ScatterChartCardPicture
  },
  async '/components/scratch-card'() {
    return (await import('@/components/play/scratch-card/card-picture')).ScratchCardCardPicture
  },
  async '/components/scroll-area'() {
    return (await import('@/components/layout/scroll-area/card-picture')).ScrollAreaCardPicture
  },
  async '/components/scroll-fade'() {
    return (await import('@/components/layout/scroll-fade/card-picture')).ScrollFadeCardPicture
  },
  async '/components/scroll-progress'() {
    return (await import('@/components/navigation/scroll-progress/card-picture')).ScrollProgressCardPicture
  },
  async '/components/search-bar'() {
    return (await import('@/components/fields/search-bar/card-picture')).SearchBarCardPicture
  },
  async '/components/search-screen'() {
    return (await import('@/components/screens/search-screen/card-picture')).SearchScreenCardPicture
  },
  async '/components/seat-map'() {
    return (await import('@/components/maps-and-places/seat-map/card-picture')).SeatMapCardPicture
  },
  async '/components/section-footer'() {
    return (await import('@/components/layout/section-footer/card-picture')).SectionFooterCardPicture
  },
  async '/components/section-header'() {
    return (await import('@/components/layout/section-header/card-picture')).SectionHeaderCardPicture
  },
  async '/components/section-list'() {
    return (await import('@/components/lists-and-tables/section-list/card-picture')).SectionListCardPicture
  },
  async '/components/select'() {
    return (await import('@/components/choices/select/card-picture')).SelectCardPicture
  },
  async '/components/selection-bar'() {
    return (await import('@/components/buttons/selection-bar/card-picture')).SelectionBarCardPicture
  },
  async '/components/separator'() {
    return (await import('@/components/layout/separator/card-picture')).SeparatorCardPicture
  },
  async '/components/settings-screen'() {
    return (await import('@/components/screens/settings-screen/card-picture')).SettingsScreenCardPicture
  },
  async '/components/shape-loader'() {
    return (await import('@/components/feedback/shape-loader/card-picture')).ShapeLoaderCardPicture
  },
  async '/components/share-sheet'() {
    return (await import('@/components/overlays/share-sheet/card-picture')).ShareSheetCardPicture
  },
  async '/components/sheet'() {
    return (await import('@/components/overlays/sheet/card-picture')).SheetCardPicture
  },
  async '/components/shimmer-text'() {
    return (await import('@/components/motion/shimmer-text/card-picture')).ShimmerTextCardPicture
  },
  async '/components/show-more'() {
    return (await import('@/components/words-and-labels/show-more/card-picture')).ShowMoreCardPicture
  },
  async '/components/shredder'() {
    return (await import('@/components/play/shredder/card-picture')).ShredderCardPicture
  },
  async '/components/shutter-wheel'() {
    return (await import('@/components/dates-and-times/shutter-wheel/card-picture')).ShutterWheelCardPicture
  },
  async '/components/sidebar'() {
    return (await import('@/components/navigation/sidebar/card-picture')).SidebarCardPicture
  },
  async '/components/sign-in-screen'() {
    return (await import('@/components/screens/sign-in-screen/card-picture')).SignInScreenCardPicture
  },
  async '/components/sign-up-screen'() {
    return (await import('@/components/screens/sign-up-screen/card-picture')).SignUpScreenCardPicture
  },
  async '/components/signature-pad'() {
    return (await import('@/components/fields/signature-pad/card-picture')).SignaturePadCardPicture
  },
  async '/components/signed-in-devices'() {
    return (await import('@/components/lists-and-tables/signed-in-devices/card-picture')).SignedInDevicesCardPicture
  },
  async '/components/size-guide'() {
    return (await import('@/components/shop/size-guide/card-picture')).SizeGuideCardPicture
  },
  async '/components/skeleton'() {
    return (await import('@/components/feedback/skeleton/card-picture')).SkeletonCardPicture
  },
  async '/components/slider'() {
    return (await import('@/components/sliders/slider/card-picture')).SliderCardPicture
  },
  async '/components/social-button'() {
    return (await import('@/components/buttons/social-button/card-picture')).SocialButtonCardPicture
  },
  async '/components/sort-deck'() {
    return (await import('@/components/play/sort-deck/card-picture')).SortDeckCardPicture
  },
  async '/components/sortable-grid'() {
    return (await import('@/components/layout/sortable-grid/card-picture')).SortableGridCardPicture
  },
  async '/components/source-peek'() {
    return (await import('@/components/ai/source-peek/card-picture')).SourcePeekCardPicture
  },
  async '/components/speed-dial'() {
    return (await import('@/components/buttons/speed-dial/card-picture')).SpeedDialCardPicture
  },
  async '/components/spinner'() {
    return (await import('@/components/feedback/spinner/card-picture')).SpinnerCardPicture
  },
  async '/components/split-button'() {
    return (await import('@/components/buttons/split-button/card-picture')).SplitButtonCardPicture
  },
  async '/components/split-view'() {
    return (await import('@/components/layout/split-view/card-picture')).SplitViewCardPicture
  },
  async '/components/stacked-meter'() {
    return (await import('@/components/charts/stacked-meter/card-picture')).StackedMeterCardPicture
  },
  async '/components/step-tray'() {
    return (await import('@/components/overlays/step-tray/card-picture')).StepTrayCardPicture
  },
  async '/components/stepper'() {
    return (await import('@/components/navigation/stepper/card-picture')).StepperCardPicture
  },
  async '/components/sticker-peel'() {
    return (await import('@/components/play/sticker-peel/card-picture')).StickerPeelCardPicture
  },
  async '/components/story-viewer'() {
    return (await import('@/components/media/story-viewer/card-picture')).StoryViewerCardPicture
  },
  async '/components/streak-map'() {
    return (await import('@/components/charts/streak-map/card-picture')).StreakMapCardPicture
  },
  async '/components/streaming-text'() {
    return (await import('@/components/ai/streaming-text/card-picture')).StreamingTextCardPicture
  },
  async '/components/success-screen'() {
    return (await import('@/components/screens/success-screen/card-picture')).SuccessScreenCardPicture
  },
  async '/components/sun-path'() {
    return (await import('@/components/maps-and-places/sun-path/card-picture')).SunPathCardPicture
  },
  async '/components/swipe-action'() {
    return (await import('@/components/lists-and-tables/swipe-action/card-picture')).SwipeActionCardPicture
  },
  async '/components/swipe-reply'() {
    return (await import('@/components/chat/swipe-reply/card-picture')).SwipeReplyCardPicture
  },
  async '/components/switch'() {
    return (await import('@/components/choices/switch/card-picture')).SwitchCardPicture
  },
  async '/components/tab-bar'() {
    return (await import('@/components/navigation/tab-bar/card-picture')).TabBarCardPicture
  },
  async '/components/table'() {
    return (await import('@/components/lists-and-tables/table/card-picture')).TableCardPicture
  },
  async '/components/tabs'() {
    return (await import('@/components/navigation/tabs/card-picture')).TabsCardPicture
  },
  async '/components/tag'() {
    return (await import('@/components/words-and-labels/tag/card-picture')).TagCardPicture
  },
  async '/components/tags-input'() {
    return (await import('@/components/fields/tags-input/card-picture')).TagsInputCardPicture
  },
  async '/components/tape-measure'() {
    return (await import('@/components/sliders/tape-measure/card-picture')).TapeMeasureCardPicture
  },
  async '/components/task-to-hour'() {
    return (await import('@/components/dates-and-times/task-to-hour/card-picture')).TaskToHourCardPicture
  },
  async '/components/tear-ticket'() {
    return (await import('@/components/play/tear-ticket/card-picture')).TearTicketCardPicture
  },
  async '/components/teleprompter'() {
    return (await import('@/components/media/teleprompter/card-picture')).TeleprompterCardPicture
  },
  async '/components/text-editors'() {
    return (await import('@/components/fields/text-editors/card-picture')).TextEditorsCardPicture
  },
  async '/components/text-field'() {
    return (await import('@/components/fields/text-field/card-picture')).TextFieldCardPicture
  },
  async '/components/text-link'() {
    return (await import('@/components/words-and-labels/text-link/card-picture')).TextLinkCardPicture
  },
  async '/components/textarea'() {
    return (await import('@/components/fields/textarea/card-picture')).TextareaCardPicture
  },
  async '/components/theme-toggle'() {
    return (await import('@/components/theme/theme-toggle/card-picture')).ThemeToggleCardPicture
  },
  async '/components/thinking-trail'() {
    return (await import('@/components/ai/thinking-trail/card-picture')).ThinkingTrailCardPicture
  },
  async '/components/thumb-menu'() {
    return (await import('@/components/buttons/thumb-menu/card-picture')).ThumbMenuCardPicture
  },
  async '/components/tide-chart'() {
    return (await import('@/components/charts/tide-chart/card-picture')).TideChartCardPicture
  },
  async '/components/tilt-card'() {
    return (await import('@/components/motion/tilt-card/card-picture')).TiltCardCardPicture
  },
  async '/components/time-picker'() {
    return (await import('@/components/dates-and-times/time-picker/card-picture')).TimePickerCardPicture
  },
  async '/components/time-slots'() {
    return (await import('@/components/dates-and-times/time-slots/card-picture')).TimeSlotsCardPicture
  },
  async '/components/time-zone-ribbon'() {
    return (await import('@/components/dates-and-times/time-zone-ribbon/card-picture')).TimeZoneRibbonCardPicture
  },
  async '/components/timeline'() {
    return (await import('@/components/lists-and-tables/timeline/card-picture')).TimelineCardPicture
  },
  async '/components/toast'() {
    return (await import('@/components/feedback/toast/card-picture')).ToastCardPicture
  },
  async '/components/toggle'() {
    return (await import('@/components/choices/toggle/card-picture')).ToggleCardPicture
  },
  async '/components/toggle-group'() {
    return (await import('@/components/choices/toggle-group/card-picture')).ToggleGroupCardPicture
  },
  async '/components/tooltip'() {
    return (await import('@/components/overlays/tooltip/card-picture')).TooltipCardPicture
  },
  async '/components/toss-bin'() {
    return (await import('@/components/play/toss-bin/card-picture')).TossBinCardPicture
  },
  async '/components/tournament-bracket'() {
    return (await import('@/components/play/tournament-bracket/card-picture')).TournamentBracketCardPicture
  },
  async '/components/trace'() {
    return (await import('@/components/ai/trace/card-picture')).TraceCardPicture
  },
  async '/components/tree-view'() {
    return (await import('@/components/lists-and-tables/tree-view/card-picture')).TreeViewCardPicture
  },
  async '/components/treemap'() {
    return (await import('@/components/charts/treemap/card-picture')).TreemapCardPicture
  },
  async '/components/trend-line'() {
    return (await import('@/components/charts/trend-line/card-picture')).TrendLineCardPicture
  },
  async '/components/turning-medal'() {
    return (await import('@/components/play/turning-medal/card-picture')).TurningMedalCardPicture
  },
  async '/components/two-factor-screen'() {
    return (await import('@/components/screens/two-factor-screen/card-picture')).TwoFactorScreenCardPicture
  },
  async '/components/typewriter'() {
    return (await import('@/components/motion/typewriter/card-picture')).TypewriterCardPicture
  },
  async '/components/typing-dots'() {
    return (await import('@/components/chat/typing-dots/card-picture')).TypingDotsCardPicture
  },
  async '/components/undo-button'() {
    return (await import('@/components/buttons/undo-button/card-picture')).UndoButtonCardPicture
  },
  async '/components/unlock-screen'() {
    return (await import('@/components/screens/unlock-screen/card-picture')).UnlockScreenCardPicture
  },
  async '/components/utility-buttons'() {
    return (await import('@/components/buttons/utility-buttons/card-picture')).UtilityButtonsCardPicture
  },
  async '/components/video-feed'() {
    return (await import('@/components/media/video-feed/card-picture')).VideoFeedCardPicture
  },
  async '/components/video-player'() {
    return (await import('@/components/media/video-player/card-picture')).VideoPlayerCardPicture
  },
  async '/components/video-trimmer'() {
    return (await import('@/components/media/video-trimmer/card-picture')).VideoTrimmerCardPicture
  },
  async '/components/voice-note'() {
    return (await import('@/components/chat/voice-note/card-picture')).VoiceNoteCardPicture
  },
  async '/components/voice-orb'() {
    return (await import('@/components/ai/voice-orb/card-picture')).VoiceOrbCardPicture
  },
  async '/components/waiting-shutter'() {
    return (await import('@/components/play/waiting-shutter/card-picture')).WaitingShutterCardPicture
  },
  async '/components/waterfall-chart'() {
    return (await import('@/components/charts/waterfall-chart/card-picture')).WaterfallChartCardPicture
  },
  async '/components/wave-progress'() {
    return (await import('@/components/feedback/wave-progress/card-picture')).WaveProgressCardPicture
  },
  async '/components/week-strip'() {
    return (await import('@/components/dates-and-times/week-strip/card-picture')).WeekStripCardPicture
  },
  async '/components/weekly-hours'() {
    return (await import('@/components/dates-and-times/weekly-hours/card-picture')).WeeklyHoursCardPicture
  },
  async '/components/weighing-scale'() {
    return (await import('@/components/play/weighing-scale/card-picture')).WeighingScaleCardPicture
  },
  async '/components/welcome-screen'() {
    return (await import('@/components/screens/welcome-screen/card-picture')).WelcomeScreenCardPicture
  },
  async '/components/whats-new-screen'() {
    return (await import('@/components/screens/whats-new-screen/card-picture')).WhatsNewScreenCardPicture
  },
  async '/components/wheel-picker'() {
    return (await import('@/components/sliders/wheel-picker/card-picture')).WheelPickerCardPicture
  },
}
