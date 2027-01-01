// Written by `pnpm --filter website facts`, never by hand.
import type { Playground } from '@/docs/playground-section/playground'
import { accordionPlayground } from '@/components/layout/accordion/playground'
import { accountSwitcherPlayground } from '@/components/people/account-switcher/playground'
import { actionSheetPlayground } from '@/components/overlays/action-sheet/playground'
import { activityFeedPlayground } from '@/components/lists-and-tables/activity-feed/playground'
import { activityGaugePlayground } from '@/components/charts/activity-gauge/playground'
import { addToCalendarPlayground } from '@/components/dates-and-times/add-to-calendar/playground'
import { addressBookPlayground } from '@/components/maps-and-places/address-book/playground'
import { addressSearchPlayground } from '@/components/maps-and-places/address-search/playground'
import { alertPlayground } from '@/components/feedback/alert/playground'
import { alertDialogPlayground } from '@/components/overlays/alert-dialog/playground'
import { appBarPlayground } from '@/components/navigation/app-bar/playground'
import { approvalCardPlayground } from '@/components/ai/approval-card/playground'
import { articleScreenPlayground } from '@/components/screens/article-screen/playground'
import { askPermissionScreenPlayground } from '@/components/screens/ask-permission-screen/playground'
import { aspectRatioPlayground } from '@/components/layout/aspect-ratio/playground'
import { attachmentPlayground } from '@/components/chat/attachment/playground'
import { audioPlayerPlayground } from '@/components/media/audio-player/playground'
import { avatarPlayground } from '@/components/people/avatar/playground'
import { backgroundPatternPlayground } from '@/components/layout/background-pattern/playground'
import { badgePlayground } from '@/components/words-and-labels/badge/playground'
import { badgeLinkPlayground } from '@/components/words-and-labels/badge-link/playground'
import { barsWithLinePlayground } from '@/components/charts/bars-with-line/playground'
import { billSplitterPlayground } from '@/components/shop/bill-splitter/playground'
import { bodyMapPlayground } from '@/components/choices/body-map/playground'
import { brandIconPlayground } from '@/components/icons/brand-icon/playground'
import { breadcrumbPlayground } from '@/components/navigation/breadcrumb/playground'
import { breathPacerPlayground } from '@/components/play/breath-pacer/playground'
import { bubblePlayground } from '@/components/chat/bubble/playground'
import { bubbleChoicePlayground } from '@/components/choices/bubble-choice/playground'
import { buttonPlayground } from '@/components/buttons/button/playground'
import { buttonGroupPlayground } from '@/components/buttons/button-group/playground'
import { buyBarPlayground } from '@/components/shop/buy-bar/playground'
import { calendarPlayground } from '@/components/dates-and-times/calendar/playground'
import { callScreenPlayground } from '@/components/screens/call-screen/playground'
import { cameraCapturePlayground } from '@/components/media/camera-capture/playground'
import { candleTimerPlayground } from '@/components/dates-and-times/candle-timer/playground'
import { candlestickChartPlayground } from '@/components/charts/candlestick-chart/playground'
import { cardPlayground } from '@/components/layout/card/playground'
import { cardWalletPlayground } from '@/components/play/card-wallet/playground'
import { carouselPlayground } from '@/components/layout/carousel/playground'
import { cartScreenPlayground } from '@/components/screens/cart-screen/playground'
import { cascadePickerPlayground } from '@/components/choices/cascade-picker/playground'
import { categoryTreePlayground } from '@/components/lists-and-tables/category-tree/playground'
import { chartPlayground } from '@/components/charts/chart/playground'
import { chatInputPlayground } from '@/components/chat/chat-input/playground'
import { checkEmailScreenPlayground } from '@/components/screens/check-email-screen/playground'
import { checkboxPlayground } from '@/components/choices/checkbox/playground'
import { checkoutScreenPlayground } from '@/components/screens/checkout-screen/playground'
import { chipGroupPlayground } from '@/components/choices/chip-group/playground'
import { choiceCardPlayground } from '@/components/choices/choice-card/playground'
import { codeBlockPlayground } from '@/components/words-and-labels/code-block/playground'
import { codeScannerPlayground } from '@/components/media/code-scanner/playground'
import { collapsiblePlayground } from '@/components/layout/collapsible/playground'
import { colorPickerPlayground } from '@/components/choices/color-picker/playground'
import { comboboxPlayground } from '@/components/choices/combobox/playground'
import { commandPlayground } from '@/components/overlays/command/playground'
import { commentThreadPlayground } from '@/components/chat/comment-thread/playground'
import { compareChangesPlayground } from '@/components/words-and-labels/compare-changes/playground'
import { compassFieldPlayground } from '@/components/ai/compass-field/playground'
import { confidenceTextPlayground } from '@/components/ai/confidence-text/playground'
import { confirmSliderPlayground } from '@/components/buttons/confirm-slider/playground'
import { contextMenuPlayground } from '@/components/overlays/context-menu/playground'
import { conversationScreenPlayground } from '@/components/screens/conversation-screen/playground'
import { copyButtonPlayground } from '@/components/buttons/copy-button/playground'
import { countdownPlayground } from '@/components/dates-and-times/countdown/playground'
import { couponFieldPlayground } from '@/components/shop/coupon-field/playground'
import { couponWalletPlayground } from '@/components/shop/coupon-wallet/playground'
import { creditCardPlayground } from '@/components/shop/credit-card/playground'
import { dashboardScreenPlayground } from '@/components/screens/dashboard-screen/playground'
import { dataTablePlayground } from '@/components/lists-and-tables/data-table/playground'
import { datePickerPlayground } from '@/components/dates-and-times/date-picker/playground'
import { dayAgendaPlayground } from '@/components/dates-and-times/day-agenda/playground'
import { dayRingPlayground } from '@/components/dates-and-times/day-ring/playground'
import { deepCarouselPlayground } from '@/components/layout/deep-carousel/playground'
import { deleteAccountScreenPlayground } from '@/components/screens/delete-account-screen/playground'
import { departureBoardPlayground } from '@/components/motion/departure-board/playground'
import { detailListPlayground } from '@/components/lists-and-tables/detail-list/playground'
import { developingPhotoPlayground } from '@/components/play/developing-photo/playground'
import { dialPlayground } from '@/components/sliders/dial/playground'
import { dialogPlayground } from '@/components/overlays/dialog/playground'
import { dictationButtonPlayground } from '@/components/chat/dictation-button/playground'
import { directionPlayground } from '@/components/design/direction/playground'
import { documentViewerPlayground } from '@/components/media/document-viewer/playground'
import { dotPlayground } from '@/components/words-and-labels/dot/playground'
import { dotGlobePlayground } from '@/components/maps-and-places/dot-globe/playground'
import { doubleTapLikePlayground } from '@/components/media/double-tap-like/playground'
import { downloadListPlayground } from '@/components/feedback/download-list/playground'
import { dropToAddPlayground } from '@/components/lists-and-tables/drop-to-add/playground'
import { dropdownMenuPlayground } from '@/components/overlays/dropdown-menu/playground'
import { eclipsePlayground } from '@/components/ai/eclipse/playground'
import { editProfileScreenPlayground } from '@/components/screens/edit-profile-screen/playground'
import { editableTextPlayground } from '@/components/fields/editable-text/playground'
import { emailCodeScreenPlayground } from '@/components/screens/email-code-screen/playground'
import { emojiPickerPlayground } from '@/components/choices/emoji-picker/playground'
import { emptyPlayground } from '@/components/feedback/empty/playground'
import { entrancePlayground } from '@/components/motion/entrance/playground'
import { envelopePlayground } from '@/components/play/envelope/playground'
import { eventCalendarPlayground } from '@/components/dates-and-times/event-calendar/playground'
import { expandingCardPlayground } from '@/components/overlays/expanding-card/playground'
import { featureTourPlayground } from '@/components/overlays/feature-tour/playground'
import { featuredIconPlayground } from '@/components/icons/featured-icon/playground'
import { feedbackScreenPlayground } from '@/components/screens/feedback-screen/playground'
import { fieldPlayground } from '@/components/fields/field/playground'
import { fileBrowserPlayground } from '@/components/lists-and-tables/file-browser/playground'
import { fileIconPlayground } from '@/components/icons/file-icon/playground'
import { fileUploadPlayground } from '@/components/media/file-upload/playground'
import { filterBarPlayground } from '@/components/choices/filter-bar/playground'
import { flagPlayground } from '@/components/icons/flag/playground'
import { flashcardsPlayground } from '@/components/play/flashcards/playground'
import { flipCardPlayground } from '@/components/motion/flip-card/playground'
import { floatingBubblePlayground } from '@/components/buttons/floating-bubble/playground'
import { floatingButtonPlayground } from '@/components/buttons/floating-button/playground'
import { floatingToolbarPlayground } from '@/components/buttons/floating-toolbar/playground'
import { flockPlayground } from '@/components/ai/flock/playground'
import { floorPlanPlayground } from '@/components/maps-and-places/floor-plan/playground'
import { flyingCommentsPlayground } from '@/components/chat/flying-comments/playground'
import { flyingProgressPlayground } from '@/components/feedback/flying-progress/playground'
import { foldedPaperPlayground } from '@/components/ai/folded-paper/playground'
import { forgotPasswordScreenPlayground } from '@/components/screens/forgot-password-screen/playground'
import { formPlayground } from '@/components/fields/form/playground'
import { frozenCardPlayground } from '@/components/play/frozen-card/playground'
import { funnelChartPlayground } from '@/components/charts/funnel-chart/playground'
import { gaugePlayground } from '@/components/charts/gauge/playground'
import { giftCardPlayground } from '@/components/shop/gift-card/playground'
import { glassPlayground } from '@/components/layout/glass/playground'
import { glowBorderPlayground } from '@/components/motion/glow-border/playground'
import { goalBarPlayground } from '@/components/charts/goal-bar/playground'
import { gradientPickerPlayground } from '@/components/choices/gradient-picker/playground'
import { groupedBarsPlayground } from '@/components/charts/grouped-bars/playground'
import { guestPickerPlayground } from '@/components/choices/guest-picker/playground'
import { habitGardenPlayground } from '@/components/play/habit-garden/playground'
import { headerNavigationPlayground } from '@/components/navigation/header-navigation/playground'
import { heatMapPlayground } from '@/components/charts/heat-map/playground'
import { helpScreenPlayground } from '@/components/screens/help-screen/playground'
import { highlightTextPlayground } from '@/components/words-and-labels/highlight-text/playground'
import { hintPlayground } from '@/components/overlays/hint/playground'
import { hoverCardPlayground } from '@/components/overlays/hover-card/playground'
import { hundredSquaresPlayground } from '@/components/charts/hundred-squares/playground'
import { iconPlayground } from '@/components/icons/icon/playground'
import { identityCheckScreenPlayground } from '@/components/screens/identity-check-screen/playground'
import { illustrationsPlayground } from '@/components/illustrations/illustrations/playground'
import { imageComparisonPlayground } from '@/components/media/image-comparison/playground'
import { imageCropperPlayground } from '@/components/media/image-cropper/playground'
import { imagePickerPlayground } from '@/components/media/image-picker/playground'
import { imageViewerPlayground } from '@/components/media/image-viewer/playground'
import { inboxScreenPlayground } from '@/components/screens/inbox-screen/playground'
import { incomingCallScreenPlayground } from '@/components/screens/incoming-call-screen/playground'
import { indexBarPlayground } from '@/components/navigation/index-bar/playground'
import { inlineCtaPlayground } from '@/components/layout/inline-cta/playground'
import { inputGroupPlayground } from '@/components/fields/input-group/playground'
import { inputOtpPlayground } from '@/components/fields/input-otp/playground'
import { intervalTimerPlayground } from '@/components/dates-and-times/interval-timer/playground'
import { inviteScreenPlayground } from '@/components/screens/invite-screen/playground'
import { itemPlayground } from '@/components/lists-and-tables/item/playground'
import { journeyLinePlayground } from '@/components/maps-and-places/journey-line/playground'
import { kanbanBoardPlayground } from '@/components/lists-and-tables/kanban-board/playground'
import { kbdPlayground } from '@/components/words-and-labels/kbd/playground'
import { keyboardFormPlayground } from '@/components/fields/keyboard-form/playground'
import { labelPlayground } from '@/components/fields/label/playground'
import { languagePickerPlayground } from '@/components/choices/language-picker/playground'
import { leaderboardPlayground } from '@/components/play/leaderboard/playground'
import { legalScreenPlayground } from '@/components/screens/legal-screen/playground'
import { lessonPathPlayground } from '@/components/play/lesson-path/playground'
import { linkPreviewPlayground } from '@/components/chat/link-preview/playground'
import { listFooterPlayground } from '@/components/lists-and-tables/list-footer/playground'
import { listenerPlayground } from '@/components/ai/listener/playground'
import { liveChartPlayground } from '@/components/charts/live-chart/playground'
import { livePillPlayground } from '@/components/feedback/live-pill/playground'
import { loadingCoverPlayground } from '@/components/feedback/loading-cover/playground'
import { locationPickerPlayground } from '@/components/maps-and-places/location-picker/playground'
import { lyricsPlayground } from '@/components/media/lyrics/playground'
import { mapStopsPlayground } from '@/components/maps-and-places/map-stops/playground'
import { markdownPlayground } from '@/components/words-and-labels/markdown/playground'
import { markerPlayground } from '@/components/words-and-labels/marker/playground'
import { marqueePlayground } from '@/components/motion/marquee/playground'
import { maskedFieldPlayground } from '@/components/fields/masked-field/playground'
import { masonryPlayground } from '@/components/layout/masonry/playground'
import { matchScorePlayground } from '@/components/play/match-score/playground'
import { memoryShelfPlayground } from '@/components/ai/memory-shelf/playground'
import { mentionInputPlayground } from '@/components/chat/mention-input/playground'
import { menuButtonPlayground } from '@/components/navigation/menu-button/playground'
import { menubarPlayground } from '@/components/navigation/menubar/playground'
import { mercuryPlayground } from '@/components/ai/mercury/playground'
import { messagePlayground } from '@/components/chat/message/playground'
import { messageScrollerPlayground } from '@/components/chat/message-scroller/playground'
import { metricPlayground } from '@/components/charts/metric/playground'
import { miniPlayerPlayground } from '@/components/media/mini-player/playground'
import { mobileAppStoreButtonsPlayground } from '@/components/buttons/mobile-app-store-buttons/playground'
import { modelSelectorPlayground } from '@/components/ai/model-selector/playground'
import { moneyFieldPlayground } from '@/components/fields/money-field/playground'
import { moneyFlowPlayground } from '@/components/charts/money-flow/playground'
import { monthPickerPlayground } from '@/components/dates-and-times/month-picker/playground'
import { moodSliderPlayground } from '@/components/sliders/mood-slider/playground'
import { moonDialPlayground } from '@/components/dates-and-times/moon-dial/playground'
import { morphButtonPlayground } from '@/components/buttons/morph-button/playground'
import { movingBackgroundPlayground } from '@/components/motion/moving-background/playground'
import { multiSelectPlayground } from '@/components/choices/multi-select/playground'
import { nativeSelectPlayground } from '@/components/choices/native-select/playground'
import { navBarPlayground } from '@/components/navigation/nav-bar/playground'
import { navigationMenuPlayground } from '@/components/navigation/navigation-menu/playground'
import { newPasswordScreenPlayground } from '@/components/screens/new-password-screen/playground'
import { noticeBarPlayground } from '@/components/feedback/notice-bar/playground'
import { notificationStackPlayground } from '@/components/feedback/notification-stack/playground'
import { notificationsScreenPlayground } from '@/components/screens/notifications-screen/playground'
import { numberFieldPlayground } from '@/components/fields/number-field/playground'
import { numberKeypadPlayground } from '@/components/fields/number-keypad/playground'
import { numberTickerPlayground } from '@/components/motion/number-ticker/playground'
import { offlineOutboxPlayground } from '@/components/feedback/offline-outbox/playground'
import { oneLinePlayground } from '@/components/ai/one-line/playground'
import { orderSummaryPlayground } from '@/components/shop/order-summary/playground'
import { orderTrackingScreenPlayground } from '@/components/screens/order-tracking-screen/playground'
import { pageHeaderPlayground } from '@/components/navigation/page-header/playground'
import { paginationPlayground } from '@/components/navigation/pagination/playground'
import { parallaxHeaderPlayground } from '@/components/motion/parallax-header/playground'
import { passportStampsPlayground } from '@/components/play/passport-stamps/playground'
import { passwordFieldPlayground } from '@/components/fields/password-field/playground'
import { payInPartsPlayground } from '@/components/shop/pay-in-parts/playground'
import { paywallScreenPlayground } from '@/components/screens/paywall-screen/playground'
import { peekPlayground } from '@/components/overlays/peek/playground'
import { permissionPreviewPlayground } from '@/components/feedback/permission-preview/playground'
import { phoneFieldPlayground } from '@/components/fields/phone-field/playground'
import { photoGridPlayground } from '@/components/media/photo-grid/playground'
import { photoPilePlayground } from '@/components/play/photo-pile/playground'
import { picturePlayground } from '@/components/media/picture/playground'
import { pieChartPlayground } from '@/components/charts/pie-chart/playground'
import { pillPackPlayground } from '@/components/play/pill-pack/playground'
import { placesMapPlayground } from '@/components/maps-and-places/places-map/playground'
import { planComparisonPlayground } from '@/components/shop/plan-comparison/playground'
import { playButtonPlayground } from '@/components/media/play-button/playground'
import { pollPlayground } from '@/components/choices/poll/playground'
import { popoverPlayground } from '@/components/overlays/popover/playground'
import { priceRangePlayground } from '@/components/sliders/price-range/playground'
import { priceTugPlayground } from '@/components/sliders/price-tug/playground'
import { privacyChoicesScreenPlayground } from '@/components/screens/privacy-choices-screen/playground'
import { problemScreenPlayground } from '@/components/screens/problem-screen/playground'
import { productOptionsPlayground } from '@/components/shop/product-options/playground'
import { profileHeaderPlayground } from '@/components/layout/profile-header/playground'
import { profileScreenPlayground } from '@/components/screens/profile-screen/playground'
import { progressPlayground } from '@/components/feedback/progress/playground'
import { progressStepsPlayground } from '@/components/navigation/progress-steps/playground'
import { projectTimelinePlayground } from '@/components/dates-and-times/project-timeline/playground'
import { promptSuggestionsPlayground } from '@/components/ai/prompt-suggestions/playground'
import { pullToRefreshPlayground } from '@/components/feedback/pull-to-refresh/playground'
import { punchCardPlayground } from '@/components/play/punch-card/playground'
import { qrCodePlayground } from '@/components/media/qr-code/playground'
import { questionnairePlayground } from '@/components/choices/questionnaire/playground'
import { questionsScreenPlayground } from '@/components/screens/questions-screen/playground'
import { radarChartPlayground } from '@/components/charts/radar-chart/playground'
import { radioGroupPlayground } from '@/components/choices/radio-group/playground'
import { radioTunerPlayground } from '@/components/sliders/radio-tuner/playground'
import { rankedListPlayground } from '@/components/charts/ranked-list/playground'
import { rateAppPlayground } from '@/components/feedback/rate-app/playground'
import { ratingPlayground } from '@/components/choices/rating/playground'
import { reactionPickerPlayground } from '@/components/chat/reaction-picker/playground'
import { receiptPrinterPlayground } from '@/components/play/receipt-printer/playground'
import { reorderListPlayground } from '@/components/lists-and-tables/reorder-list/playground'
import { repeatPickerPlayground } from '@/components/dates-and-times/repeat-picker/playground'
import { replyActionsPlayground } from '@/components/ai/reply-actions/playground'
import { resizablePlayground } from '@/components/layout/resizable/playground'
import { returnItemsPlayground } from '@/components/shop/return-items/playground'
import { reviewSummaryPlayground } from '@/components/shop/review-summary/playground'
import { rippleCodePlayground } from '@/components/words-and-labels/ripple-code/playground'
import { rotatingWordsPlayground } from '@/components/motion/rotating-words/playground'
import { runSplitsPlayground } from '@/components/maps-and-places/run-splits/playground'
import { sandPlatePlayground } from '@/components/ai/sand-plate/playground'
import { savedCardsPlayground } from '@/components/shop/saved-cards/playground'
import { savingsJarPlayground } from '@/components/play/savings-jar/playground'
import { scatterChartPlayground } from '@/components/charts/scatter-chart/playground'
import { scratchCardPlayground } from '@/components/play/scratch-card/playground'
import { scrollAreaPlayground } from '@/components/layout/scroll-area/playground'
import { scrollFadePlayground } from '@/components/layout/scroll-fade/playground'
import { scrollProgressPlayground } from '@/components/navigation/scroll-progress/playground'
import { searchBarPlayground } from '@/components/fields/search-bar/playground'
import { searchScreenPlayground } from '@/components/screens/search-screen/playground'
import { seatMapPlayground } from '@/components/maps-and-places/seat-map/playground'
import { sectionFooterPlayground } from '@/components/layout/section-footer/playground'
import { sectionHeaderPlayground } from '@/components/layout/section-header/playground'
import { sectionListPlayground } from '@/components/lists-and-tables/section-list/playground'
import { selectPlayground } from '@/components/choices/select/playground'
import { selectionBarPlayground } from '@/components/buttons/selection-bar/playground'
import { separatorPlayground } from '@/components/layout/separator/playground'
import { settingsScreenPlayground } from '@/components/screens/settings-screen/playground'
import { shapeLoaderPlayground } from '@/components/feedback/shape-loader/playground'
import { shareSheetPlayground } from '@/components/overlays/share-sheet/playground'
import { sheetPlayground } from '@/components/overlays/sheet/playground'
import { shimmerTextPlayground } from '@/components/motion/shimmer-text/playground'
import { showMorePlayground } from '@/components/words-and-labels/show-more/playground'
import { shredderPlayground } from '@/components/play/shredder/playground'
import { shutterWheelPlayground } from '@/components/dates-and-times/shutter-wheel/playground'
import { sidebarPlayground } from '@/components/navigation/sidebar/playground'
import { signInScreenPlayground } from '@/components/screens/sign-in-screen/playground'
import { signUpScreenPlayground } from '@/components/screens/sign-up-screen/playground'
import { signaturePadPlayground } from '@/components/fields/signature-pad/playground'
import { signedInDevicesPlayground } from '@/components/lists-and-tables/signed-in-devices/playground'
import { sizeGuidePlayground } from '@/components/shop/size-guide/playground'
import { skeletonPlayground } from '@/components/feedback/skeleton/playground'
import { sliderPlayground } from '@/components/sliders/slider/playground'
import { socialButtonPlayground } from '@/components/buttons/social-button/playground'
import { sortDeckPlayground } from '@/components/play/sort-deck/playground'
import { sortableGridPlayground } from '@/components/layout/sortable-grid/playground'
import { sourcePeekPlayground } from '@/components/ai/source-peek/playground'
import { speedDialPlayground } from '@/components/buttons/speed-dial/playground'
import { spinnerPlayground } from '@/components/feedback/spinner/playground'
import { splitButtonPlayground } from '@/components/buttons/split-button/playground'
import { splitViewPlayground } from '@/components/layout/split-view/playground'
import { stackedMeterPlayground } from '@/components/charts/stacked-meter/playground'
import { stepTrayPlayground } from '@/components/overlays/step-tray/playground'
import { stepperPlayground } from '@/components/navigation/stepper/playground'
import { stickerPeelPlayground } from '@/components/play/sticker-peel/playground'
import { storyViewerPlayground } from '@/components/media/story-viewer/playground'
import { streakMapPlayground } from '@/components/charts/streak-map/playground'
import { streamingTextPlayground } from '@/components/ai/streaming-text/playground'
import { successScreenPlayground } from '@/components/screens/success-screen/playground'
import { sunPathPlayground } from '@/components/maps-and-places/sun-path/playground'
import { swipeActionPlayground } from '@/components/lists-and-tables/swipe-action/playground'
import { swipeReplyPlayground } from '@/components/chat/swipe-reply/playground'
import { switchPlayground } from '@/components/choices/switch/playground'
import { tabBarPlayground } from '@/components/navigation/tab-bar/playground'
import { tablePlayground } from '@/components/lists-and-tables/table/playground'
import { tabsPlayground } from '@/components/navigation/tabs/playground'
import { tagPlayground } from '@/components/words-and-labels/tag/playground'
import { tagsInputPlayground } from '@/components/fields/tags-input/playground'
import { tapeMeasurePlayground } from '@/components/sliders/tape-measure/playground'
import { taskToHourPlayground } from '@/components/dates-and-times/task-to-hour/playground'
import { tearTicketPlayground } from '@/components/play/tear-ticket/playground'
import { teleprompterPlayground } from '@/components/media/teleprompter/playground'
import { textEditorsPlayground } from '@/components/fields/text-editors/playground'
import { textFieldPlayground } from '@/components/fields/text-field/playground'
import { textLinkPlayground } from '@/components/words-and-labels/text-link/playground'
import { textareaPlayground } from '@/components/fields/textarea/playground'
import { themeTogglePlayground } from '@/components/theme/theme-toggle/playground'
import { thinkingTrailPlayground } from '@/components/ai/thinking-trail/playground'
import { thumbMenuPlayground } from '@/components/buttons/thumb-menu/playground'
import { tideChartPlayground } from '@/components/charts/tide-chart/playground'
import { tiltCardPlayground } from '@/components/motion/tilt-card/playground'
import { timePickerPlayground } from '@/components/dates-and-times/time-picker/playground'
import { timeSlotsPlayground } from '@/components/dates-and-times/time-slots/playground'
import { timeZoneRibbonPlayground } from '@/components/dates-and-times/time-zone-ribbon/playground'
import { timelinePlayground } from '@/components/lists-and-tables/timeline/playground'
import { toastPlayground } from '@/components/feedback/toast/playground'
import { togglePlayground } from '@/components/choices/toggle/playground'
import { toggleGroupPlayground } from '@/components/choices/toggle-group/playground'
import { tooltipPlayground } from '@/components/overlays/tooltip/playground'
import { tossBinPlayground } from '@/components/play/toss-bin/playground'
import { tournamentBracketPlayground } from '@/components/play/tournament-bracket/playground'
import { tracePlayground } from '@/components/ai/trace/playground'
import { treeViewPlayground } from '@/components/lists-and-tables/tree-view/playground'
import { treemapPlayground } from '@/components/charts/treemap/playground'
import { trendLinePlayground } from '@/components/charts/trend-line/playground'
import { turningMedalPlayground } from '@/components/play/turning-medal/playground'
import { twoFactorScreenPlayground } from '@/components/screens/two-factor-screen/playground'
import { typewriterPlayground } from '@/components/motion/typewriter/playground'
import { typingDotsPlayground } from '@/components/chat/typing-dots/playground'
import { undoButtonPlayground } from '@/components/buttons/undo-button/playground'
import { unlockScreenPlayground } from '@/components/screens/unlock-screen/playground'
import { utilityButtonsPlayground } from '@/components/buttons/utility-buttons/playground'
import { videoFeedPlayground } from '@/components/media/video-feed/playground'
import { videoPlayerPlayground } from '@/components/media/video-player/playground'
import { videoTrimmerPlayground } from '@/components/media/video-trimmer/playground'
import { voiceNotePlayground } from '@/components/chat/voice-note/playground'
import { voiceOrbPlayground } from '@/components/ai/voice-orb/playground'
import { waitingShutterPlayground } from '@/components/play/waiting-shutter/playground'
import { waterfallChartPlayground } from '@/components/charts/waterfall-chart/playground'
import { waveProgressPlayground } from '@/components/feedback/wave-progress/playground'
import { weekStripPlayground } from '@/components/dates-and-times/week-strip/playground'
import { weeklyHoursPlayground } from '@/components/dates-and-times/weekly-hours/playground'
import { weighingScalePlayground } from '@/components/play/weighing-scale/playground'
import { welcomeScreenPlayground } from '@/components/screens/welcome-screen/playground'
import { whatsNewScreenPlayground } from '@/components/screens/whats-new-screen/playground'
import { wheelPickerPlayground } from '@/components/sliders/wheel-picker/playground'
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
