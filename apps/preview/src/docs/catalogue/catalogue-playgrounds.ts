import type { Playground } from '@/docs/playground-section/playground'
import { approvalCardPlayground } from '@/docs/playgrounds/ai/approval-card'
import { compassFieldPlayground } from '@/docs/playgrounds/ai/compass-field'
import { confidenceTextPlayground } from '@/docs/playgrounds/ai/confidence-text'
import { eclipsePlayground } from '@/docs/playgrounds/ai/eclipse'
import { flockPlayground } from '@/docs/playgrounds/ai/flock'
import { foldedPaperPlayground } from '@/docs/playgrounds/ai/folded-paper'
import { listenerPlayground } from '@/docs/playgrounds/ai/listener'
import { memoryShelfPlayground } from '@/docs/playgrounds/ai/memory-shelf'
import { mercuryPlayground } from '@/docs/playgrounds/ai/mercury'
import { modelSelectorPlayground } from '@/docs/playgrounds/ai/model-selector'
import { oneLinePlayground } from '@/docs/playgrounds/ai/one-line'
import { promptSuggestionsPlayground } from '@/docs/playgrounds/ai/prompt-suggestions'
import { replyActionsPlayground } from '@/docs/playgrounds/ai/reply-actions'
import { sandPlatePlayground } from '@/docs/playgrounds/ai/sand-plate'
import { sourcePeekPlayground } from '@/docs/playgrounds/ai/source-peek'
import { streamingTextPlayground } from '@/docs/playgrounds/ai/streaming-text'
import { thinkingTrailPlayground } from '@/docs/playgrounds/ai/thinking-trail'
import { tracePlayground } from '@/docs/playgrounds/ai/trace'
import { voiceOrbPlayground } from '@/docs/playgrounds/ai/voice-orb'
import { buttonPlayground } from '@/docs/playgrounds/buttons/button'
import { buttonGroupPlayground } from '@/docs/playgrounds/buttons/button-group'
import { confirmSliderPlayground } from '@/docs/playgrounds/buttons/confirm-slider'
import { copyButtonPlayground } from '@/docs/playgrounds/buttons/copy-button'
import { floatingBubblePlayground } from '@/docs/playgrounds/buttons/floating-bubble'
import { floatingButtonPlayground } from '@/docs/playgrounds/buttons/floating-button'
import { floatingToolbarPlayground } from '@/docs/playgrounds/buttons/floating-toolbar'
import { mobileAppStoreButtonsPlayground } from '@/docs/playgrounds/buttons/mobile-app-store-buttons'
import { morphButtonPlayground } from '@/docs/playgrounds/buttons/morph-button'
import { selectionBarPlayground } from '@/docs/playgrounds/buttons/selection-bar'
import { socialButtonPlayground } from '@/docs/playgrounds/buttons/social-button'
import { speedDialPlayground } from '@/docs/playgrounds/buttons/speed-dial'
import { splitButtonPlayground } from '@/docs/playgrounds/buttons/split-button'
import { thumbMenuPlayground } from '@/docs/playgrounds/buttons/thumb-menu'
import { undoButtonPlayground } from '@/docs/playgrounds/buttons/undo-button'
import { utilityButtonsPlayground } from '@/docs/playgrounds/buttons/utility-buttons'
import { activityGaugePlayground } from '@/docs/playgrounds/charts/activity-gauge'
import { barsWithLinePlayground } from '@/docs/playgrounds/charts/bars-with-line'
import { candlestickChartPlayground } from '@/docs/playgrounds/charts/candlestick-chart'
import { chartPlayground } from '@/docs/playgrounds/charts/chart'
import { funnelChartPlayground } from '@/docs/playgrounds/charts/funnel-chart'
import { gaugePlayground } from '@/docs/playgrounds/charts/gauge'
import { goalBarPlayground } from '@/docs/playgrounds/charts/goal-bar'
import { groupedBarsPlayground } from '@/docs/playgrounds/charts/grouped-bars'
import { heatMapPlayground } from '@/docs/playgrounds/charts/heat-map'
import { hundredSquaresPlayground } from '@/docs/playgrounds/charts/hundred-squares'
import { liveChartPlayground } from '@/docs/playgrounds/charts/live-chart'
import { metricPlayground } from '@/docs/playgrounds/charts/metric'
import { moneyFlowPlayground } from '@/docs/playgrounds/charts/money-flow'
import { pieChartPlayground } from '@/docs/playgrounds/charts/pie-chart'
import { radarChartPlayground } from '@/docs/playgrounds/charts/radar-chart'
import { rankedListPlayground } from '@/docs/playgrounds/charts/ranked-list'
import { scatterChartPlayground } from '@/docs/playgrounds/charts/scatter-chart'
import { stackedMeterPlayground } from '@/docs/playgrounds/charts/stacked-meter'
import { streakMapPlayground } from '@/docs/playgrounds/charts/streak-map'
import { tideChartPlayground } from '@/docs/playgrounds/charts/tide-chart'
import { treemapPlayground } from '@/docs/playgrounds/charts/treemap'
import { trendLinePlayground } from '@/docs/playgrounds/charts/trend-line'
import { waterfallChartPlayground } from '@/docs/playgrounds/charts/waterfall-chart'
import { attachmentPlayground } from '@/docs/playgrounds/chat/attachment'
import { bubblePlayground } from '@/docs/playgrounds/chat/bubble'
import { chatInputPlayground } from '@/docs/playgrounds/chat/chat-input'
import { commentThreadPlayground } from '@/docs/playgrounds/chat/comment-thread'
import { dictationButtonPlayground } from '@/docs/playgrounds/chat/dictation-button'
import { flyingCommentsPlayground } from '@/docs/playgrounds/chat/flying-comments'
import { linkPreviewPlayground } from '@/docs/playgrounds/chat/link-preview'
import { mentionInputPlayground } from '@/docs/playgrounds/chat/mention-input'
import { messagePlayground } from '@/docs/playgrounds/chat/message'
import { messageScrollerPlayground } from '@/docs/playgrounds/chat/message-scroller'
import { reactionPickerPlayground } from '@/docs/playgrounds/chat/reaction-picker'
import { swipeReplyPlayground } from '@/docs/playgrounds/chat/swipe-reply'
import { typingDotsPlayground } from '@/docs/playgrounds/chat/typing-dots'
import { voiceNotePlayground } from '@/docs/playgrounds/chat/voice-note'
import { bodyMapPlayground } from '@/docs/playgrounds/choices/body-map'
import { bubbleChoicePlayground } from '@/docs/playgrounds/choices/bubble-choice'
import { cascadePickerPlayground } from '@/docs/playgrounds/choices/cascade-picker'
import { checkboxPlayground } from '@/docs/playgrounds/choices/checkbox'
import { chipGroupPlayground } from '@/docs/playgrounds/choices/chip-group'
import { choiceCardPlayground } from '@/docs/playgrounds/choices/choice-card'
import { colorPickerPlayground } from '@/docs/playgrounds/choices/color-picker'
import { comboboxPlayground } from '@/docs/playgrounds/choices/combobox'
import { emojiPickerPlayground } from '@/docs/playgrounds/choices/emoji-picker'
import { filterBarPlayground } from '@/docs/playgrounds/choices/filter-bar'
import { gradientPickerPlayground } from '@/docs/playgrounds/choices/gradient-picker'
import { guestPickerPlayground } from '@/docs/playgrounds/choices/guest-picker'
import { languagePickerPlayground } from '@/docs/playgrounds/choices/language-picker'
import { multiSelectPlayground } from '@/docs/playgrounds/choices/multi-select'
import { nativeSelectPlayground } from '@/docs/playgrounds/choices/native-select'
import { pollPlayground } from '@/docs/playgrounds/choices/poll'
import { questionnairePlayground } from '@/docs/playgrounds/choices/questionnaire'
import { radioGroupPlayground } from '@/docs/playgrounds/choices/radio-group'
import { ratingPlayground } from '@/docs/playgrounds/choices/rating'
import { selectPlayground } from '@/docs/playgrounds/choices/select'
import { switchPlayground } from '@/docs/playgrounds/choices/switch'
import { togglePlayground } from '@/docs/playgrounds/choices/toggle'
import { toggleGroupPlayground } from '@/docs/playgrounds/choices/toggle-group'
import { addToCalendarPlayground } from '@/docs/playgrounds/dates-and-times/add-to-calendar'
import { calendarPlayground } from '@/docs/playgrounds/dates-and-times/calendar'
import { candleTimerPlayground } from '@/docs/playgrounds/dates-and-times/candle-timer'
import { countdownPlayground } from '@/docs/playgrounds/dates-and-times/countdown'
import { datePickerPlayground } from '@/docs/playgrounds/dates-and-times/date-picker'
import { dayAgendaPlayground } from '@/docs/playgrounds/dates-and-times/day-agenda'
import { dayRingPlayground } from '@/docs/playgrounds/dates-and-times/day-ring'
import { eventCalendarPlayground } from '@/docs/playgrounds/dates-and-times/event-calendar'
import { intervalTimerPlayground } from '@/docs/playgrounds/dates-and-times/interval-timer'
import { monthPickerPlayground } from '@/docs/playgrounds/dates-and-times/month-picker'
import { moonDialPlayground } from '@/docs/playgrounds/dates-and-times/moon-dial'
import { projectTimelinePlayground } from '@/docs/playgrounds/dates-and-times/project-timeline'
import { repeatPickerPlayground } from '@/docs/playgrounds/dates-and-times/repeat-picker'
import { shutterWheelPlayground } from '@/docs/playgrounds/dates-and-times/shutter-wheel'
import { taskToHourPlayground } from '@/docs/playgrounds/dates-and-times/task-to-hour'
import { timePickerPlayground } from '@/docs/playgrounds/dates-and-times/time-picker'
import { timeSlotsPlayground } from '@/docs/playgrounds/dates-and-times/time-slots'
import { timeZoneRibbonPlayground } from '@/docs/playgrounds/dates-and-times/time-zone-ribbon'
import { weekStripPlayground } from '@/docs/playgrounds/dates-and-times/week-strip'
import { weeklyHoursPlayground } from '@/docs/playgrounds/dates-and-times/weekly-hours'
import { directionPlayground } from '@/docs/playgrounds/design/direction'
import { alertPlayground } from '@/docs/playgrounds/feedback/alert'
import { downloadListPlayground } from '@/docs/playgrounds/feedback/download-list'
import { emptyPlayground } from '@/docs/playgrounds/feedback/empty'
import { flyingProgressPlayground } from '@/docs/playgrounds/feedback/flying-progress'
import { livePillPlayground } from '@/docs/playgrounds/feedback/live-pill'
import { loadingCoverPlayground } from '@/docs/playgrounds/feedback/loading-cover'
import { noticeBarPlayground } from '@/docs/playgrounds/feedback/notice-bar'
import { notificationStackPlayground } from '@/docs/playgrounds/feedback/notification-stack'
import { offlineOutboxPlayground } from '@/docs/playgrounds/feedback/offline-outbox'
import { permissionPreviewPlayground } from '@/docs/playgrounds/feedback/permission-preview'
import { progressPlayground } from '@/docs/playgrounds/feedback/progress'
import { pullToRefreshPlayground } from '@/docs/playgrounds/feedback/pull-to-refresh'
import { rateAppPlayground } from '@/docs/playgrounds/feedback/rate-app'
import { shapeLoaderPlayground } from '@/docs/playgrounds/feedback/shape-loader'
import { skeletonPlayground } from '@/docs/playgrounds/feedback/skeleton'
import { spinnerPlayground } from '@/docs/playgrounds/feedback/spinner'
import { toastPlayground } from '@/docs/playgrounds/feedback/toast'
import { waveProgressPlayground } from '@/docs/playgrounds/feedback/wave-progress'
import { editableTextPlayground } from '@/docs/playgrounds/fields/editable-text'
import { fieldPlayground } from '@/docs/playgrounds/fields/field'
import { formPlayground } from '@/docs/playgrounds/fields/form'
import { inputGroupPlayground } from '@/docs/playgrounds/fields/input-group'
import { inputOtpPlayground } from '@/docs/playgrounds/fields/input-otp'
import { keyboardFormPlayground } from '@/docs/playgrounds/fields/keyboard-form'
import { labelPlayground } from '@/docs/playgrounds/fields/label'
import { maskedFieldPlayground } from '@/docs/playgrounds/fields/masked-field'
import { moneyFieldPlayground } from '@/docs/playgrounds/fields/money-field'
import { numberFieldPlayground } from '@/docs/playgrounds/fields/number-field'
import { numberKeypadPlayground } from '@/docs/playgrounds/fields/number-keypad'
import { passwordFieldPlayground } from '@/docs/playgrounds/fields/password-field'
import { phoneFieldPlayground } from '@/docs/playgrounds/fields/phone-field'
import { searchBarPlayground } from '@/docs/playgrounds/fields/search-bar'
import { signaturePadPlayground } from '@/docs/playgrounds/fields/signature-pad'
import { tagsInputPlayground } from '@/docs/playgrounds/fields/tags-input'
import { textEditorsPlayground } from '@/docs/playgrounds/fields/text-editors'
import { textFieldPlayground } from '@/docs/playgrounds/fields/text-field'
import { textareaPlayground } from '@/docs/playgrounds/fields/textarea'
import { brandIconPlayground } from '@/docs/playgrounds/icons/brand-icon'
import { featuredIconPlayground } from '@/docs/playgrounds/icons/featured-icon'
import { fileIconPlayground } from '@/docs/playgrounds/icons/file-icon'
import { flagPlayground } from '@/docs/playgrounds/icons/flag'
import { iconPlayground } from '@/docs/playgrounds/icons/icon'
import { illustrationsPlayground } from '@/docs/playgrounds/illustrations/illustrations'
import { accordionPlayground } from '@/docs/playgrounds/layout/accordion'
import { aspectRatioPlayground } from '@/docs/playgrounds/layout/aspect-ratio'
import { backgroundPatternPlayground } from '@/docs/playgrounds/layout/background-pattern'
import { cardPlayground } from '@/docs/playgrounds/layout/card'
import { carouselPlayground } from '@/docs/playgrounds/layout/carousel'
import { collapsiblePlayground } from '@/docs/playgrounds/layout/collapsible'
import { deepCarouselPlayground } from '@/docs/playgrounds/layout/deep-carousel'
import { glassPlayground } from '@/docs/playgrounds/layout/glass'
import { inlineCtaPlayground } from '@/docs/playgrounds/layout/inline-cta'
import { masonryPlayground } from '@/docs/playgrounds/layout/masonry'
import { profileHeaderPlayground } from '@/docs/playgrounds/layout/profile-header'
import { resizablePlayground } from '@/docs/playgrounds/layout/resizable'
import { scrollAreaPlayground } from '@/docs/playgrounds/layout/scroll-area'
import { scrollFadePlayground } from '@/docs/playgrounds/layout/scroll-fade'
import { sectionFooterPlayground } from '@/docs/playgrounds/layout/section-footer'
import { sectionHeaderPlayground } from '@/docs/playgrounds/layout/section-header'
import { separatorPlayground } from '@/docs/playgrounds/layout/separator'
import { sortableGridPlayground } from '@/docs/playgrounds/layout/sortable-grid'
import { splitViewPlayground } from '@/docs/playgrounds/layout/split-view'
import { activityFeedPlayground } from '@/docs/playgrounds/lists-and-tables/activity-feed'
import { categoryTreePlayground } from '@/docs/playgrounds/lists-and-tables/category-tree'
import { dataTablePlayground } from '@/docs/playgrounds/lists-and-tables/data-table'
import { detailListPlayground } from '@/docs/playgrounds/lists-and-tables/detail-list'
import { dropToAddPlayground } from '@/docs/playgrounds/lists-and-tables/drop-to-add'
import { fileBrowserPlayground } from '@/docs/playgrounds/lists-and-tables/file-browser'
import { itemPlayground } from '@/docs/playgrounds/lists-and-tables/item'
import { kanbanBoardPlayground } from '@/docs/playgrounds/lists-and-tables/kanban-board'
import { listFooterPlayground } from '@/docs/playgrounds/lists-and-tables/list-footer'
import { reorderListPlayground } from '@/docs/playgrounds/lists-and-tables/reorder-list'
import { sectionListPlayground } from '@/docs/playgrounds/lists-and-tables/section-list'
import { signedInDevicesPlayground } from '@/docs/playgrounds/lists-and-tables/signed-in-devices'
import { swipeActionPlayground } from '@/docs/playgrounds/lists-and-tables/swipe-action'
import { tablePlayground } from '@/docs/playgrounds/lists-and-tables/table'
import { timelinePlayground } from '@/docs/playgrounds/lists-and-tables/timeline'
import { treeViewPlayground } from '@/docs/playgrounds/lists-and-tables/tree-view'
import { addressBookPlayground } from '@/docs/playgrounds/maps-and-places/address-book'
import { addressSearchPlayground } from '@/docs/playgrounds/maps-and-places/address-search'
import { dotGlobePlayground } from '@/docs/playgrounds/maps-and-places/dot-globe'
import { floorPlanPlayground } from '@/docs/playgrounds/maps-and-places/floor-plan'
import { journeyLinePlayground } from '@/docs/playgrounds/maps-and-places/journey-line'
import { locationPickerPlayground } from '@/docs/playgrounds/maps-and-places/location-picker'
import { mapStopsPlayground } from '@/docs/playgrounds/maps-and-places/map-stops'
import { placesMapPlayground } from '@/docs/playgrounds/maps-and-places/places-map'
import { runSplitsPlayground } from '@/docs/playgrounds/maps-and-places/run-splits'
import { seatMapPlayground } from '@/docs/playgrounds/maps-and-places/seat-map'
import { sunPathPlayground } from '@/docs/playgrounds/maps-and-places/sun-path'
import { audioPlayerPlayground } from '@/docs/playgrounds/media/audio-player'
import { cameraCapturePlayground } from '@/docs/playgrounds/media/camera-capture'
import { codeScannerPlayground } from '@/docs/playgrounds/media/code-scanner'
import { documentViewerPlayground } from '@/docs/playgrounds/media/document-viewer'
import { doubleTapLikePlayground } from '@/docs/playgrounds/media/double-tap-like'
import { fileUploadPlayground } from '@/docs/playgrounds/media/file-upload'
import { imageComparisonPlayground } from '@/docs/playgrounds/media/image-comparison'
import { imageCropperPlayground } from '@/docs/playgrounds/media/image-cropper'
import { imagePickerPlayground } from '@/docs/playgrounds/media/image-picker'
import { imageViewerPlayground } from '@/docs/playgrounds/media/image-viewer'
import { lyricsPlayground } from '@/docs/playgrounds/media/lyrics'
import { miniPlayerPlayground } from '@/docs/playgrounds/media/mini-player'
import { photoGridPlayground } from '@/docs/playgrounds/media/photo-grid'
import { picturePlayground } from '@/docs/playgrounds/media/picture'
import { playButtonPlayground } from '@/docs/playgrounds/media/play-button'
import { qrCodePlayground } from '@/docs/playgrounds/media/qr-code'
import { storyViewerPlayground } from '@/docs/playgrounds/media/story-viewer'
import { teleprompterPlayground } from '@/docs/playgrounds/media/teleprompter'
import { videoFeedPlayground } from '@/docs/playgrounds/media/video-feed'
import { videoPlayerPlayground } from '@/docs/playgrounds/media/video-player'
import { videoTrimmerPlayground } from '@/docs/playgrounds/media/video-trimmer'
import { departureBoardPlayground } from '@/docs/playgrounds/motion/departure-board'
import { entrancePlayground } from '@/docs/playgrounds/motion/entrance'
import { flipCardPlayground } from '@/docs/playgrounds/motion/flip-card'
import { glowBorderPlayground } from '@/docs/playgrounds/motion/glow-border'
import { marqueePlayground } from '@/docs/playgrounds/motion/marquee'
import { movingBackgroundPlayground } from '@/docs/playgrounds/motion/moving-background'
import { numberTickerPlayground } from '@/docs/playgrounds/motion/number-ticker'
import { parallaxHeaderPlayground } from '@/docs/playgrounds/motion/parallax-header'
import { rotatingWordsPlayground } from '@/docs/playgrounds/motion/rotating-words'
import { shimmerTextPlayground } from '@/docs/playgrounds/motion/shimmer-text'
import { tiltCardPlayground } from '@/docs/playgrounds/motion/tilt-card'
import { typewriterPlayground } from '@/docs/playgrounds/motion/typewriter'
import { appBarPlayground } from '@/docs/playgrounds/navigation/app-bar'
import { breadcrumbPlayground } from '@/docs/playgrounds/navigation/breadcrumb'
import { headerNavigationPlayground } from '@/docs/playgrounds/navigation/header-navigation'
import { indexBarPlayground } from '@/docs/playgrounds/navigation/index-bar'
import { menuButtonPlayground } from '@/docs/playgrounds/navigation/menu-button'
import { menubarPlayground } from '@/docs/playgrounds/navigation/menubar'
import { navBarPlayground } from '@/docs/playgrounds/navigation/nav-bar'
import { navigationMenuPlayground } from '@/docs/playgrounds/navigation/navigation-menu'
import { pageHeaderPlayground } from '@/docs/playgrounds/navigation/page-header'
import { paginationPlayground } from '@/docs/playgrounds/navigation/pagination'
import { progressStepsPlayground } from '@/docs/playgrounds/navigation/progress-steps'
import { scrollProgressPlayground } from '@/docs/playgrounds/navigation/scroll-progress'
import { sidebarPlayground } from '@/docs/playgrounds/navigation/sidebar'
import { stepperPlayground } from '@/docs/playgrounds/navigation/stepper'
import { tabBarPlayground } from '@/docs/playgrounds/navigation/tab-bar'
import { tabsPlayground } from '@/docs/playgrounds/navigation/tabs'
import { actionSheetPlayground } from '@/docs/playgrounds/overlays/action-sheet'
import { alertDialogPlayground } from '@/docs/playgrounds/overlays/alert-dialog'
import { commandPlayground } from '@/docs/playgrounds/overlays/command'
import { contextMenuPlayground } from '@/docs/playgrounds/overlays/context-menu'
import { dialogPlayground } from '@/docs/playgrounds/overlays/dialog'
import { dropdownMenuPlayground } from '@/docs/playgrounds/overlays/dropdown-menu'
import { expandingCardPlayground } from '@/docs/playgrounds/overlays/expanding-card'
import { featureTourPlayground } from '@/docs/playgrounds/overlays/feature-tour'
import { hintPlayground } from '@/docs/playgrounds/overlays/hint'
import { hoverCardPlayground } from '@/docs/playgrounds/overlays/hover-card'
import { peekPlayground } from '@/docs/playgrounds/overlays/peek'
import { popoverPlayground } from '@/docs/playgrounds/overlays/popover'
import { shareSheetPlayground } from '@/docs/playgrounds/overlays/share-sheet'
import { sheetPlayground } from '@/docs/playgrounds/overlays/sheet'
import { stepTrayPlayground } from '@/docs/playgrounds/overlays/step-tray'
import { tooltipPlayground } from '@/docs/playgrounds/overlays/tooltip'
import { accountSwitcherPlayground } from '@/docs/playgrounds/people/account-switcher'
import { avatarPlayground } from '@/docs/playgrounds/people/avatar'
import { breathPacerPlayground } from '@/docs/playgrounds/play/breath-pacer'
import { cardWalletPlayground } from '@/docs/playgrounds/play/card-wallet'
import { developingPhotoPlayground } from '@/docs/playgrounds/play/developing-photo'
import { envelopePlayground } from '@/docs/playgrounds/play/envelope'
import { flashcardsPlayground } from '@/docs/playgrounds/play/flashcards'
import { frozenCardPlayground } from '@/docs/playgrounds/play/frozen-card'
import { habitGardenPlayground } from '@/docs/playgrounds/play/habit-garden'
import { leaderboardPlayground } from '@/docs/playgrounds/play/leaderboard'
import { lessonPathPlayground } from '@/docs/playgrounds/play/lesson-path'
import { matchScorePlayground } from '@/docs/playgrounds/play/match-score'
import { passportStampsPlayground } from '@/docs/playgrounds/play/passport-stamps'
import { photoPilePlayground } from '@/docs/playgrounds/play/photo-pile'
import { pillPackPlayground } from '@/docs/playgrounds/play/pill-pack'
import { punchCardPlayground } from '@/docs/playgrounds/play/punch-card'
import { receiptPrinterPlayground } from '@/docs/playgrounds/play/receipt-printer'
import { savingsJarPlayground } from '@/docs/playgrounds/play/savings-jar'
import { scratchCardPlayground } from '@/docs/playgrounds/play/scratch-card'
import { shredderPlayground } from '@/docs/playgrounds/play/shredder'
import { sortDeckPlayground } from '@/docs/playgrounds/play/sort-deck'
import { stickerPeelPlayground } from '@/docs/playgrounds/play/sticker-peel'
import { tearTicketPlayground } from '@/docs/playgrounds/play/tear-ticket'
import { tossBinPlayground } from '@/docs/playgrounds/play/toss-bin'
import { tournamentBracketPlayground } from '@/docs/playgrounds/play/tournament-bracket'
import { turningMedalPlayground } from '@/docs/playgrounds/play/turning-medal'
import { waitingShutterPlayground } from '@/docs/playgrounds/play/waiting-shutter'
import { weighingScalePlayground } from '@/docs/playgrounds/play/weighing-scale'
import { articleScreenPlayground } from '@/docs/playgrounds/screens/article-screen'
import { askPermissionScreenPlayground } from '@/docs/playgrounds/screens/ask-permission-screen'
import { callScreenPlayground } from '@/docs/playgrounds/screens/call-screen'
import { cartScreenPlayground } from '@/docs/playgrounds/screens/cart-screen'
import { checkEmailScreenPlayground } from '@/docs/playgrounds/screens/check-email-screen'
import { checkoutScreenPlayground } from '@/docs/playgrounds/screens/checkout-screen'
import { conversationScreenPlayground } from '@/docs/playgrounds/screens/conversation-screen'
import { dashboardScreenPlayground } from '@/docs/playgrounds/screens/dashboard-screen'
import { deleteAccountScreenPlayground } from '@/docs/playgrounds/screens/delete-account-screen'
import { editProfileScreenPlayground } from '@/docs/playgrounds/screens/edit-profile-screen'
import { emailCodeScreenPlayground } from '@/docs/playgrounds/screens/email-code-screen'
import { feedbackScreenPlayground } from '@/docs/playgrounds/screens/feedback-screen'
import { forgotPasswordScreenPlayground } from '@/docs/playgrounds/screens/forgot-password-screen'
import { helpScreenPlayground } from '@/docs/playgrounds/screens/help-screen'
import { identityCheckScreenPlayground } from '@/docs/playgrounds/screens/identity-check-screen'
import { inboxScreenPlayground } from '@/docs/playgrounds/screens/inbox-screen'
import { incomingCallScreenPlayground } from '@/docs/playgrounds/screens/incoming-call-screen'
import { inviteScreenPlayground } from '@/docs/playgrounds/screens/invite-screen'
import { legalScreenPlayground } from '@/docs/playgrounds/screens/legal-screen'
import { newPasswordScreenPlayground } from '@/docs/playgrounds/screens/new-password-screen'
import { notificationsScreenPlayground } from '@/docs/playgrounds/screens/notifications-screen'
import { orderTrackingScreenPlayground } from '@/docs/playgrounds/screens/order-tracking-screen'
import { paywallScreenPlayground } from '@/docs/playgrounds/screens/paywall-screen'
import { privacyChoicesScreenPlayground } from '@/docs/playgrounds/screens/privacy-choices-screen'
import { problemScreenPlayground } from '@/docs/playgrounds/screens/problem-screen'
import { profileScreenPlayground } from '@/docs/playgrounds/screens/profile-screen'
import { questionsScreenPlayground } from '@/docs/playgrounds/screens/questions-screen'
import { searchScreenPlayground } from '@/docs/playgrounds/screens/search-screen'
import { settingsScreenPlayground } from '@/docs/playgrounds/screens/settings-screen'
import { signInScreenPlayground } from '@/docs/playgrounds/screens/sign-in-screen'
import { signUpScreenPlayground } from '@/docs/playgrounds/screens/sign-up-screen'
import { successScreenPlayground } from '@/docs/playgrounds/screens/success-screen'
import { twoFactorScreenPlayground } from '@/docs/playgrounds/screens/two-factor-screen'
import { unlockScreenPlayground } from '@/docs/playgrounds/screens/unlock-screen'
import { welcomeScreenPlayground } from '@/docs/playgrounds/screens/welcome-screen'
import { whatsNewScreenPlayground } from '@/docs/playgrounds/screens/whats-new-screen'
import { billSplitterPlayground } from '@/docs/playgrounds/shop/bill-splitter'
import { buyBarPlayground } from '@/docs/playgrounds/shop/buy-bar'
import { couponFieldPlayground } from '@/docs/playgrounds/shop/coupon-field'
import { couponWalletPlayground } from '@/docs/playgrounds/shop/coupon-wallet'
import { creditCardPlayground } from '@/docs/playgrounds/shop/credit-card'
import { giftCardPlayground } from '@/docs/playgrounds/shop/gift-card'
import { orderSummaryPlayground } from '@/docs/playgrounds/shop/order-summary'
import { payInPartsPlayground } from '@/docs/playgrounds/shop/pay-in-parts'
import { planComparisonPlayground } from '@/docs/playgrounds/shop/plan-comparison'
import { productOptionsPlayground } from '@/docs/playgrounds/shop/product-options'
import { returnItemsPlayground } from '@/docs/playgrounds/shop/return-items'
import { reviewSummaryPlayground } from '@/docs/playgrounds/shop/review-summary'
import { savedCardsPlayground } from '@/docs/playgrounds/shop/saved-cards'
import { sizeGuidePlayground } from '@/docs/playgrounds/shop/size-guide'
import { dialPlayground } from '@/docs/playgrounds/sliders/dial'
import { moodSliderPlayground } from '@/docs/playgrounds/sliders/mood-slider'
import { priceRangePlayground } from '@/docs/playgrounds/sliders/price-range'
import { priceTugPlayground } from '@/docs/playgrounds/sliders/price-tug'
import { radioTunerPlayground } from '@/docs/playgrounds/sliders/radio-tuner'
import { sliderPlayground } from '@/docs/playgrounds/sliders/slider'
import { tapeMeasurePlayground } from '@/docs/playgrounds/sliders/tape-measure'
import { wheelPickerPlayground } from '@/docs/playgrounds/sliders/wheel-picker'
import { themeTogglePlayground } from '@/docs/playgrounds/theme/theme-toggle'
import { badgePlayground } from '@/docs/playgrounds/words-and-labels/badge'
import { badgeLinkPlayground } from '@/docs/playgrounds/words-and-labels/badge-link'
import { codeBlockPlayground } from '@/docs/playgrounds/words-and-labels/code-block'
import { compareChangesPlayground } from '@/docs/playgrounds/words-and-labels/compare-changes'
import { dotPlayground } from '@/docs/playgrounds/words-and-labels/dot'
import { highlightTextPlayground } from '@/docs/playgrounds/words-and-labels/highlight-text'
import { kbdPlayground } from '@/docs/playgrounds/words-and-labels/kbd'
import { markdownPlayground } from '@/docs/playgrounds/words-and-labels/markdown'
import { markerPlayground } from '@/docs/playgrounds/words-and-labels/marker'
import { rippleCodePlayground } from '@/docs/playgrounds/words-and-labels/ripple-code'
import { showMorePlayground } from '@/docs/playgrounds/words-and-labels/show-more'
import { tagPlayground } from '@/docs/playgrounds/words-and-labels/tag'
import { textLinkPlayground } from '@/docs/playgrounds/words-and-labels/text-link'
import type { CatalogueHref } from './component-groups'

// Confetti has no settings to try: an app fires it from its own code.
type CataloguePlaygrounds = Readonly<Record<CatalogueHref, Playground | null>>

// For the tests, which go through all of them. A page imports only its own.
export const cataloguePlaygrounds: CataloguePlaygrounds = {
  '/components/accordion': accordionPlayground,
  '/components/action-sheet': actionSheetPlayground,
  '/components/activity-feed': activityFeedPlayground,
  '/components/activity-gauge': activityGaugePlayground,
  '/components/alert': alertPlayground,
  '/components/alert-dialog': alertDialogPlayground,
  '/components/app-bar': appBarPlayground,
  '/components/approval-card': approvalCardPlayground,
  '/components/aspect-ratio': aspectRatioPlayground,
  '/components/attachment': attachmentPlayground,
  '/components/avatar': avatarPlayground,
  '/components/background-pattern': backgroundPatternPlayground,
  '/components/badge': badgePlayground,
  '/components/badge-link': badgeLinkPlayground,
  '/components/bill-splitter': billSplitterPlayground,
  '/components/body-map': bodyMapPlayground,
  '/components/brand-icon': brandIconPlayground,
  '/components/breadcrumb': breadcrumbPlayground,
  '/components/text-link': textLinkPlayground,
  '/components/breath-pacer': breathPacerPlayground,
  '/components/bubble': bubblePlayground,
  '/components/button': buttonPlayground,
  '/components/button-group': buttonGroupPlayground,
  '/components/calendar': calendarPlayground,
  '/components/candle-timer': candleTimerPlayground,
  '/components/waiting-shutter': waitingShutterPlayground,
  '/components/card': cardPlayground,
  '/components/profile-header': profileHeaderPlayground,
  '/components/card-wallet': cardWalletPlayground,
  '/components/carousel': carouselPlayground,
  '/components/deep-carousel': deepCarouselPlayground,
  '/components/cascade-picker': cascadePickerPlayground,
  '/components/category-tree': categoryTreePlayground,
  '/components/chart': chartPlayground,
  '/components/chat-input': chatInputPlayground,
  '/components/checkbox': checkboxPlayground,
  '/components/choice-card': choiceCardPlayground,
  '/components/code-block': codeBlockPlayground,
  '/components/collapsible': collapsiblePlayground,
  '/components/color-picker': colorPickerPlayground,
  '/components/combobox': comboboxPlayground,
  '/components/command': commandPlayground,
  '/components/confetti': null,
  '/components/confidence-text': confidenceTextPlayground,
  '/components/confirm-slider': confirmSliderPlayground,
  '/components/context-menu': contextMenuPlayground,
  '/components/copy-button': copyButtonPlayground,
  '/components/countdown': countdownPlayground,
  '/components/credit-card': creditCardPlayground,
  '/components/date-picker': datePickerPlayground,
  '/components/day-agenda': dayAgendaPlayground,
  '/components/task-to-hour': taskToHourPlayground,
  '/components/day-ring': dayRingPlayground,
  '/components/departure-board': departureBoardPlayground,
  '/components/developing-photo': developingPhotoPlayground,
  '/components/dial': dialPlayground,
  '/components/shutter-wheel': shutterWheelPlayground,
  '/components/dialog': dialogPlayground,
  '/components/direction': directionPlayground,
  '/components/dot': dotPlayground,
  '/components/dropdown-menu': dropdownMenuPlayground,
  '/components/emoji-picker': emojiPickerPlayground,
  '/components/empty': emptyPlayground,
  '/components/entrance': entrancePlayground,
  '/components/envelope': envelopePlayground,
  '/components/expanding-card': expandingCardPlayground,
  '/components/feature-tour': featureTourPlayground,
  '/components/featured-icon': featuredIconPlayground,
  '/components/field': fieldPlayground,
  '/components/file-icon': fileIconPlayground,
  '/components/file-upload': fileUploadPlayground,
  '/components/filter-bar': filterBarPlayground,
  '/components/flag': flagPlayground,
  '/components/flip-card': flipCardPlayground,
  '/components/markdown': markdownPlayground,
  '/components/streaming-text': streamingTextPlayground,
  '/components/prompt-suggestions': promptSuggestionsPlayground,
  '/components/reply-actions': replyActionsPlayground,
  '/components/typing-dots': typingDotsPlayground,
  '/components/reaction-picker': reactionPickerPlayground,
  '/components/swipe-reply': swipeReplyPlayground,
  '/components/mention-input': mentionInputPlayground,
  '/components/dictation-button': dictationButtonPlayground,
  '/components/link-preview': linkPreviewPlayground,
  '/components/mini-player': miniPlayerPlayground,
  '/components/audio-player': audioPlayerPlayground,
  '/components/lyrics': lyricsPlayground,
  '/components/video-feed': videoFeedPlayground,
  '/components/flying-comments': flyingCommentsPlayground,
  '/components/double-tap-like': doubleTapLikePlayground,
  '/components/photo-grid': photoGridPlayground,
  '/components/code-scanner': codeScannerPlayground,
  '/components/camera-capture': cameraCapturePlayground,
  '/components/map-stops': mapStopsPlayground,
  '/components/places-map': placesMapPlayground,
  '/components/dot-globe': dotGlobePlayground,
  '/components/run-splits': runSplitsPlayground,
  '/components/poll': pollPlayground,
  '/components/leaderboard': leaderboardPlayground,
  '/components/match-score': matchScorePlayground,
  '/components/tournament-bracket': tournamentBracketPlayground,
  '/components/kanban-board': kanbanBoardPlayground,
  '/components/lesson-path': lessonPathPlayground,
  '/components/price-range': priceRangePlayground,
  '/components/trend-line': trendLinePlayground,
  '/components/funnel-chart': funnelChartPlayground,
  '/components/money-flow': moneyFlowPlayground,
  '/components/hundred-squares': hundredSquaresPlayground,
  '/components/ranked-list': rankedListPlayground,
  '/components/plan-comparison': planComparisonPlayground,
  '/components/notification-stack': notificationStackPlayground,
  '/components/glass': glassPlayground,
  '/components/parallax-header': parallaxHeaderPlayground,
  '/components/moving-background': movingBackgroundPlayground,
  '/components/wave-progress': waveProgressPlayground,
  '/components/flying-progress': flyingProgressPlayground,
  '/components/shape-loader': shapeLoaderPlayground,
  '/components/split-button': splitButtonPlayground,
  '/components/keyboard-form': keyboardFormPlayground,
  '/components/number-field': numberFieldPlayground,
  '/components/money-field': moneyFieldPlayground,
  '/components/phone-field': phoneFieldPlayground,
  '/components/multi-select': multiSelectPlayground,
  '/components/time-picker': timePickerPlayground,
  '/components/editable-text': editableTextPlayground,
  '/components/highlight-text': highlightTextPlayground,
  '/components/loading-cover': loadingCoverPlayground,
  '/components/detail-list': detailListPlayground,
  '/components/compare-changes': compareChangesPlayground,
  '/components/event-calendar': eventCalendarPlayground,
  '/components/project-timeline': projectTimelinePlayground,
  '/components/address-search': addressSearchPlayground,
  '/components/coupon-field': couponFieldPlayground,
  '/components/saved-cards': savedCardsPlayground,
  '/components/buy-bar': buyBarPlayground,
  '/components/address-book': addressBookPlayground,
  '/components/coupon-wallet': couponWalletPlayground,
  '/components/return-items': returnItemsPlayground,
  '/components/gift-card': giftCardPlayground,
  '/components/order-summary': orderSummaryPlayground,
  '/components/pay-in-parts': payInPartsPlayground,
  '/components/heat-map': heatMapPlayground,
  '/components/candlestick-chart': candlestickChartPlayground,
  '/components/grouped-bars': groupedBarsPlayground,
  '/components/file-browser': fileBrowserPlayground,
  '/components/signed-in-devices': signedInDevicesPlayground,
  '/components/comment-thread': commentThreadPlayground,
  '/components/document-viewer': documentViewerPlayground,
  '/components/chip-group': chipGroupPlayground,
  '/components/bubble-choice': bubbleChoicePlayground,
  '/components/stacked-meter': stackedMeterPlayground,
  '/components/picture': picturePlayground,
  '/components/sortable-grid': sortableGridPlayground,
  '/components/video-trimmer': videoTrimmerPlayground,
  '/components/time-slots': timeSlotsPlayground,
  '/components/weekly-hours': weeklyHoursPlayground,
  '/components/repeat-picker': repeatPickerPlayground,
  '/components/guest-picker': guestPickerPlayground,
  '/components/month-picker': monthPickerPlayground,
  '/components/language-picker': languagePickerPlayground,
  '/components/floating-toolbar': floatingToolbarPlayground,
  '/components/morph-button': morphButtonPlayground,
  '/components/floating-bubble': floatingBubblePlayground,
  '/components/add-to-calendar': addToCalendarPlayground,
  '/components/glow-border': glowBorderPlayground,
  '/components/tilt-card': tiltCardPlayground,
  '/components/rotating-words': rotatingWordsPlayground,
  '/components/scroll-fade': scrollFadePlayground,
  '/components/scroll-progress': scrollProgressPlayground,
  '/components/split-view': splitViewPlayground,
  '/components/notifications-screen': notificationsScreenPlayground,
  '/components/privacy-choices-screen': privacyChoicesScreenPlayground,
  '/components/two-factor-screen': twoFactorScreenPlayground,
  '/components/gauge': gaugePlayground,
  '/components/live-chart': liveChartPlayground,
  '/components/scatter-chart': scatterChartPlayground,
  '/components/bars-with-line': barsWithLinePlayground,
  '/components/waterfall-chart': waterfallChartPlayground,
  '/components/goal-bar': goalBarPlayground,
  '/components/treemap': treemapPlayground,
  '/components/product-options': productOptionsPlayground,
  '/components/size-guide': sizeGuidePlayground,
  '/components/review-summary': reviewSummaryPlayground,
  '/components/model-selector': modelSelectorPlayground,
  '/components/flashcards': flashcardsPlayground,
  '/components/interval-timer': intervalTimerPlayground,
  '/components/frozen-card': frozenCardPlayground,
  '/components/shredder': shredderPlayground,
  '/components/turning-medal': turningMedalPlayground,
  '/components/location-picker': locationPickerPlayground,
  '/components/section-list': sectionListPlayground,
  '/components/floating-button': floatingButtonPlayground,
  '/components/floor-plan': floorPlanPlayground,
  '/components/form': formPlayground,
  '/components/gradient-picker': gradientPickerPlayground,
  '/components/habit-garden': habitGardenPlayground,
  '/components/header-navigation': headerNavigationPlayground,
  '/components/hint': hintPlayground,
  '/components/hover-card': hoverCardPlayground,
  '/components/icon': iconPlayground,
  '/components/illustrations': illustrationsPlayground,
  '/components/image-comparison': imageComparisonPlayground,
  '/components/image-cropper': imageCropperPlayground,
  '/components/image-picker': imagePickerPlayground,
  '/components/image-viewer': imageViewerPlayground,
  '/components/index-bar': indexBarPlayground,
  '/components/inline-cta': inlineCtaPlayground,
  '/components/input-group': inputGroupPlayground,
  '/components/input-otp': inputOtpPlayground,
  '/components/item': itemPlayground,
  '/components/journey-line': journeyLinePlayground,
  '/components/kbd': kbdPlayground,
  '/components/label': labelPlayground,
  '/components/list-footer': listFooterPlayground,
  '/components/live-pill': livePillPlayground,
  '/components/marker': markerPlayground,
  '/components/marquee': marqueePlayground,
  '/components/masked-field': maskedFieldPlayground,
  '/components/masonry': masonryPlayground,
  '/components/memory-shelf': memoryShelfPlayground,
  '/components/menu-button': menuButtonPlayground,
  '/components/menubar': menubarPlayground,
  '/components/message': messagePlayground,
  '/components/message-scroller': messageScrollerPlayground,
  '/components/metric': metricPlayground,
  '/components/mobile-app-store-buttons': mobileAppStoreButtonsPlayground,
  '/components/mood-slider': moodSliderPlayground,
  '/components/native-select': nativeSelectPlayground,
  '/components/nav-bar': navBarPlayground,
  '/components/navigation-menu': navigationMenuPlayground,
  '/components/notice-bar': noticeBarPlayground,
  '/components/number-keypad': numberKeypadPlayground,
  '/components/number-ticker': numberTickerPlayground,
  '/components/offline-outbox': offlineOutboxPlayground,
  '/components/one-line': oneLinePlayground,
  '/components/sand-plate': sandPlatePlayground,
  '/components/compass-field': compassFieldPlayground,
  '/components/flock': flockPlayground,
  '/components/mercury': mercuryPlayground,
  '/components/eclipse': eclipsePlayground,
  '/components/folded-paper': foldedPaperPlayground,
  '/components/listener': listenerPlayground,
  '/components/page-header': pageHeaderPlayground,
  '/components/pagination': paginationPlayground,
  '/components/password-field': passwordFieldPlayground,
  '/components/peek': peekPlayground,
  '/components/download-list': downloadListPlayground,
  '/components/rate-app': rateAppPlayground,
  '/components/permission-preview': permissionPreviewPlayground,
  '/components/photo-pile': photoPilePlayground,
  '/components/pie-chart': pieChartPlayground,
  '/components/pill-pack': pillPackPlayground,
  '/components/play-button': playButtonPlayground,
  '/components/popover': popoverPlayground,
  '/components/price-tug': priceTugPlayground,
  '/components/progress': progressPlayground,
  '/components/progress-steps': progressStepsPlayground,
  '/components/pull-to-refresh': pullToRefreshPlayground,
  '/components/qr-code': qrCodePlayground,
  '/components/ripple-code': rippleCodePlayground,
  '/components/questionnaire': questionnairePlayground,
  '/components/radar-chart': radarChartPlayground,
  '/components/radio-group': radioGroupPlayground,
  '/components/radio-tuner': radioTunerPlayground,
  '/components/rating': ratingPlayground,
  '/components/receipt-printer': receiptPrinterPlayground,
  '/components/reorder-list': reorderListPlayground,
  '/components/drop-to-add': dropToAddPlayground,
  '/components/resizable': resizablePlayground,
  '/components/savings-jar': savingsJarPlayground,
  '/components/scratch-card': scratchCardPlayground,
  '/components/scroll-area': scrollAreaPlayground,
  '/components/search-bar': searchBarPlayground,
  '/components/seat-map': seatMapPlayground,
  '/components/section-footer': sectionFooterPlayground,
  '/components/section-header': sectionHeaderPlayground,
  '/components/select': selectPlayground,
  '/components/selection-bar': selectionBarPlayground,
  '/components/separator': separatorPlayground,
  '/components/share-sheet': shareSheetPlayground,
  '/components/sheet': sheetPlayground,
  '/components/step-tray': stepTrayPlayground,
  '/components/shimmer-text': shimmerTextPlayground,
  '/components/show-more': showMorePlayground,
  '/components/sidebar': sidebarPlayground,
  '/components/account-switcher': accountSwitcherPlayground,
  '/components/sign-in-screen': signInScreenPlayground,
  '/components/sign-up-screen': signUpScreenPlayground,
  '/components/forgot-password-screen': forgotPasswordScreenPlayground,
  '/components/email-code-screen': emailCodeScreenPlayground,
  '/components/new-password-screen': newPasswordScreenPlayground,
  '/components/check-email-screen': checkEmailScreenPlayground,
  '/components/unlock-screen': unlockScreenPlayground,
  '/components/paywall-screen': paywallScreenPlayground,
  '/components/whats-new-screen': whatsNewScreenPlayground,
  '/components/article-screen': articleScreenPlayground,
  '/components/help-screen': helpScreenPlayground,
  '/components/legal-screen': legalScreenPlayground,
  '/components/delete-account-screen': deleteAccountScreenPlayground,
  '/components/welcome-screen': welcomeScreenPlayground,
  '/components/questions-screen': questionsScreenPlayground,
  '/components/ask-permission-screen': askPermissionScreenPlayground,
  '/components/settings-screen': settingsScreenPlayground,
  '/components/profile-screen': profileScreenPlayground,
  '/components/edit-profile-screen': editProfileScreenPlayground,
  '/components/invite-screen': inviteScreenPlayground,
  '/components/feedback-screen': feedbackScreenPlayground,
  '/components/identity-check-screen': identityCheckScreenPlayground,
  '/components/dashboard-screen': dashboardScreenPlayground,
  '/components/search-screen': searchScreenPlayground,
  '/components/inbox-screen': inboxScreenPlayground,
  '/components/conversation-screen': conversationScreenPlayground,
  '/components/incoming-call-screen': incomingCallScreenPlayground,
  '/components/call-screen': callScreenPlayground,
  '/components/cart-screen': cartScreenPlayground,
  '/components/checkout-screen': checkoutScreenPlayground,
  '/components/order-tracking-screen': orderTrackingScreenPlayground,
  '/components/success-screen': successScreenPlayground,
  '/components/problem-screen': problemScreenPlayground,
  '/components/signature-pad': signaturePadPlayground,
  '/components/skeleton': skeletonPlayground,
  '/components/slider': sliderPlayground,
  '/components/social-button': socialButtonPlayground,
  '/components/sort-deck': sortDeckPlayground,
  '/components/toss-bin': tossBinPlayground,
  '/components/data-table': dataTablePlayground,
  '/components/source-peek': sourcePeekPlayground,
  '/components/speed-dial': speedDialPlayground,
  '/components/spinner': spinnerPlayground,
  '/components/stepper': stepperPlayground,
  '/components/sticker-peel': stickerPeelPlayground,
  '/components/story-viewer': storyViewerPlayground,
  '/components/streak-map': streakMapPlayground,
  '/components/sun-path': sunPathPlayground,
  '/components/tide-chart': tideChartPlayground,
  '/components/punch-card': punchCardPlayground,
  '/components/swipe-action': swipeActionPlayground,
  '/components/switch': switchPlayground,
  '/components/tab-bar': tabBarPlayground,
  '/components/table': tablePlayground,
  '/components/tabs': tabsPlayground,
  '/components/tag': tagPlayground,
  '/components/tags-input': tagsInputPlayground,
  '/components/tape-measure': tapeMeasurePlayground,
  '/components/tear-ticket': tearTicketPlayground,
  '/components/passport-stamps': passportStampsPlayground,
  '/components/text-editors': textEditorsPlayground,
  '/components/text-field': textFieldPlayground,
  '/components/textarea': textareaPlayground,
  '/components/theme-toggle': themeTogglePlayground,
  '/components/thinking-trail': thinkingTrailPlayground,
  '/components/thumb-menu': thumbMenuPlayground,
  '/components/time-zone-ribbon': timeZoneRibbonPlayground,
  '/components/timeline': timelinePlayground,
  '/components/toast': toastPlayground,
  '/components/toggle': togglePlayground,
  '/components/toggle-group': toggleGroupPlayground,
  '/components/tooltip': tooltipPlayground,
  '/components/trace': tracePlayground,
  '/components/tree-view': treeViewPlayground,
  '/components/typewriter': typewriterPlayground,
  '/components/undo-button': undoButtonPlayground,
  '/components/utility-buttons': utilityButtonsPlayground,
  '/components/video-player': videoPlayerPlayground,
  '/components/voice-note': voiceNotePlayground,
  '/components/voice-orb': voiceOrbPlayground,
  '/components/week-strip': weekStripPlayground,
  '/components/weighing-scale': weighingScalePlayground,
  '/components/teleprompter': teleprompterPlayground,
  '/components/moon-dial': moonDialPlayground,
  '/components/wheel-picker': wheelPickerPlayground,
}
