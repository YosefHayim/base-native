// Written by built-site/catalogue-files.mjs, never by hand.
import type { Playground } from '@/docs/playground-section/playground'
import { accordionPlayground } from '@/docs/playgrounds/layout/accordion'
import { accountSwitcherPlayground } from '@/docs/playgrounds/people/account-switcher'
import { actionSheetPlayground } from '@/docs/playgrounds/overlays/action-sheet'
import { activityFeedPlayground } from '@/docs/playgrounds/lists-and-tables/activity-feed'
import { activityGaugePlayground } from '@/docs/playgrounds/charts/activity-gauge'
import { addToCalendarPlayground } from '@/docs/playgrounds/dates-and-times/add-to-calendar'
import { addressBookPlayground } from '@/docs/playgrounds/maps-and-places/address-book'
import { addressSearchPlayground } from '@/docs/playgrounds/maps-and-places/address-search'
import { alertPlayground } from '@/docs/playgrounds/feedback/alert'
import { alertDialogPlayground } from '@/docs/playgrounds/overlays/alert-dialog'
import { appBarPlayground } from '@/docs/playgrounds/navigation/app-bar'
import { approvalCardPlayground } from '@/docs/playgrounds/ai/approval-card'
import { articleScreenPlayground } from '@/docs/playgrounds/screens/article-screen'
import { askPermissionScreenPlayground } from '@/docs/playgrounds/screens/ask-permission-screen'
import { aspectRatioPlayground } from '@/docs/playgrounds/layout/aspect-ratio'
import { attachmentPlayground } from '@/docs/playgrounds/chat/attachment'
import { audioPlayerPlayground } from '@/docs/playgrounds/media/audio-player'
import { avatarPlayground } from '@/docs/playgrounds/people/avatar'
import { backgroundPatternPlayground } from '@/docs/playgrounds/layout/background-pattern'
import { badgePlayground } from '@/docs/playgrounds/words-and-labels/badge'
import { badgeLinkPlayground } from '@/docs/playgrounds/words-and-labels/badge-link'
import { barsWithLinePlayground } from '@/docs/playgrounds/charts/bars-with-line'
import { billSplitterPlayground } from '@/docs/playgrounds/shop/bill-splitter'
import { bodyMapPlayground } from '@/docs/playgrounds/choices/body-map'
import { brandIconPlayground } from '@/docs/playgrounds/icons/brand-icon'
import { breadcrumbPlayground } from '@/docs/playgrounds/navigation/breadcrumb'
import { breathPacerPlayground } from '@/docs/playgrounds/play/breath-pacer'
import { bubblePlayground } from '@/docs/playgrounds/chat/bubble'
import { bubbleChoicePlayground } from '@/docs/playgrounds/choices/bubble-choice'
import { buttonPlayground } from '@/docs/playgrounds/buttons/button'
import { buttonGroupPlayground } from '@/docs/playgrounds/buttons/button-group'
import { buyBarPlayground } from '@/docs/playgrounds/shop/buy-bar'
import { calendarPlayground } from '@/docs/playgrounds/dates-and-times/calendar'
import { callScreenPlayground } from '@/docs/playgrounds/screens/call-screen'
import { cameraCapturePlayground } from '@/docs/playgrounds/media/camera-capture'
import { candleTimerPlayground } from '@/docs/playgrounds/dates-and-times/candle-timer'
import { candlestickChartPlayground } from '@/docs/playgrounds/charts/candlestick-chart'
import { cardPlayground } from '@/docs/playgrounds/layout/card'
import { cardWalletPlayground } from '@/docs/playgrounds/play/card-wallet'
import { carouselPlayground } from '@/docs/playgrounds/layout/carousel'
import { cartScreenPlayground } from '@/docs/playgrounds/screens/cart-screen'
import { cascadePickerPlayground } from '@/docs/playgrounds/choices/cascade-picker'
import { categoryTreePlayground } from '@/docs/playgrounds/lists-and-tables/category-tree'
import { chartPlayground } from '@/docs/playgrounds/charts/chart'
import { chatInputPlayground } from '@/docs/playgrounds/chat/chat-input'
import { checkEmailScreenPlayground } from '@/docs/playgrounds/screens/check-email-screen'
import { checkboxPlayground } from '@/docs/playgrounds/choices/checkbox'
import { checkoutScreenPlayground } from '@/docs/playgrounds/screens/checkout-screen'
import { chipGroupPlayground } from '@/docs/playgrounds/choices/chip-group'
import { choiceCardPlayground } from '@/docs/playgrounds/choices/choice-card'
import { codeBlockPlayground } from '@/docs/playgrounds/words-and-labels/code-block'
import { codeScannerPlayground } from '@/docs/playgrounds/media/code-scanner'
import { collapsiblePlayground } from '@/docs/playgrounds/layout/collapsible'
import { colorPickerPlayground } from '@/docs/playgrounds/choices/color-picker'
import { comboboxPlayground } from '@/docs/playgrounds/choices/combobox'
import { commandPlayground } from '@/docs/playgrounds/overlays/command'
import { commentThreadPlayground } from '@/docs/playgrounds/chat/comment-thread'
import { compareChangesPlayground } from '@/docs/playgrounds/words-and-labels/compare-changes'
import { compassFieldPlayground } from '@/docs/playgrounds/ai/compass-field'
import { confidenceTextPlayground } from '@/docs/playgrounds/ai/confidence-text'
import { confirmSliderPlayground } from '@/docs/playgrounds/buttons/confirm-slider'
import { contextMenuPlayground } from '@/docs/playgrounds/overlays/context-menu'
import { conversationScreenPlayground } from '@/docs/playgrounds/screens/conversation-screen'
import { copyButtonPlayground } from '@/docs/playgrounds/buttons/copy-button'
import { countdownPlayground } from '@/docs/playgrounds/dates-and-times/countdown'
import { couponFieldPlayground } from '@/docs/playgrounds/shop/coupon-field'
import { couponWalletPlayground } from '@/docs/playgrounds/shop/coupon-wallet'
import { creditCardPlayground } from '@/docs/playgrounds/shop/credit-card'
import { dashboardScreenPlayground } from '@/docs/playgrounds/screens/dashboard-screen'
import { dataTablePlayground } from '@/docs/playgrounds/lists-and-tables/data-table'
import { datePickerPlayground } from '@/docs/playgrounds/dates-and-times/date-picker'
import { dayAgendaPlayground } from '@/docs/playgrounds/dates-and-times/day-agenda'
import { dayRingPlayground } from '@/docs/playgrounds/dates-and-times/day-ring'
import { deepCarouselPlayground } from '@/docs/playgrounds/layout/deep-carousel'
import { deleteAccountScreenPlayground } from '@/docs/playgrounds/screens/delete-account-screen'
import { departureBoardPlayground } from '@/docs/playgrounds/motion/departure-board'
import { detailListPlayground } from '@/docs/playgrounds/lists-and-tables/detail-list'
import { developingPhotoPlayground } from '@/docs/playgrounds/play/developing-photo'
import { dialPlayground } from '@/docs/playgrounds/sliders/dial'
import { dialogPlayground } from '@/docs/playgrounds/overlays/dialog'
import { dictationButtonPlayground } from '@/docs/playgrounds/chat/dictation-button'
import { directionPlayground } from '@/docs/playgrounds/design/direction'
import { documentViewerPlayground } from '@/docs/playgrounds/media/document-viewer'
import { dotPlayground } from '@/docs/playgrounds/words-and-labels/dot'
import { dotGlobePlayground } from '@/docs/playgrounds/maps-and-places/dot-globe'
import { doubleTapLikePlayground } from '@/docs/playgrounds/media/double-tap-like'
import { downloadListPlayground } from '@/docs/playgrounds/feedback/download-list'
import { dropToAddPlayground } from '@/docs/playgrounds/lists-and-tables/drop-to-add'
import { dropdownMenuPlayground } from '@/docs/playgrounds/overlays/dropdown-menu'
import { eclipsePlayground } from '@/docs/playgrounds/ai/eclipse'
import { editProfileScreenPlayground } from '@/docs/playgrounds/screens/edit-profile-screen'
import { editableTextPlayground } from '@/docs/playgrounds/fields/editable-text'
import { emailCodeScreenPlayground } from '@/docs/playgrounds/screens/email-code-screen'
import { emojiPickerPlayground } from '@/docs/playgrounds/choices/emoji-picker'
import { emptyPlayground } from '@/docs/playgrounds/feedback/empty'
import { entrancePlayground } from '@/docs/playgrounds/motion/entrance'
import { envelopePlayground } from '@/docs/playgrounds/play/envelope'
import { eventCalendarPlayground } from '@/docs/playgrounds/dates-and-times/event-calendar'
import { expandingCardPlayground } from '@/docs/playgrounds/overlays/expanding-card'
import { featureTourPlayground } from '@/docs/playgrounds/overlays/feature-tour'
import { featuredIconPlayground } from '@/docs/playgrounds/icons/featured-icon'
import { feedbackScreenPlayground } from '@/docs/playgrounds/screens/feedback-screen'
import { fieldPlayground } from '@/docs/playgrounds/fields/field'
import { fileBrowserPlayground } from '@/docs/playgrounds/lists-and-tables/file-browser'
import { fileIconPlayground } from '@/docs/playgrounds/icons/file-icon'
import { fileUploadPlayground } from '@/docs/playgrounds/media/file-upload'
import { filterBarPlayground } from '@/docs/playgrounds/choices/filter-bar'
import { flagPlayground } from '@/docs/playgrounds/icons/flag'
import { flashcardsPlayground } from '@/docs/playgrounds/play/flashcards'
import { flipCardPlayground } from '@/docs/playgrounds/motion/flip-card'
import { floatingBubblePlayground } from '@/docs/playgrounds/buttons/floating-bubble'
import { floatingButtonPlayground } from '@/docs/playgrounds/buttons/floating-button'
import { floatingToolbarPlayground } from '@/docs/playgrounds/buttons/floating-toolbar'
import { flockPlayground } from '@/docs/playgrounds/ai/flock'
import { floorPlanPlayground } from '@/docs/playgrounds/maps-and-places/floor-plan'
import { flyingCommentsPlayground } from '@/docs/playgrounds/chat/flying-comments'
import { flyingProgressPlayground } from '@/docs/playgrounds/feedback/flying-progress'
import { foldedPaperPlayground } from '@/docs/playgrounds/ai/folded-paper'
import { forgotPasswordScreenPlayground } from '@/docs/playgrounds/screens/forgot-password-screen'
import { formPlayground } from '@/docs/playgrounds/fields/form'
import { frozenCardPlayground } from '@/docs/playgrounds/play/frozen-card'
import { funnelChartPlayground } from '@/docs/playgrounds/charts/funnel-chart'
import { gaugePlayground } from '@/docs/playgrounds/charts/gauge'
import { giftCardPlayground } from '@/docs/playgrounds/shop/gift-card'
import { glassPlayground } from '@/docs/playgrounds/layout/glass'
import { glowBorderPlayground } from '@/docs/playgrounds/motion/glow-border'
import { goalBarPlayground } from '@/docs/playgrounds/charts/goal-bar'
import { gradientPickerPlayground } from '@/docs/playgrounds/choices/gradient-picker'
import { groupedBarsPlayground } from '@/docs/playgrounds/charts/grouped-bars'
import { guestPickerPlayground } from '@/docs/playgrounds/choices/guest-picker'
import { habitGardenPlayground } from '@/docs/playgrounds/play/habit-garden'
import { headerNavigationPlayground } from '@/docs/playgrounds/navigation/header-navigation'
import { heatMapPlayground } from '@/docs/playgrounds/charts/heat-map'
import { helpScreenPlayground } from '@/docs/playgrounds/screens/help-screen'
import { highlightTextPlayground } from '@/docs/playgrounds/words-and-labels/highlight-text'
import { hintPlayground } from '@/docs/playgrounds/overlays/hint'
import { hoverCardPlayground } from '@/docs/playgrounds/overlays/hover-card'
import { hundredSquaresPlayground } from '@/docs/playgrounds/charts/hundred-squares'
import { iconPlayground } from '@/docs/playgrounds/icons/icon'
import { identityCheckScreenPlayground } from '@/docs/playgrounds/screens/identity-check-screen'
import { illustrationsPlayground } from '@/docs/playgrounds/illustrations/illustrations'
import { imageComparisonPlayground } from '@/docs/playgrounds/media/image-comparison'
import { imageCropperPlayground } from '@/docs/playgrounds/media/image-cropper'
import { imagePickerPlayground } from '@/docs/playgrounds/media/image-picker'
import { imageViewerPlayground } from '@/docs/playgrounds/media/image-viewer'
import { inboxScreenPlayground } from '@/docs/playgrounds/screens/inbox-screen'
import { incomingCallScreenPlayground } from '@/docs/playgrounds/screens/incoming-call-screen'
import { indexBarPlayground } from '@/docs/playgrounds/navigation/index-bar'
import { inlineCtaPlayground } from '@/docs/playgrounds/layout/inline-cta'
import { inputGroupPlayground } from '@/docs/playgrounds/fields/input-group'
import { inputOtpPlayground } from '@/docs/playgrounds/fields/input-otp'
import { intervalTimerPlayground } from '@/docs/playgrounds/dates-and-times/interval-timer'
import { inviteScreenPlayground } from '@/docs/playgrounds/screens/invite-screen'
import { itemPlayground } from '@/docs/playgrounds/lists-and-tables/item'
import { journeyLinePlayground } from '@/docs/playgrounds/maps-and-places/journey-line'
import { kanbanBoardPlayground } from '@/docs/playgrounds/lists-and-tables/kanban-board'
import { kbdPlayground } from '@/docs/playgrounds/words-and-labels/kbd'
import { keyboardFormPlayground } from '@/docs/playgrounds/fields/keyboard-form'
import { labelPlayground } from '@/docs/playgrounds/fields/label'
import { languagePickerPlayground } from '@/docs/playgrounds/choices/language-picker'
import { leaderboardPlayground } from '@/docs/playgrounds/play/leaderboard'
import { legalScreenPlayground } from '@/docs/playgrounds/screens/legal-screen'
import { lessonPathPlayground } from '@/docs/playgrounds/play/lesson-path'
import { linkPreviewPlayground } from '@/docs/playgrounds/chat/link-preview'
import { listFooterPlayground } from '@/docs/playgrounds/lists-and-tables/list-footer'
import { listenerPlayground } from '@/docs/playgrounds/ai/listener'
import { liveChartPlayground } from '@/docs/playgrounds/charts/live-chart'
import { livePillPlayground } from '@/docs/playgrounds/feedback/live-pill'
import { loadingCoverPlayground } from '@/docs/playgrounds/feedback/loading-cover'
import { locationPickerPlayground } from '@/docs/playgrounds/maps-and-places/location-picker'
import { lyricsPlayground } from '@/docs/playgrounds/media/lyrics'
import { mapStopsPlayground } from '@/docs/playgrounds/maps-and-places/map-stops'
import { markdownPlayground } from '@/docs/playgrounds/words-and-labels/markdown'
import { markerPlayground } from '@/docs/playgrounds/words-and-labels/marker'
import { marqueePlayground } from '@/docs/playgrounds/motion/marquee'
import { maskedFieldPlayground } from '@/docs/playgrounds/fields/masked-field'
import { masonryPlayground } from '@/docs/playgrounds/layout/masonry'
import { matchScorePlayground } from '@/docs/playgrounds/play/match-score'
import { memoryShelfPlayground } from '@/docs/playgrounds/ai/memory-shelf'
import { mentionInputPlayground } from '@/docs/playgrounds/chat/mention-input'
import { menuButtonPlayground } from '@/docs/playgrounds/navigation/menu-button'
import { menubarPlayground } from '@/docs/playgrounds/navigation/menubar'
import { mercuryPlayground } from '@/docs/playgrounds/ai/mercury'
import { messagePlayground } from '@/docs/playgrounds/chat/message'
import { messageScrollerPlayground } from '@/docs/playgrounds/chat/message-scroller'
import { metricPlayground } from '@/docs/playgrounds/charts/metric'
import { miniPlayerPlayground } from '@/docs/playgrounds/media/mini-player'
import { mobileAppStoreButtonsPlayground } from '@/docs/playgrounds/buttons/mobile-app-store-buttons'
import { modelSelectorPlayground } from '@/docs/playgrounds/ai/model-selector'
import { moneyFieldPlayground } from '@/docs/playgrounds/fields/money-field'
import { moneyFlowPlayground } from '@/docs/playgrounds/charts/money-flow'
import { monthPickerPlayground } from '@/docs/playgrounds/dates-and-times/month-picker'
import { moodSliderPlayground } from '@/docs/playgrounds/sliders/mood-slider'
import { moonDialPlayground } from '@/docs/playgrounds/dates-and-times/moon-dial'
import { morphButtonPlayground } from '@/docs/playgrounds/buttons/morph-button'
import { movingBackgroundPlayground } from '@/docs/playgrounds/motion/moving-background'
import { multiSelectPlayground } from '@/docs/playgrounds/choices/multi-select'
import { nativeSelectPlayground } from '@/docs/playgrounds/choices/native-select'
import { navBarPlayground } from '@/docs/playgrounds/navigation/nav-bar'
import { navigationMenuPlayground } from '@/docs/playgrounds/navigation/navigation-menu'
import { newPasswordScreenPlayground } from '@/docs/playgrounds/screens/new-password-screen'
import { noticeBarPlayground } from '@/docs/playgrounds/feedback/notice-bar'
import { notificationStackPlayground } from '@/docs/playgrounds/feedback/notification-stack'
import { notificationsScreenPlayground } from '@/docs/playgrounds/screens/notifications-screen'
import { numberFieldPlayground } from '@/docs/playgrounds/fields/number-field'
import { numberKeypadPlayground } from '@/docs/playgrounds/fields/number-keypad'
import { numberTickerPlayground } from '@/docs/playgrounds/motion/number-ticker'
import { offlineOutboxPlayground } from '@/docs/playgrounds/feedback/offline-outbox'
import { oneLinePlayground } from '@/docs/playgrounds/ai/one-line'
import { orderSummaryPlayground } from '@/docs/playgrounds/shop/order-summary'
import { orderTrackingScreenPlayground } from '@/docs/playgrounds/screens/order-tracking-screen'
import { pageHeaderPlayground } from '@/docs/playgrounds/navigation/page-header'
import { paginationPlayground } from '@/docs/playgrounds/navigation/pagination'
import { parallaxHeaderPlayground } from '@/docs/playgrounds/motion/parallax-header'
import { passportStampsPlayground } from '@/docs/playgrounds/play/passport-stamps'
import { passwordFieldPlayground } from '@/docs/playgrounds/fields/password-field'
import { payInPartsPlayground } from '@/docs/playgrounds/shop/pay-in-parts'
import { paywallScreenPlayground } from '@/docs/playgrounds/screens/paywall-screen'
import { peekPlayground } from '@/docs/playgrounds/overlays/peek'
import { permissionPreviewPlayground } from '@/docs/playgrounds/feedback/permission-preview'
import { phoneFieldPlayground } from '@/docs/playgrounds/fields/phone-field'
import { photoGridPlayground } from '@/docs/playgrounds/media/photo-grid'
import { photoPilePlayground } from '@/docs/playgrounds/play/photo-pile'
import { picturePlayground } from '@/docs/playgrounds/media/picture'
import { pieChartPlayground } from '@/docs/playgrounds/charts/pie-chart'
import { pillPackPlayground } from '@/docs/playgrounds/play/pill-pack'
import { placesMapPlayground } from '@/docs/playgrounds/maps-and-places/places-map'
import { planComparisonPlayground } from '@/docs/playgrounds/shop/plan-comparison'
import { playButtonPlayground } from '@/docs/playgrounds/media/play-button'
import { pollPlayground } from '@/docs/playgrounds/choices/poll'
import { popoverPlayground } from '@/docs/playgrounds/overlays/popover'
import { priceRangePlayground } from '@/docs/playgrounds/sliders/price-range'
import { priceTugPlayground } from '@/docs/playgrounds/sliders/price-tug'
import { privacyChoicesScreenPlayground } from '@/docs/playgrounds/screens/privacy-choices-screen'
import { problemScreenPlayground } from '@/docs/playgrounds/screens/problem-screen'
import { productOptionsPlayground } from '@/docs/playgrounds/shop/product-options'
import { profileHeaderPlayground } from '@/docs/playgrounds/layout/profile-header'
import { profileScreenPlayground } from '@/docs/playgrounds/screens/profile-screen'
import { progressPlayground } from '@/docs/playgrounds/feedback/progress'
import { progressStepsPlayground } from '@/docs/playgrounds/navigation/progress-steps'
import { projectTimelinePlayground } from '@/docs/playgrounds/dates-and-times/project-timeline'
import { promptSuggestionsPlayground } from '@/docs/playgrounds/ai/prompt-suggestions'
import { pullToRefreshPlayground } from '@/docs/playgrounds/feedback/pull-to-refresh'
import { punchCardPlayground } from '@/docs/playgrounds/play/punch-card'
import { qrCodePlayground } from '@/docs/playgrounds/media/qr-code'
import { questionnairePlayground } from '@/docs/playgrounds/choices/questionnaire'
import { questionsScreenPlayground } from '@/docs/playgrounds/screens/questions-screen'
import { radarChartPlayground } from '@/docs/playgrounds/charts/radar-chart'
import { radioGroupPlayground } from '@/docs/playgrounds/choices/radio-group'
import { radioTunerPlayground } from '@/docs/playgrounds/sliders/radio-tuner'
import { rankedListPlayground } from '@/docs/playgrounds/charts/ranked-list'
import { rateAppPlayground } from '@/docs/playgrounds/feedback/rate-app'
import { ratingPlayground } from '@/docs/playgrounds/choices/rating'
import { reactionPickerPlayground } from '@/docs/playgrounds/chat/reaction-picker'
import { receiptPrinterPlayground } from '@/docs/playgrounds/play/receipt-printer'
import { reorderListPlayground } from '@/docs/playgrounds/lists-and-tables/reorder-list'
import { repeatPickerPlayground } from '@/docs/playgrounds/dates-and-times/repeat-picker'
import { replyActionsPlayground } from '@/docs/playgrounds/ai/reply-actions'
import { resizablePlayground } from '@/docs/playgrounds/layout/resizable'
import { returnItemsPlayground } from '@/docs/playgrounds/shop/return-items'
import { reviewSummaryPlayground } from '@/docs/playgrounds/shop/review-summary'
import { rippleCodePlayground } from '@/docs/playgrounds/words-and-labels/ripple-code'
import { rotatingWordsPlayground } from '@/docs/playgrounds/motion/rotating-words'
import { runSplitsPlayground } from '@/docs/playgrounds/maps-and-places/run-splits'
import { sandPlatePlayground } from '@/docs/playgrounds/ai/sand-plate'
import { savedCardsPlayground } from '@/docs/playgrounds/shop/saved-cards'
import { savingsJarPlayground } from '@/docs/playgrounds/play/savings-jar'
import { scatterChartPlayground } from '@/docs/playgrounds/charts/scatter-chart'
import { scratchCardPlayground } from '@/docs/playgrounds/play/scratch-card'
import { scrollAreaPlayground } from '@/docs/playgrounds/layout/scroll-area'
import { scrollFadePlayground } from '@/docs/playgrounds/layout/scroll-fade'
import { scrollProgressPlayground } from '@/docs/playgrounds/navigation/scroll-progress'
import { searchBarPlayground } from '@/docs/playgrounds/fields/search-bar'
import { searchScreenPlayground } from '@/docs/playgrounds/screens/search-screen'
import { seatMapPlayground } from '@/docs/playgrounds/maps-and-places/seat-map'
import { sectionFooterPlayground } from '@/docs/playgrounds/layout/section-footer'
import { sectionHeaderPlayground } from '@/docs/playgrounds/layout/section-header'
import { sectionListPlayground } from '@/docs/playgrounds/lists-and-tables/section-list'
import { selectPlayground } from '@/docs/playgrounds/choices/select'
import { selectionBarPlayground } from '@/docs/playgrounds/buttons/selection-bar'
import { separatorPlayground } from '@/docs/playgrounds/layout/separator'
import { settingsScreenPlayground } from '@/docs/playgrounds/screens/settings-screen'
import { shapeLoaderPlayground } from '@/docs/playgrounds/feedback/shape-loader'
import { shareSheetPlayground } from '@/docs/playgrounds/overlays/share-sheet'
import { sheetPlayground } from '@/docs/playgrounds/overlays/sheet'
import { shimmerTextPlayground } from '@/docs/playgrounds/motion/shimmer-text'
import { showMorePlayground } from '@/docs/playgrounds/words-and-labels/show-more'
import { shredderPlayground } from '@/docs/playgrounds/play/shredder'
import { shutterWheelPlayground } from '@/docs/playgrounds/dates-and-times/shutter-wheel'
import { sidebarPlayground } from '@/docs/playgrounds/navigation/sidebar'
import { signInScreenPlayground } from '@/docs/playgrounds/screens/sign-in-screen'
import { signUpScreenPlayground } from '@/docs/playgrounds/screens/sign-up-screen'
import { signaturePadPlayground } from '@/docs/playgrounds/fields/signature-pad'
import { signedInDevicesPlayground } from '@/docs/playgrounds/lists-and-tables/signed-in-devices'
import { sizeGuidePlayground } from '@/docs/playgrounds/shop/size-guide'
import { skeletonPlayground } from '@/docs/playgrounds/feedback/skeleton'
import { sliderPlayground } from '@/docs/playgrounds/sliders/slider'
import { socialButtonPlayground } from '@/docs/playgrounds/buttons/social-button'
import { sortDeckPlayground } from '@/docs/playgrounds/play/sort-deck'
import { sortableGridPlayground } from '@/docs/playgrounds/layout/sortable-grid'
import { sourcePeekPlayground } from '@/docs/playgrounds/ai/source-peek'
import { speedDialPlayground } from '@/docs/playgrounds/buttons/speed-dial'
import { spinnerPlayground } from '@/docs/playgrounds/feedback/spinner'
import { splitButtonPlayground } from '@/docs/playgrounds/buttons/split-button'
import { splitViewPlayground } from '@/docs/playgrounds/layout/split-view'
import { stackedMeterPlayground } from '@/docs/playgrounds/charts/stacked-meter'
import { stepTrayPlayground } from '@/docs/playgrounds/overlays/step-tray'
import { stepperPlayground } from '@/docs/playgrounds/navigation/stepper'
import { stickerPeelPlayground } from '@/docs/playgrounds/play/sticker-peel'
import { storyViewerPlayground } from '@/docs/playgrounds/media/story-viewer'
import { streakMapPlayground } from '@/docs/playgrounds/charts/streak-map'
import { streamingTextPlayground } from '@/docs/playgrounds/ai/streaming-text'
import { successScreenPlayground } from '@/docs/playgrounds/screens/success-screen'
import { sunPathPlayground } from '@/docs/playgrounds/maps-and-places/sun-path'
import { swipeActionPlayground } from '@/docs/playgrounds/lists-and-tables/swipe-action'
import { swipeReplyPlayground } from '@/docs/playgrounds/chat/swipe-reply'
import { switchPlayground } from '@/docs/playgrounds/choices/switch'
import { tabBarPlayground } from '@/docs/playgrounds/navigation/tab-bar'
import { tablePlayground } from '@/docs/playgrounds/lists-and-tables/table'
import { tabsPlayground } from '@/docs/playgrounds/navigation/tabs'
import { tagPlayground } from '@/docs/playgrounds/words-and-labels/tag'
import { tagsInputPlayground } from '@/docs/playgrounds/fields/tags-input'
import { tapeMeasurePlayground } from '@/docs/playgrounds/sliders/tape-measure'
import { taskToHourPlayground } from '@/docs/playgrounds/dates-and-times/task-to-hour'
import { tearTicketPlayground } from '@/docs/playgrounds/play/tear-ticket'
import { teleprompterPlayground } from '@/docs/playgrounds/media/teleprompter'
import { textEditorsPlayground } from '@/docs/playgrounds/fields/text-editors'
import { textFieldPlayground } from '@/docs/playgrounds/fields/text-field'
import { textLinkPlayground } from '@/docs/playgrounds/words-and-labels/text-link'
import { textareaPlayground } from '@/docs/playgrounds/fields/textarea'
import { themeTogglePlayground } from '@/docs/playgrounds/theme/theme-toggle'
import { thinkingTrailPlayground } from '@/docs/playgrounds/ai/thinking-trail'
import { thumbMenuPlayground } from '@/docs/playgrounds/buttons/thumb-menu'
import { tideChartPlayground } from '@/docs/playgrounds/charts/tide-chart'
import { tiltCardPlayground } from '@/docs/playgrounds/motion/tilt-card'
import { timePickerPlayground } from '@/docs/playgrounds/dates-and-times/time-picker'
import { timeSlotsPlayground } from '@/docs/playgrounds/dates-and-times/time-slots'
import { timeZoneRibbonPlayground } from '@/docs/playgrounds/dates-and-times/time-zone-ribbon'
import { timelinePlayground } from '@/docs/playgrounds/lists-and-tables/timeline'
import { toastPlayground } from '@/docs/playgrounds/feedback/toast'
import { togglePlayground } from '@/docs/playgrounds/choices/toggle'
import { toggleGroupPlayground } from '@/docs/playgrounds/choices/toggle-group'
import { tooltipPlayground } from '@/docs/playgrounds/overlays/tooltip'
import { tossBinPlayground } from '@/docs/playgrounds/play/toss-bin'
import { tournamentBracketPlayground } from '@/docs/playgrounds/play/tournament-bracket'
import { tracePlayground } from '@/docs/playgrounds/ai/trace'
import { treeViewPlayground } from '@/docs/playgrounds/lists-and-tables/tree-view'
import { treemapPlayground } from '@/docs/playgrounds/charts/treemap'
import { trendLinePlayground } from '@/docs/playgrounds/charts/trend-line'
import { turningMedalPlayground } from '@/docs/playgrounds/play/turning-medal'
import { twoFactorScreenPlayground } from '@/docs/playgrounds/screens/two-factor-screen'
import { typewriterPlayground } from '@/docs/playgrounds/motion/typewriter'
import { typingDotsPlayground } from '@/docs/playgrounds/chat/typing-dots'
import { undoButtonPlayground } from '@/docs/playgrounds/buttons/undo-button'
import { unlockScreenPlayground } from '@/docs/playgrounds/screens/unlock-screen'
import { utilityButtonsPlayground } from '@/docs/playgrounds/buttons/utility-buttons'
import { videoFeedPlayground } from '@/docs/playgrounds/media/video-feed'
import { videoPlayerPlayground } from '@/docs/playgrounds/media/video-player'
import { videoTrimmerPlayground } from '@/docs/playgrounds/media/video-trimmer'
import { voiceNotePlayground } from '@/docs/playgrounds/chat/voice-note'
import { voiceOrbPlayground } from '@/docs/playgrounds/ai/voice-orb'
import { waitingShutterPlayground } from '@/docs/playgrounds/play/waiting-shutter'
import { waterfallChartPlayground } from '@/docs/playgrounds/charts/waterfall-chart'
import { waveProgressPlayground } from '@/docs/playgrounds/feedback/wave-progress'
import { weekStripPlayground } from '@/docs/playgrounds/dates-and-times/week-strip'
import { weeklyHoursPlayground } from '@/docs/playgrounds/dates-and-times/weekly-hours'
import { weighingScalePlayground } from '@/docs/playgrounds/play/weighing-scale'
import { welcomeScreenPlayground } from '@/docs/playgrounds/screens/welcome-screen'
import { whatsNewScreenPlayground } from '@/docs/playgrounds/screens/whats-new-screen'
import { wheelPickerPlayground } from '@/docs/playgrounds/sliders/wheel-picker'
import type { CatalogueHref } from './component-groups'

// A component without settings to try has none.
type CataloguePlaygrounds = Readonly<Record<CatalogueHref, Playground | null>>

// For the tests, which go through all of them. A page imports only its own.
export const cataloguePlaygrounds: CataloguePlaygrounds = {
  '/components/accordion': accordionPlayground,
  '/components/account-switcher': accountSwitcherPlayground,
  '/components/action-sheet': actionSheetPlayground,
  '/components/activity-feed': activityFeedPlayground,
  '/components/activity-gauge': activityGaugePlayground,
  '/components/add-to-calendar': addToCalendarPlayground,
  '/components/address-book': addressBookPlayground,
  '/components/address-search': addressSearchPlayground,
  '/components/alert': alertPlayground,
  '/components/alert-dialog': alertDialogPlayground,
  '/components/app-bar': appBarPlayground,
  '/components/approval-card': approvalCardPlayground,
  '/components/article-screen': articleScreenPlayground,
  '/components/ask-permission-screen': askPermissionScreenPlayground,
  '/components/aspect-ratio': aspectRatioPlayground,
  '/components/attachment': attachmentPlayground,
  '/components/audio-player': audioPlayerPlayground,
  '/components/avatar': avatarPlayground,
  '/components/background-pattern': backgroundPatternPlayground,
  '/components/badge': badgePlayground,
  '/components/badge-link': badgeLinkPlayground,
  '/components/bars-with-line': barsWithLinePlayground,
  '/components/bill-splitter': billSplitterPlayground,
  '/components/body-map': bodyMapPlayground,
  '/components/brand-icon': brandIconPlayground,
  '/components/breadcrumb': breadcrumbPlayground,
  '/components/breath-pacer': breathPacerPlayground,
  '/components/bubble': bubblePlayground,
  '/components/bubble-choice': bubbleChoicePlayground,
  '/components/button': buttonPlayground,
  '/components/button-group': buttonGroupPlayground,
  '/components/buy-bar': buyBarPlayground,
  '/components/calendar': calendarPlayground,
  '/components/call-screen': callScreenPlayground,
  '/components/camera-capture': cameraCapturePlayground,
  '/components/candle-timer': candleTimerPlayground,
  '/components/candlestick-chart': candlestickChartPlayground,
  '/components/card': cardPlayground,
  '/components/card-wallet': cardWalletPlayground,
  '/components/carousel': carouselPlayground,
  '/components/cart-screen': cartScreenPlayground,
  '/components/cascade-picker': cascadePickerPlayground,
  '/components/category-tree': categoryTreePlayground,
  '/components/chart': chartPlayground,
  '/components/chat-input': chatInputPlayground,
  '/components/check-email-screen': checkEmailScreenPlayground,
  '/components/checkbox': checkboxPlayground,
  '/components/checkout-screen': checkoutScreenPlayground,
  '/components/chip-group': chipGroupPlayground,
  '/components/choice-card': choiceCardPlayground,
  '/components/code-block': codeBlockPlayground,
  '/components/code-scanner': codeScannerPlayground,
  '/components/collapsible': collapsiblePlayground,
  '/components/color-picker': colorPickerPlayground,
  '/components/combobox': comboboxPlayground,
  '/components/command': commandPlayground,
  '/components/comment-thread': commentThreadPlayground,
  '/components/compare-changes': compareChangesPlayground,
  '/components/compass-field': compassFieldPlayground,
  '/components/confetti': null,
  '/components/confidence-text': confidenceTextPlayground,
  '/components/confirm-slider': confirmSliderPlayground,
  '/components/context-menu': contextMenuPlayground,
  '/components/conversation-screen': conversationScreenPlayground,
  '/components/copy-button': copyButtonPlayground,
  '/components/countdown': countdownPlayground,
  '/components/coupon-field': couponFieldPlayground,
  '/components/coupon-wallet': couponWalletPlayground,
  '/components/credit-card': creditCardPlayground,
  '/components/dashboard-screen': dashboardScreenPlayground,
  '/components/data-table': dataTablePlayground,
  '/components/date-picker': datePickerPlayground,
  '/components/day-agenda': dayAgendaPlayground,
  '/components/day-ring': dayRingPlayground,
  '/components/deep-carousel': deepCarouselPlayground,
  '/components/delete-account-screen': deleteAccountScreenPlayground,
  '/components/departure-board': departureBoardPlayground,
  '/components/detail-list': detailListPlayground,
  '/components/developing-photo': developingPhotoPlayground,
  '/components/dial': dialPlayground,
  '/components/dialog': dialogPlayground,
  '/components/dictation-button': dictationButtonPlayground,
  '/components/direction': directionPlayground,
  '/components/document-viewer': documentViewerPlayground,
  '/components/dot': dotPlayground,
  '/components/dot-globe': dotGlobePlayground,
  '/components/double-tap-like': doubleTapLikePlayground,
  '/components/download-list': downloadListPlayground,
  '/components/drop-to-add': dropToAddPlayground,
  '/components/dropdown-menu': dropdownMenuPlayground,
  '/components/eclipse': eclipsePlayground,
  '/components/edit-profile-screen': editProfileScreenPlayground,
  '/components/editable-text': editableTextPlayground,
  '/components/email-code-screen': emailCodeScreenPlayground,
  '/components/emoji-picker': emojiPickerPlayground,
  '/components/empty': emptyPlayground,
  '/components/entrance': entrancePlayground,
  '/components/envelope': envelopePlayground,
  '/components/event-calendar': eventCalendarPlayground,
  '/components/expanding-card': expandingCardPlayground,
  '/components/feature-tour': featureTourPlayground,
  '/components/featured-icon': featuredIconPlayground,
  '/components/feedback-screen': feedbackScreenPlayground,
  '/components/field': fieldPlayground,
  '/components/file-browser': fileBrowserPlayground,
  '/components/file-icon': fileIconPlayground,
  '/components/file-upload': fileUploadPlayground,
  '/components/filter-bar': filterBarPlayground,
  '/components/flag': flagPlayground,
  '/components/flashcards': flashcardsPlayground,
  '/components/flip-card': flipCardPlayground,
  '/components/floating-bubble': floatingBubblePlayground,
  '/components/floating-button': floatingButtonPlayground,
  '/components/floating-toolbar': floatingToolbarPlayground,
  '/components/flock': flockPlayground,
  '/components/floor-plan': floorPlanPlayground,
  '/components/flying-comments': flyingCommentsPlayground,
  '/components/flying-progress': flyingProgressPlayground,
  '/components/folded-paper': foldedPaperPlayground,
  '/components/forgot-password-screen': forgotPasswordScreenPlayground,
  '/components/form': formPlayground,
  '/components/frozen-card': frozenCardPlayground,
  '/components/funnel-chart': funnelChartPlayground,
  '/components/gauge': gaugePlayground,
  '/components/gift-card': giftCardPlayground,
  '/components/glass': glassPlayground,
  '/components/glow-border': glowBorderPlayground,
  '/components/goal-bar': goalBarPlayground,
  '/components/gradient-picker': gradientPickerPlayground,
  '/components/grouped-bars': groupedBarsPlayground,
  '/components/guest-picker': guestPickerPlayground,
  '/components/habit-garden': habitGardenPlayground,
  '/components/header-navigation': headerNavigationPlayground,
  '/components/heat-map': heatMapPlayground,
  '/components/help-screen': helpScreenPlayground,
  '/components/highlight-text': highlightTextPlayground,
  '/components/hint': hintPlayground,
  '/components/hover-card': hoverCardPlayground,
  '/components/hundred-squares': hundredSquaresPlayground,
  '/components/icon': iconPlayground,
  '/components/identity-check-screen': identityCheckScreenPlayground,
  '/components/illustrations': illustrationsPlayground,
  '/components/image-comparison': imageComparisonPlayground,
  '/components/image-cropper': imageCropperPlayground,
  '/components/image-picker': imagePickerPlayground,
  '/components/image-viewer': imageViewerPlayground,
  '/components/inbox-screen': inboxScreenPlayground,
  '/components/incoming-call-screen': incomingCallScreenPlayground,
  '/components/index-bar': indexBarPlayground,
  '/components/inline-cta': inlineCtaPlayground,
  '/components/input-group': inputGroupPlayground,
  '/components/input-otp': inputOtpPlayground,
  '/components/interval-timer': intervalTimerPlayground,
  '/components/invite-screen': inviteScreenPlayground,
  '/components/item': itemPlayground,
  '/components/journey-line': journeyLinePlayground,
  '/components/kanban-board': kanbanBoardPlayground,
  '/components/kbd': kbdPlayground,
  '/components/keyboard-form': keyboardFormPlayground,
  '/components/label': labelPlayground,
  '/components/language-picker': languagePickerPlayground,
  '/components/leaderboard': leaderboardPlayground,
  '/components/legal-screen': legalScreenPlayground,
  '/components/lesson-path': lessonPathPlayground,
  '/components/link-preview': linkPreviewPlayground,
  '/components/list-footer': listFooterPlayground,
  '/components/listener': listenerPlayground,
  '/components/live-chart': liveChartPlayground,
  '/components/live-pill': livePillPlayground,
  '/components/loading-cover': loadingCoverPlayground,
  '/components/location-picker': locationPickerPlayground,
  '/components/lyrics': lyricsPlayground,
  '/components/map-stops': mapStopsPlayground,
  '/components/markdown': markdownPlayground,
  '/components/marker': markerPlayground,
  '/components/marquee': marqueePlayground,
  '/components/masked-field': maskedFieldPlayground,
  '/components/masonry': masonryPlayground,
  '/components/match-score': matchScorePlayground,
  '/components/memory-shelf': memoryShelfPlayground,
  '/components/mention-input': mentionInputPlayground,
  '/components/menu-button': menuButtonPlayground,
  '/components/menubar': menubarPlayground,
  '/components/mercury': mercuryPlayground,
  '/components/message': messagePlayground,
  '/components/message-scroller': messageScrollerPlayground,
  '/components/metric': metricPlayground,
  '/components/mini-player': miniPlayerPlayground,
  '/components/mobile-app-store-buttons': mobileAppStoreButtonsPlayground,
  '/components/model-selector': modelSelectorPlayground,
  '/components/money-field': moneyFieldPlayground,
  '/components/money-flow': moneyFlowPlayground,
  '/components/month-picker': monthPickerPlayground,
  '/components/mood-slider': moodSliderPlayground,
  '/components/moon-dial': moonDialPlayground,
  '/components/morph-button': morphButtonPlayground,
  '/components/moving-background': movingBackgroundPlayground,
  '/components/multi-select': multiSelectPlayground,
  '/components/native-select': nativeSelectPlayground,
  '/components/nav-bar': navBarPlayground,
  '/components/navigation-menu': navigationMenuPlayground,
  '/components/new-password-screen': newPasswordScreenPlayground,
  '/components/notice-bar': noticeBarPlayground,
  '/components/notification-stack': notificationStackPlayground,
  '/components/notifications-screen': notificationsScreenPlayground,
  '/components/number-field': numberFieldPlayground,
  '/components/number-keypad': numberKeypadPlayground,
  '/components/number-ticker': numberTickerPlayground,
  '/components/offline-outbox': offlineOutboxPlayground,
  '/components/one-line': oneLinePlayground,
  '/components/order-summary': orderSummaryPlayground,
  '/components/order-tracking-screen': orderTrackingScreenPlayground,
  '/components/page-header': pageHeaderPlayground,
  '/components/pagination': paginationPlayground,
  '/components/parallax-header': parallaxHeaderPlayground,
  '/components/passport-stamps': passportStampsPlayground,
  '/components/password-field': passwordFieldPlayground,
  '/components/pay-in-parts': payInPartsPlayground,
  '/components/paywall-screen': paywallScreenPlayground,
  '/components/peek': peekPlayground,
  '/components/permission-preview': permissionPreviewPlayground,
  '/components/phone-field': phoneFieldPlayground,
  '/components/photo-grid': photoGridPlayground,
  '/components/photo-pile': photoPilePlayground,
  '/components/picture': picturePlayground,
  '/components/pie-chart': pieChartPlayground,
  '/components/pill-pack': pillPackPlayground,
  '/components/places-map': placesMapPlayground,
  '/components/plan-comparison': planComparisonPlayground,
  '/components/play-button': playButtonPlayground,
  '/components/poll': pollPlayground,
  '/components/popover': popoverPlayground,
  '/components/price-range': priceRangePlayground,
  '/components/price-tug': priceTugPlayground,
  '/components/privacy-choices-screen': privacyChoicesScreenPlayground,
  '/components/problem-screen': problemScreenPlayground,
  '/components/product-options': productOptionsPlayground,
  '/components/profile-header': profileHeaderPlayground,
  '/components/profile-screen': profileScreenPlayground,
  '/components/progress': progressPlayground,
  '/components/progress-steps': progressStepsPlayground,
  '/components/project-timeline': projectTimelinePlayground,
  '/components/prompt-suggestions': promptSuggestionsPlayground,
  '/components/pull-to-refresh': pullToRefreshPlayground,
  '/components/punch-card': punchCardPlayground,
  '/components/qr-code': qrCodePlayground,
  '/components/questionnaire': questionnairePlayground,
  '/components/questions-screen': questionsScreenPlayground,
  '/components/radar-chart': radarChartPlayground,
  '/components/radio-group': radioGroupPlayground,
  '/components/radio-tuner': radioTunerPlayground,
  '/components/ranked-list': rankedListPlayground,
  '/components/rate-app': rateAppPlayground,
  '/components/rating': ratingPlayground,
  '/components/reaction-picker': reactionPickerPlayground,
  '/components/receipt-printer': receiptPrinterPlayground,
  '/components/reorder-list': reorderListPlayground,
  '/components/repeat-picker': repeatPickerPlayground,
  '/components/reply-actions': replyActionsPlayground,
  '/components/resizable': resizablePlayground,
  '/components/return-items': returnItemsPlayground,
  '/components/review-summary': reviewSummaryPlayground,
  '/components/ripple-code': rippleCodePlayground,
  '/components/rotating-words': rotatingWordsPlayground,
  '/components/run-splits': runSplitsPlayground,
  '/components/sand-plate': sandPlatePlayground,
  '/components/saved-cards': savedCardsPlayground,
  '/components/savings-jar': savingsJarPlayground,
  '/components/scatter-chart': scatterChartPlayground,
  '/components/scratch-card': scratchCardPlayground,
  '/components/scroll-area': scrollAreaPlayground,
  '/components/scroll-fade': scrollFadePlayground,
  '/components/scroll-progress': scrollProgressPlayground,
  '/components/search-bar': searchBarPlayground,
  '/components/search-screen': searchScreenPlayground,
  '/components/seat-map': seatMapPlayground,
  '/components/section-footer': sectionFooterPlayground,
  '/components/section-header': sectionHeaderPlayground,
  '/components/section-list': sectionListPlayground,
  '/components/select': selectPlayground,
  '/components/selection-bar': selectionBarPlayground,
  '/components/separator': separatorPlayground,
  '/components/settings-screen': settingsScreenPlayground,
  '/components/shape-loader': shapeLoaderPlayground,
  '/components/share-sheet': shareSheetPlayground,
  '/components/sheet': sheetPlayground,
  '/components/shimmer-text': shimmerTextPlayground,
  '/components/show-more': showMorePlayground,
  '/components/shredder': shredderPlayground,
  '/components/shutter-wheel': shutterWheelPlayground,
  '/components/sidebar': sidebarPlayground,
  '/components/sign-in-screen': signInScreenPlayground,
  '/components/sign-up-screen': signUpScreenPlayground,
  '/components/signature-pad': signaturePadPlayground,
  '/components/signed-in-devices': signedInDevicesPlayground,
  '/components/size-guide': sizeGuidePlayground,
  '/components/skeleton': skeletonPlayground,
  '/components/slider': sliderPlayground,
  '/components/social-button': socialButtonPlayground,
  '/components/sort-deck': sortDeckPlayground,
  '/components/sortable-grid': sortableGridPlayground,
  '/components/source-peek': sourcePeekPlayground,
  '/components/speed-dial': speedDialPlayground,
  '/components/spinner': spinnerPlayground,
  '/components/split-button': splitButtonPlayground,
  '/components/split-view': splitViewPlayground,
  '/components/stacked-meter': stackedMeterPlayground,
  '/components/step-tray': stepTrayPlayground,
  '/components/stepper': stepperPlayground,
  '/components/sticker-peel': stickerPeelPlayground,
  '/components/story-viewer': storyViewerPlayground,
  '/components/streak-map': streakMapPlayground,
  '/components/streaming-text': streamingTextPlayground,
  '/components/success-screen': successScreenPlayground,
  '/components/sun-path': sunPathPlayground,
  '/components/swipe-action': swipeActionPlayground,
  '/components/swipe-reply': swipeReplyPlayground,
  '/components/switch': switchPlayground,
  '/components/tab-bar': tabBarPlayground,
  '/components/table': tablePlayground,
  '/components/tabs': tabsPlayground,
  '/components/tag': tagPlayground,
  '/components/tags-input': tagsInputPlayground,
  '/components/tape-measure': tapeMeasurePlayground,
  '/components/task-to-hour': taskToHourPlayground,
  '/components/tear-ticket': tearTicketPlayground,
  '/components/teleprompter': teleprompterPlayground,
  '/components/text-editors': textEditorsPlayground,
  '/components/text-field': textFieldPlayground,
  '/components/text-link': textLinkPlayground,
  '/components/textarea': textareaPlayground,
  '/components/theme-toggle': themeTogglePlayground,
  '/components/thinking-trail': thinkingTrailPlayground,
  '/components/thumb-menu': thumbMenuPlayground,
  '/components/tide-chart': tideChartPlayground,
  '/components/tilt-card': tiltCardPlayground,
  '/components/time-picker': timePickerPlayground,
  '/components/time-slots': timeSlotsPlayground,
  '/components/time-zone-ribbon': timeZoneRibbonPlayground,
  '/components/timeline': timelinePlayground,
  '/components/toast': toastPlayground,
  '/components/toggle': togglePlayground,
  '/components/toggle-group': toggleGroupPlayground,
  '/components/tooltip': tooltipPlayground,
  '/components/toss-bin': tossBinPlayground,
  '/components/tournament-bracket': tournamentBracketPlayground,
  '/components/trace': tracePlayground,
  '/components/tree-view': treeViewPlayground,
  '/components/treemap': treemapPlayground,
  '/components/trend-line': trendLinePlayground,
  '/components/turning-medal': turningMedalPlayground,
  '/components/two-factor-screen': twoFactorScreenPlayground,
  '/components/typewriter': typewriterPlayground,
  '/components/typing-dots': typingDotsPlayground,
  '/components/undo-button': undoButtonPlayground,
  '/components/unlock-screen': unlockScreenPlayground,
  '/components/utility-buttons': utilityButtonsPlayground,
  '/components/video-feed': videoFeedPlayground,
  '/components/video-player': videoPlayerPlayground,
  '/components/video-trimmer': videoTrimmerPlayground,
  '/components/voice-note': voiceNotePlayground,
  '/components/voice-orb': voiceOrbPlayground,
  '/components/waiting-shutter': waitingShutterPlayground,
  '/components/waterfall-chart': waterfallChartPlayground,
  '/components/wave-progress': waveProgressPlayground,
  '/components/week-strip': weekStripPlayground,
  '/components/weekly-hours': weeklyHoursPlayground,
  '/components/weighing-scale': weighingScalePlayground,
  '/components/welcome-screen': welcomeScreenPlayground,
  '/components/whats-new-screen': whatsNewScreenPlayground,
  '/components/wheel-picker': wheelPickerPlayground,
}
