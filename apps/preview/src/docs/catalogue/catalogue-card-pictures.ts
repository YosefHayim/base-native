import type { ComponentType } from 'react'
import { ApprovalCardCardPicture } from '@/docs/card-pictures/ai/approval-card-card-picture'
import { CompassFieldCardPicture } from '@/docs/card-pictures/ai/compass-field-card-picture'
import { ConfidenceTextCardPicture } from '@/docs/card-pictures/ai/confidence-text-card-picture'
import { EclipseCardPicture } from '@/docs/card-pictures/ai/eclipse-card-picture'
import { FlockCardPicture } from '@/docs/card-pictures/ai/flock-card-picture'
import { FoldedPaperCardPicture } from '@/docs/card-pictures/ai/folded-paper-card-picture'
import { ListenerCardPicture } from '@/docs/card-pictures/ai/listener-card-picture'
import { MemoryShelfCardPicture } from '@/docs/card-pictures/ai/memory-shelf-card-picture'
import { MercuryCardPicture } from '@/docs/card-pictures/ai/mercury-card-picture'
import { ModelSelectorCardPicture } from '@/docs/card-pictures/ai/model-selector-card-picture'
import { OneLineCardPicture } from '@/docs/card-pictures/ai/one-line-card-picture'
import { PromptSuggestionsCardPicture } from '@/docs/card-pictures/ai/prompt-suggestions-card-picture'
import { ReplyActionsCardPicture } from '@/docs/card-pictures/ai/reply-actions-card-picture'
import { SandPlateCardPicture } from '@/docs/card-pictures/ai/sand-plate-card-picture'
import { SourcePeekCardPicture } from '@/docs/card-pictures/ai/source-peek-card-picture'
import { StreamingTextCardPicture } from '@/docs/card-pictures/ai/streaming-text-card-picture'
import { ThinkingTrailCardPicture } from '@/docs/card-pictures/ai/thinking-trail-card-picture'
import { TraceCardPicture } from '@/docs/card-pictures/ai/trace-card-picture'
import { VoiceOrbCardPicture } from '@/docs/card-pictures/ai/voice-orb-card-picture'
import { ButtonCardPicture } from '@/docs/card-pictures/buttons/button-card-picture'
import { ButtonGroupCardPicture } from '@/docs/card-pictures/buttons/button-group-card-picture'
import { ConfirmSliderCardPicture } from '@/docs/card-pictures/buttons/confirm-slider-card-picture'
import { CopyButtonCardPicture } from '@/docs/card-pictures/buttons/copy-button-card-picture'
import { FloatingBubbleCardPicture } from '@/docs/card-pictures/buttons/floating-bubble-card-picture'
import { FloatingButtonCardPicture } from '@/docs/card-pictures/buttons/floating-button-card-picture'
import { FloatingToolbarCardPicture } from '@/docs/card-pictures/buttons/floating-toolbar-card-picture'
import { MobileAppStoreButtonCardPicture } from '@/docs/card-pictures/buttons/mobile-app-store-button-card-picture'
import { MorphButtonCardPicture } from '@/docs/card-pictures/buttons/morph-button-card-picture'
import { SelectionBarCardPicture } from '@/docs/card-pictures/buttons/selection-bar-card-picture'
import { SocialButtonCardPicture } from '@/docs/card-pictures/buttons/social-button-card-picture'
import { SpeedDialCardPicture } from '@/docs/card-pictures/buttons/speed-dial-card-picture'
import { SplitButtonCardPicture } from '@/docs/card-pictures/buttons/split-button-card-picture'
import { ThumbMenuCardPicture } from '@/docs/card-pictures/buttons/thumb-menu-card-picture'
import { UndoButtonCardPicture } from '@/docs/card-pictures/buttons/undo-button-card-picture'
import { UtilityButtonsCardPicture } from '@/docs/card-pictures/buttons/utility-buttons-card-picture'
import { ActivityGaugeCardPicture } from '@/docs/card-pictures/charts/activity-gauge-card-picture'
import { BarsWithLineCardPicture } from '@/docs/card-pictures/charts/bars-with-line-card-picture'
import { CandlestickChartCardPicture } from '@/docs/card-pictures/charts/candlestick-chart-card-picture'
import { ChartCardPicture } from '@/docs/card-pictures/charts/chart-card-picture'
import { FunnelChartCardPicture } from '@/docs/card-pictures/charts/funnel-chart-card-picture'
import { GaugeCardPicture } from '@/docs/card-pictures/charts/gauge-card-picture'
import { GoalBarCardPicture } from '@/docs/card-pictures/charts/goal-bar-card-picture'
import { GroupedBarsCardPicture } from '@/docs/card-pictures/charts/grouped-bars-card-picture'
import { HeatMapCardPicture } from '@/docs/card-pictures/charts/heat-map-card-picture'
import { HundredSquaresCardPicture } from '@/docs/card-pictures/charts/hundred-squares-card-picture'
import { LiveChartCardPicture } from '@/docs/card-pictures/charts/live-chart-card-picture'
import { MetricCardPicture } from '@/docs/card-pictures/charts/metric-card-picture'
import { MoneyFlowCardPicture } from '@/docs/card-pictures/charts/money-flow-card-picture'
import { PieChartCardPicture } from '@/docs/card-pictures/charts/pie-chart-card-picture'
import { RadarChartCardPicture } from '@/docs/card-pictures/charts/radar-chart-card-picture'
import { RankedListCardPicture } from '@/docs/card-pictures/charts/ranked-list-card-picture'
import { ScatterChartCardPicture } from '@/docs/card-pictures/charts/scatter-chart-card-picture'
import { StackedMeterCardPicture } from '@/docs/card-pictures/charts/stacked-meter-card-picture'
import { StreakMapCardPicture } from '@/docs/card-pictures/charts/streak-map-card-picture'
import { TideChartCardPicture } from '@/docs/card-pictures/charts/tide-chart-card-picture'
import { TreemapCardPicture } from '@/docs/card-pictures/charts/treemap-card-picture'
import { TrendLineCardPicture } from '@/docs/card-pictures/charts/trend-line-card-picture'
import { WaterfallChartCardPicture } from '@/docs/card-pictures/charts/waterfall-chart-card-picture'
import { AttachmentCardPicture } from '@/docs/card-pictures/chat/attachment-card-picture'
import { BubbleCardPicture } from '@/docs/card-pictures/chat/bubble-card-picture'
import { ChatInputCardPicture } from '@/docs/card-pictures/chat/chat-input-card-picture'
import { CommentThreadCardPicture } from '@/docs/card-pictures/chat/comment-thread-card-picture'
import { DictationButtonCardPicture } from '@/docs/card-pictures/chat/dictation-button-card-picture'
import { FlyingCommentsCardPicture } from '@/docs/card-pictures/chat/flying-comments-card-picture'
import { LinkPreviewCardPicture } from '@/docs/card-pictures/chat/link-preview-card-picture'
import { MentionInputCardPicture } from '@/docs/card-pictures/chat/mention-input-card-picture'
import { MessageCardPicture } from '@/docs/card-pictures/chat/message-card-picture'
import { MessageScrollerCardPicture } from '@/docs/card-pictures/chat/message-scroller-card-picture'
import { ReactionPickerCardPicture } from '@/docs/card-pictures/chat/reaction-picker-card-picture'
import { SwipeReplyCardPicture } from '@/docs/card-pictures/chat/swipe-reply-card-picture'
import { TypingDotsCardPicture } from '@/docs/card-pictures/chat/typing-dots-card-picture'
import { VoiceNoteCardPicture } from '@/docs/card-pictures/chat/voice-note-card-picture'
import { BodyMapCardPicture } from '@/docs/card-pictures/choices/body-map-card-picture'
import { BubbleChoiceCardPicture } from '@/docs/card-pictures/choices/bubble-choice-card-picture'
import { CascadePickerCardPicture } from '@/docs/card-pictures/choices/cascade-picker-card-picture'
import { CheckboxCardPicture } from '@/docs/card-pictures/choices/checkbox-card-picture'
import { ChipGroupCardPicture } from '@/docs/card-pictures/choices/chip-group-card-picture'
import { ChoiceCardCardPicture } from '@/docs/card-pictures/choices/choice-card-card-picture'
import { ColorPickerCardPicture } from '@/docs/card-pictures/choices/color-picker-card-picture'
import { ComboboxCardPicture } from '@/docs/card-pictures/choices/combobox-card-picture'
import { EmojiPickerCardPicture } from '@/docs/card-pictures/choices/emoji-picker-card-picture'
import { FilterBarCardPicture } from '@/docs/card-pictures/choices/filter-bar-card-picture'
import { GradientPickerCardPicture } from '@/docs/card-pictures/choices/gradient-picker-card-picture'
import { GuestPickerCardPicture } from '@/docs/card-pictures/choices/guest-picker-card-picture'
import { LanguagePickerCardPicture } from '@/docs/card-pictures/choices/language-picker-card-picture'
import { MultiSelectCardPicture } from '@/docs/card-pictures/choices/multi-select-card-picture'
import { NativeSelectCardPicture } from '@/docs/card-pictures/choices/native-select-card-picture'
import { PollCardPicture } from '@/docs/card-pictures/choices/poll-card-picture'
import { QuestionnaireCardPicture } from '@/docs/card-pictures/choices/questionnaire-card-picture'
import { RadioGroupCardPicture } from '@/docs/card-pictures/choices/radio-group-card-picture'
import { RatingCardPicture } from '@/docs/card-pictures/choices/rating-card-picture'
import { SelectCardPicture } from '@/docs/card-pictures/choices/select-card-picture'
import { SwitchCardPicture } from '@/docs/card-pictures/choices/switch-card-picture'
import { ToggleCardPicture } from '@/docs/card-pictures/choices/toggle-card-picture'
import { ToggleGroupCardPicture } from '@/docs/card-pictures/choices/toggle-group-card-picture'
import { AddToCalendarCardPicture } from '@/docs/card-pictures/dates-and-times/add-to-calendar-card-picture'
import { CalendarCardPicture } from '@/docs/card-pictures/dates-and-times/calendar-card-picture'
import { CandleTimerCardPicture } from '@/docs/card-pictures/dates-and-times/candle-timer-card-picture'
import { CountdownCardPicture } from '@/docs/card-pictures/dates-and-times/countdown-card-picture'
import { DatePickerCardPicture } from '@/docs/card-pictures/dates-and-times/date-picker-card-picture'
import { DayAgendaCardPicture } from '@/docs/card-pictures/dates-and-times/day-agenda-card-picture'
import { DayRingCardPicture } from '@/docs/card-pictures/dates-and-times/day-ring-card-picture'
import { EventCalendarCardPicture } from '@/docs/card-pictures/dates-and-times/event-calendar-card-picture'
import { IntervalTimerCardPicture } from '@/docs/card-pictures/dates-and-times/interval-timer-card-picture'
import { MonthPickerCardPicture } from '@/docs/card-pictures/dates-and-times/month-picker-card-picture'
import { MoonDialCardPicture } from '@/docs/card-pictures/dates-and-times/moon-dial-card-picture'
import { ProjectTimelineCardPicture } from '@/docs/card-pictures/dates-and-times/project-timeline-card-picture'
import { RepeatPickerCardPicture } from '@/docs/card-pictures/dates-and-times/repeat-picker-card-picture'
import { ShutterWheelCardPicture } from '@/docs/card-pictures/dates-and-times/shutter-wheel-card-picture'
import { TaskToHourCardPicture } from '@/docs/card-pictures/dates-and-times/task-to-hour-card-picture'
import { TimePickerCardPicture } from '@/docs/card-pictures/dates-and-times/time-picker-card-picture'
import { TimeSlotsCardPicture } from '@/docs/card-pictures/dates-and-times/time-slots-card-picture'
import { TimeZoneRibbonCardPicture } from '@/docs/card-pictures/dates-and-times/time-zone-ribbon-card-picture'
import { WeekStripCardPicture } from '@/docs/card-pictures/dates-and-times/week-strip-card-picture'
import { WeeklyHoursCardPicture } from '@/docs/card-pictures/dates-and-times/weekly-hours-card-picture'
import { DirectionCardPicture } from '@/docs/card-pictures/design/direction-card-picture'
import { AlertCardPicture } from '@/docs/card-pictures/feedback/alert-card-picture'
import { ConfettiCardPicture } from '@/docs/card-pictures/feedback/confetti-card-picture'
import { DownloadListCardPicture } from '@/docs/card-pictures/feedback/download-list-card-picture'
import { EmptyCardPicture } from '@/docs/card-pictures/feedback/empty-card-picture'
import { FlyingProgressCardPicture } from '@/docs/card-pictures/feedback/flying-progress-card-picture'
import { LivePillCardPicture } from '@/docs/card-pictures/feedback/live-pill-card-picture'
import { LoadingCoverCardPicture } from '@/docs/card-pictures/feedback/loading-cover-card-picture'
import { NoticeBarCardPicture } from '@/docs/card-pictures/feedback/notice-bar-card-picture'
import { NotificationStackCardPicture } from '@/docs/card-pictures/feedback/notification-stack-card-picture'
import { OfflineOutboxCardPicture } from '@/docs/card-pictures/feedback/offline-outbox-card-picture'
import { PermissionPreviewCardPicture } from '@/docs/card-pictures/feedback/permission-preview-card-picture'
import { ProgressCardPicture } from '@/docs/card-pictures/feedback/progress-card-picture'
import { PullToRefreshCardPicture } from '@/docs/card-pictures/feedback/pull-to-refresh-card-picture'
import { RateAppCardPicture } from '@/docs/card-pictures/feedback/rate-app-card-picture'
import { ShapeLoaderCardPicture } from '@/docs/card-pictures/feedback/shape-loader-card-picture'
import { SkeletonCardPicture } from '@/docs/card-pictures/feedback/skeleton-card-picture'
import { SpinnerCardPicture } from '@/docs/card-pictures/feedback/spinner-card-picture'
import { ToastCardPicture } from '@/docs/card-pictures/feedback/toast-card-picture'
import { WaveProgressCardPicture } from '@/docs/card-pictures/feedback/wave-progress-card-picture'
import { EditableTextCardPicture } from '@/docs/card-pictures/fields/editable-text-card-picture'
import { FieldCardPicture } from '@/docs/card-pictures/fields/field-card-picture'
import { FormCardPicture } from '@/docs/card-pictures/fields/form-card-picture'
import { InputGroupCardPicture } from '@/docs/card-pictures/fields/input-group-card-picture'
import { InputOtpCardPicture } from '@/docs/card-pictures/fields/input-otp-card-picture'
import { KeyboardFormCardPicture } from '@/docs/card-pictures/fields/keyboard-form-card-picture'
import { LabelCardPicture } from '@/docs/card-pictures/fields/label-card-picture'
import { MaskedFieldCardPicture } from '@/docs/card-pictures/fields/masked-field-card-picture'
import { MoneyFieldCardPicture } from '@/docs/card-pictures/fields/money-field-card-picture'
import { NumberFieldCardPicture } from '@/docs/card-pictures/fields/number-field-card-picture'
import { NumberKeypadCardPicture } from '@/docs/card-pictures/fields/number-keypad-card-picture'
import { PasswordFieldCardPicture } from '@/docs/card-pictures/fields/password-field-card-picture'
import { PhoneFieldCardPicture } from '@/docs/card-pictures/fields/phone-field-card-picture'
import { SearchBarCardPicture } from '@/docs/card-pictures/fields/search-bar-card-picture'
import { SignaturePadCardPicture } from '@/docs/card-pictures/fields/signature-pad-card-picture'
import { TagsInputCardPicture } from '@/docs/card-pictures/fields/tags-input-card-picture'
import { TextEditorsCardPicture } from '@/docs/card-pictures/fields/text-editors-card-picture'
import { TextFieldCardPicture } from '@/docs/card-pictures/fields/text-field-card-picture'
import { TextareaCardPicture } from '@/docs/card-pictures/fields/textarea-card-picture'
import { BrandIconCardPicture } from '@/docs/card-pictures/icons/brand-icon-card-picture'
import { FeaturedIconCardPicture } from '@/docs/card-pictures/icons/featured-icon-card-picture'
import { FileIconCardPicture } from '@/docs/card-pictures/icons/file-icon-card-picture'
import { FlagCardPicture } from '@/docs/card-pictures/icons/flag-card-picture'
import { IconCardPicture } from '@/docs/card-pictures/icons/icon-card-picture'
import { IllustrationCardPicture } from '@/docs/card-pictures/illustrations/illustration-card-picture'
import { AccordionCardPicture } from '@/docs/card-pictures/layout/accordion-card-picture'
import { AspectRatioCardPicture } from '@/docs/card-pictures/layout/aspect-ratio-card-picture'
import { BackgroundPatternCardPicture } from '@/docs/card-pictures/layout/background-pattern-card-picture'
import { CardCardPicture } from '@/docs/card-pictures/layout/card-card-picture'
import { CarouselCardPicture } from '@/docs/card-pictures/layout/carousel-card-picture'
import { CollapsibleCardPicture } from '@/docs/card-pictures/layout/collapsible-card-picture'
import { DeepCarouselCardPicture } from '@/docs/card-pictures/layout/deep-carousel-card-picture'
import { GlassCardPicture } from '@/docs/card-pictures/layout/glass-card-picture'
import { InlineCtaCardPicture } from '@/docs/card-pictures/layout/inline-cta-card-picture'
import { MasonryCardPicture } from '@/docs/card-pictures/layout/masonry-card-picture'
import { ProfileHeaderCardPicture } from '@/docs/card-pictures/layout/profile-header-card-picture'
import { ResizableCardPicture } from '@/docs/card-pictures/layout/resizable-card-picture'
import { ScrollAreaCardPicture } from '@/docs/card-pictures/layout/scroll-area-card-picture'
import { ScrollFadeCardPicture } from '@/docs/card-pictures/layout/scroll-fade-card-picture'
import { SectionFooterCardPicture } from '@/docs/card-pictures/layout/section-footer-card-picture'
import { SectionHeaderCardPicture } from '@/docs/card-pictures/layout/section-header-card-picture'
import { SeparatorCardPicture } from '@/docs/card-pictures/layout/separator-card-picture'
import { SortableGridCardPicture } from '@/docs/card-pictures/layout/sortable-grid-card-picture'
import { SplitViewCardPicture } from '@/docs/card-pictures/layout/split-view-card-picture'
import { ActivityFeedCardPicture } from '@/docs/card-pictures/lists-and-tables/activity-feed-card-picture'
import { CategoryTreeCardPicture } from '@/docs/card-pictures/lists-and-tables/category-tree-card-picture'
import { DataTableCardPicture } from '@/docs/card-pictures/lists-and-tables/data-table-card-picture'
import { DetailListCardPicture } from '@/docs/card-pictures/lists-and-tables/detail-list-card-picture'
import { DropToAddCardPicture } from '@/docs/card-pictures/lists-and-tables/drop-to-add-card-picture'
import { FileBrowserCardPicture } from '@/docs/card-pictures/lists-and-tables/file-browser-card-picture'
import { ItemCardPicture } from '@/docs/card-pictures/lists-and-tables/item-card-picture'
import { KanbanBoardCardPicture } from '@/docs/card-pictures/lists-and-tables/kanban-board-card-picture'
import { ListFooterCardPicture } from '@/docs/card-pictures/lists-and-tables/list-footer-card-picture'
import { ReorderListCardPicture } from '@/docs/card-pictures/lists-and-tables/reorder-list-card-picture'
import { SectionListCardPicture } from '@/docs/card-pictures/lists-and-tables/section-list-card-picture'
import { SignedInDevicesCardPicture } from '@/docs/card-pictures/lists-and-tables/signed-in-devices-card-picture'
import { SwipeActionCardPicture } from '@/docs/card-pictures/lists-and-tables/swipe-action-card-picture'
import { TableCardPicture } from '@/docs/card-pictures/lists-and-tables/table-card-picture'
import { TimelineCardPicture } from '@/docs/card-pictures/lists-and-tables/timeline-card-picture'
import { TreeViewCardPicture } from '@/docs/card-pictures/lists-and-tables/tree-view-card-picture'
import { AddressBookCardPicture } from '@/docs/card-pictures/maps-and-places/address-book-card-picture'
import { AddressSearchCardPicture } from '@/docs/card-pictures/maps-and-places/address-search-card-picture'
import { DotGlobeCardPicture } from '@/docs/card-pictures/maps-and-places/dot-globe-card-picture'
import { FloorPlanCardPicture } from '@/docs/card-pictures/maps-and-places/floor-plan-card-picture'
import { JourneyLineCardPicture } from '@/docs/card-pictures/maps-and-places/journey-line-card-picture'
import { LocationPickerCardPicture } from '@/docs/card-pictures/maps-and-places/location-picker-card-picture'
import { MapStopsCardPicture } from '@/docs/card-pictures/maps-and-places/map-stops-card-picture'
import { PlacesMapCardPicture } from '@/docs/card-pictures/maps-and-places/places-map-card-picture'
import { RunSplitsCardPicture } from '@/docs/card-pictures/maps-and-places/run-splits-card-picture'
import { SeatMapCardPicture } from '@/docs/card-pictures/maps-and-places/seat-map-card-picture'
import { SunPathCardPicture } from '@/docs/card-pictures/maps-and-places/sun-path-card-picture'
import { AudioPlayerCardPicture } from '@/docs/card-pictures/media/audio-player-card-picture'
import { CameraCaptureCardPicture } from '@/docs/card-pictures/media/camera-capture-card-picture'
import { CodeScannerCardPicture } from '@/docs/card-pictures/media/code-scanner-card-picture'
import { DocumentViewerCardPicture } from '@/docs/card-pictures/media/document-viewer-card-picture'
import { DoubleTapLikeCardPicture } from '@/docs/card-pictures/media/double-tap-like-card-picture'
import { FileUploadCardPicture } from '@/docs/card-pictures/media/file-upload-card-picture'
import { ImageComparisonCardPicture } from '@/docs/card-pictures/media/image-comparison-card-picture'
import { ImageCropperCardPicture } from '@/docs/card-pictures/media/image-cropper-card-picture'
import { ImagePickerCardPicture } from '@/docs/card-pictures/media/image-picker-card-picture'
import { ImageViewerCardPicture } from '@/docs/card-pictures/media/image-viewer-card-picture'
import { LyricsCardPicture } from '@/docs/card-pictures/media/lyrics-card-picture'
import { MiniPlayerCardPicture } from '@/docs/card-pictures/media/mini-player-card-picture'
import { PhotoGridCardPicture } from '@/docs/card-pictures/media/photo-grid-card-picture'
import { PictureCardPicture } from '@/docs/card-pictures/media/picture-card-picture'
import { PlayButtonCardPicture } from '@/docs/card-pictures/media/play-button-card-picture'
import { QrCodeCardPicture } from '@/docs/card-pictures/media/qr-code-card-picture'
import { StoryViewerCardPicture } from '@/docs/card-pictures/media/story-viewer-card-picture'
import { TeleprompterCardPicture } from '@/docs/card-pictures/media/teleprompter-card-picture'
import { VideoFeedCardPicture } from '@/docs/card-pictures/media/video-feed-card-picture'
import { VideoPlayerCardPicture } from '@/docs/card-pictures/media/video-player-card-picture'
import { VideoTrimmerCardPicture } from '@/docs/card-pictures/media/video-trimmer-card-picture'
import { DepartureBoardCardPicture } from '@/docs/card-pictures/motion/departure-board-card-picture'
import { EntranceCardPicture } from '@/docs/card-pictures/motion/entrance-card-picture'
import { FlipCardCardPicture } from '@/docs/card-pictures/motion/flip-card-card-picture'
import { GlowBorderCardPicture } from '@/docs/card-pictures/motion/glow-border-card-picture'
import { MarqueeCardPicture } from '@/docs/card-pictures/motion/marquee-card-picture'
import { MovingBackgroundCardPicture } from '@/docs/card-pictures/motion/moving-background-card-picture'
import { NumberTickerCardPicture } from '@/docs/card-pictures/motion/number-ticker-card-picture'
import { ParallaxHeaderCardPicture } from '@/docs/card-pictures/motion/parallax-header-card-picture'
import { RotatingWordsCardPicture } from '@/docs/card-pictures/motion/rotating-words-card-picture'
import { ShimmerTextCardPicture } from '@/docs/card-pictures/motion/shimmer-text-card-picture'
import { TiltCardCardPicture } from '@/docs/card-pictures/motion/tilt-card-card-picture'
import { TypewriterCardPicture } from '@/docs/card-pictures/motion/typewriter-card-picture'
import { AppBarCardPicture } from '@/docs/card-pictures/navigation/app-bar-card-picture'
import { BreadcrumbCardPicture } from '@/docs/card-pictures/navigation/breadcrumb-card-picture'
import { HeaderNavigationCardPicture } from '@/docs/card-pictures/navigation/header-navigation-card-picture'
import { IndexBarCardPicture } from '@/docs/card-pictures/navigation/index-bar-card-picture'
import { MenuButtonCardPicture } from '@/docs/card-pictures/navigation/menu-button-card-picture'
import { MenubarCardPicture } from '@/docs/card-pictures/navigation/menubar-card-picture'
import { NavBarCardPicture } from '@/docs/card-pictures/navigation/nav-bar-card-picture'
import { NavigationMenuCardPicture } from '@/docs/card-pictures/navigation/navigation-menu-card-picture'
import { PageHeaderCardPicture } from '@/docs/card-pictures/navigation/page-header-card-picture'
import { PaginationCardPicture } from '@/docs/card-pictures/navigation/pagination-card-picture'
import { ProgressStepsCardPicture } from '@/docs/card-pictures/navigation/progress-steps-card-picture'
import { ScrollProgressCardPicture } from '@/docs/card-pictures/navigation/scroll-progress-card-picture'
import { SidebarCardPicture } from '@/docs/card-pictures/navigation/sidebar-card-picture'
import { StepperCardPicture } from '@/docs/card-pictures/navigation/stepper-card-picture'
import { TabBarCardPicture } from '@/docs/card-pictures/navigation/tab-bar-card-picture'
import { TabsCardPicture } from '@/docs/card-pictures/navigation/tabs-card-picture'
import { ActionSheetCardPicture } from '@/docs/card-pictures/overlays/action-sheet-card-picture'
import { AlertDialogCardPicture } from '@/docs/card-pictures/overlays/alert-dialog-card-picture'
import { CommandCardPicture } from '@/docs/card-pictures/overlays/command-card-picture'
import { ContextMenuCardPicture } from '@/docs/card-pictures/overlays/context-menu-card-picture'
import { DialogCardPicture } from '@/docs/card-pictures/overlays/dialog-card-picture'
import { DropdownMenuCardPicture } from '@/docs/card-pictures/overlays/dropdown-menu-card-picture'
import { ExpandingCardCardPicture } from '@/docs/card-pictures/overlays/expanding-card-card-picture'
import { FeatureTourCardPicture } from '@/docs/card-pictures/overlays/feature-tour-card-picture'
import { HintCardPicture } from '@/docs/card-pictures/overlays/hint-card-picture'
import { HoverCardCardPicture } from '@/docs/card-pictures/overlays/hover-card-card-picture'
import { PeekCardPicture } from '@/docs/card-pictures/overlays/peek-card-picture'
import { PopoverCardPicture } from '@/docs/card-pictures/overlays/popover-card-picture'
import { ShareSheetCardPicture } from '@/docs/card-pictures/overlays/share-sheet-card-picture'
import { SheetCardPicture } from '@/docs/card-pictures/overlays/sheet-card-picture'
import { StepTrayCardPicture } from '@/docs/card-pictures/overlays/step-tray-card-picture'
import { TooltipCardPicture } from '@/docs/card-pictures/overlays/tooltip-card-picture'
import { AccountSwitcherCardPicture } from '@/docs/card-pictures/people/account-switcher-card-picture'
import { AvatarCardPicture } from '@/docs/card-pictures/people/avatar-card-picture'
import { BreathPacerCardPicture } from '@/docs/card-pictures/play/breath-pacer-card-picture'
import { CardWalletCardPicture } from '@/docs/card-pictures/play/card-wallet-card-picture'
import { DevelopingPhotoCardPicture } from '@/docs/card-pictures/play/developing-photo-card-picture'
import { EnvelopeCardPicture } from '@/docs/card-pictures/play/envelope-card-picture'
import { FlashcardsCardPicture } from '@/docs/card-pictures/play/flashcards-card-picture'
import { FrozenCardCardPicture } from '@/docs/card-pictures/play/frozen-card-card-picture'
import { HabitGardenCardPicture } from '@/docs/card-pictures/play/habit-garden-card-picture'
import { LeaderboardCardPicture } from '@/docs/card-pictures/play/leaderboard-card-picture'
import { LessonPathCardPicture } from '@/docs/card-pictures/play/lesson-path-card-picture'
import { MatchScoreCardPicture } from '@/docs/card-pictures/play/match-score-card-picture'
import { PassportStampsCardPicture } from '@/docs/card-pictures/play/passport-stamps-card-picture'
import { PhotoPileCardPicture } from '@/docs/card-pictures/play/photo-pile-card-picture'
import { PillPackCardPicture } from '@/docs/card-pictures/play/pill-pack-card-picture'
import { PunchCardCardPicture } from '@/docs/card-pictures/play/punch-card-card-picture'
import { ReceiptPrinterCardPicture } from '@/docs/card-pictures/play/receipt-printer-card-picture'
import { SavingsJarCardPicture } from '@/docs/card-pictures/play/savings-jar-card-picture'
import { ScratchCardCardPicture } from '@/docs/card-pictures/play/scratch-card-card-picture'
import { ShredderCardPicture } from '@/docs/card-pictures/play/shredder-card-picture'
import { SortDeckCardPicture } from '@/docs/card-pictures/play/sort-deck-card-picture'
import { StickerPeelCardPicture } from '@/docs/card-pictures/play/sticker-peel-card-picture'
import { TearTicketCardPicture } from '@/docs/card-pictures/play/tear-ticket-card-picture'
import { TossBinCardPicture } from '@/docs/card-pictures/play/toss-bin-card-picture'
import { TournamentBracketCardPicture } from '@/docs/card-pictures/play/tournament-bracket-card-picture'
import { TurningMedalCardPicture } from '@/docs/card-pictures/play/turning-medal-card-picture'
import { WaitingShutterCardPicture } from '@/docs/card-pictures/play/waiting-shutter-card-picture'
import { WeighingScaleCardPicture } from '@/docs/card-pictures/play/weighing-scale-card-picture'
import { ArticleScreenCardPicture } from '@/docs/card-pictures/screens/article-screen-card-picture'
import { AskPermissionScreenCardPicture } from '@/docs/card-pictures/screens/ask-permission-screen-card-picture'
import { CallScreenCardPicture } from '@/docs/card-pictures/screens/call-screen-card-picture'
import { CartScreenCardPicture } from '@/docs/card-pictures/screens/cart-screen-card-picture'
import { CheckEmailScreenCardPicture } from '@/docs/card-pictures/screens/check-email-screen-card-picture'
import { CheckoutScreenCardPicture } from '@/docs/card-pictures/screens/checkout-screen-card-picture'
import { ConversationScreenCardPicture } from '@/docs/card-pictures/screens/conversation-screen-card-picture'
import { DashboardScreenCardPicture } from '@/docs/card-pictures/screens/dashboard-screen-card-picture'
import { DeleteAccountScreenCardPicture } from '@/docs/card-pictures/screens/delete-account-screen-card-picture'
import { EditProfileScreenCardPicture } from '@/docs/card-pictures/screens/edit-profile-screen-card-picture'
import { EmailCodeScreenCardPicture } from '@/docs/card-pictures/screens/email-code-screen-card-picture'
import { FeedbackScreenCardPicture } from '@/docs/card-pictures/screens/feedback-screen-card-picture'
import { ForgotPasswordScreenCardPicture } from '@/docs/card-pictures/screens/forgot-password-screen-card-picture'
import { HelpScreenCardPicture } from '@/docs/card-pictures/screens/help-screen-card-picture'
import { IdentityCheckScreenCardPicture } from '@/docs/card-pictures/screens/identity-check-screen-card-picture'
import { InboxScreenCardPicture } from '@/docs/card-pictures/screens/inbox-screen-card-picture'
import { IncomingCallScreenCardPicture } from '@/docs/card-pictures/screens/incoming-call-screen-card-picture'
import { InviteScreenCardPicture } from '@/docs/card-pictures/screens/invite-screen-card-picture'
import { LegalScreenCardPicture } from '@/docs/card-pictures/screens/legal-screen-card-picture'
import { NewPasswordScreenCardPicture } from '@/docs/card-pictures/screens/new-password-screen-card-picture'
import { NotificationsScreenCardPicture } from '@/docs/card-pictures/screens/notifications-screen-card-picture'
import { OrderTrackingScreenCardPicture } from '@/docs/card-pictures/screens/order-tracking-screen-card-picture'
import { PaywallScreenCardPicture } from '@/docs/card-pictures/screens/paywall-screen-card-picture'
import { PrivacyChoicesScreenCardPicture } from '@/docs/card-pictures/screens/privacy-choices-screen-card-picture'
import { ProblemScreenCardPicture } from '@/docs/card-pictures/screens/problem-screen-card-picture'
import { ProfileScreenCardPicture } from '@/docs/card-pictures/screens/profile-screen-card-picture'
import { QuestionsScreenCardPicture } from '@/docs/card-pictures/screens/questions-screen-card-picture'
import { SearchScreenCardPicture } from '@/docs/card-pictures/screens/search-screen-card-picture'
import { SettingsScreenCardPicture } from '@/docs/card-pictures/screens/settings-screen-card-picture'
import { SignInScreenCardPicture } from '@/docs/card-pictures/screens/sign-in-screen-card-picture'
import { SignUpScreenCardPicture } from '@/docs/card-pictures/screens/sign-up-screen-card-picture'
import { SuccessScreenCardPicture } from '@/docs/card-pictures/screens/success-screen-card-picture'
import { TwoFactorScreenCardPicture } from '@/docs/card-pictures/screens/two-factor-screen-card-picture'
import { UnlockScreenCardPicture } from '@/docs/card-pictures/screens/unlock-screen-card-picture'
import { WelcomeScreenCardPicture } from '@/docs/card-pictures/screens/welcome-screen-card-picture'
import { WhatsNewScreenCardPicture } from '@/docs/card-pictures/screens/whats-new-screen-card-picture'
import { BillSplitterCardPicture } from '@/docs/card-pictures/shop/bill-splitter-card-picture'
import { BuyBarCardPicture } from '@/docs/card-pictures/shop/buy-bar-card-picture'
import { CouponFieldCardPicture } from '@/docs/card-pictures/shop/coupon-field-card-picture'
import { CouponWalletCardPicture } from '@/docs/card-pictures/shop/coupon-wallet-card-picture'
import { CreditCardCardPicture } from '@/docs/card-pictures/shop/credit-card-card-picture'
import { GiftCardCardPicture } from '@/docs/card-pictures/shop/gift-card-card-picture'
import { OrderSummaryCardPicture } from '@/docs/card-pictures/shop/order-summary-card-picture'
import { PayInPartsCardPicture } from '@/docs/card-pictures/shop/pay-in-parts-card-picture'
import { PlanComparisonCardPicture } from '@/docs/card-pictures/shop/plan-comparison-card-picture'
import { ProductOptionsCardPicture } from '@/docs/card-pictures/shop/product-options-card-picture'
import { ReturnItemsCardPicture } from '@/docs/card-pictures/shop/return-items-card-picture'
import { ReviewSummaryCardPicture } from '@/docs/card-pictures/shop/review-summary-card-picture'
import { SavedCardsCardPicture } from '@/docs/card-pictures/shop/saved-cards-card-picture'
import { SizeGuideCardPicture } from '@/docs/card-pictures/shop/size-guide-card-picture'
import { DialCardPicture } from '@/docs/card-pictures/sliders/dial-card-picture'
import { MoodSliderCardPicture } from '@/docs/card-pictures/sliders/mood-slider-card-picture'
import { PriceRangeCardPicture } from '@/docs/card-pictures/sliders/price-range-card-picture'
import { PriceTugCardPicture } from '@/docs/card-pictures/sliders/price-tug-card-picture'
import { RadioTunerCardPicture } from '@/docs/card-pictures/sliders/radio-tuner-card-picture'
import { SliderCardPicture } from '@/docs/card-pictures/sliders/slider-card-picture'
import { TapeMeasureCardPicture } from '@/docs/card-pictures/sliders/tape-measure-card-picture'
import { WheelPickerCardPicture } from '@/docs/card-pictures/sliders/wheel-picker-card-picture'
import { ThemeToggleCardPicture } from '@/docs/card-pictures/theme/theme-toggle-card-picture'
import { BadgeCardPicture } from '@/docs/card-pictures/words-and-labels/badge-card-picture'
import { BadgeLinkCardPicture } from '@/docs/card-pictures/words-and-labels/badge-link-card-picture'
import { CodeBlockCardPicture } from '@/docs/card-pictures/words-and-labels/code-block-card-picture'
import { CompareChangesCardPicture } from '@/docs/card-pictures/words-and-labels/compare-changes-card-picture'
import { DotCardPicture } from '@/docs/card-pictures/words-and-labels/dot-card-picture'
import { HighlightTextCardPicture } from '@/docs/card-pictures/words-and-labels/highlight-text-card-picture'
import { KbdCardPicture } from '@/docs/card-pictures/words-and-labels/kbd-card-picture'
import { MarkdownCardPicture } from '@/docs/card-pictures/words-and-labels/markdown-card-picture'
import { MarkerCardPicture } from '@/docs/card-pictures/words-and-labels/marker-card-picture'
import { RippleCodeSample } from '@/docs/card-pictures/words-and-labels/ripple-code-card-picture'
import { ShowMoreCardPicture } from '@/docs/card-pictures/words-and-labels/show-more-card-picture'
import { TagCardPicture } from '@/docs/card-pictures/words-and-labels/tag-card-picture'
import { TextLinkCardPicture } from '@/docs/card-pictures/words-and-labels/text-link-card-picture'
import type { CatalogueHref } from './component-groups'

export const catalogueCardPictures: Record<CatalogueHref, ComponentType> = {
  '/components/accordion': AccordionCardPicture,
  '/components/action-sheet': ActionSheetCardPicture,
  '/components/activity-feed': ActivityFeedCardPicture,
  '/components/activity-gauge': ActivityGaugeCardPicture,
  '/components/alert': AlertCardPicture,
  '/components/alert-dialog': AlertDialogCardPicture,
  '/components/app-bar': AppBarCardPicture,
  '/components/aspect-ratio': AspectRatioCardPicture,
  '/components/attachment': AttachmentCardPicture,
  '/components/avatar': AvatarCardPicture,
  '/components/background-pattern': BackgroundPatternCardPicture,
  '/components/badge': BadgeCardPicture,
  '/components/badge-link': BadgeLinkCardPicture,
  '/components/brand-icon': BrandIconCardPicture,
  '/components/breadcrumb': BreadcrumbCardPicture,
  '/components/text-link': TextLinkCardPicture,
  '/components/bubble': BubbleCardPicture,
  '/components/button': ButtonCardPicture,
  '/components/button-group': ButtonGroupCardPicture,
  '/components/calendar': CalendarCardPicture,
  '/components/card': CardCardPicture,
  '/components/profile-header': ProfileHeaderCardPicture,
  '/components/carousel': CarouselCardPicture,
  '/components/deep-carousel': DeepCarouselCardPicture,
  '/components/chart': ChartCardPicture,
  '/components/chat-input': ChatInputCardPicture,
  '/components/checkbox': CheckboxCardPicture,
  '/components/code-block': CodeBlockCardPicture,
  '/components/collapsible': CollapsibleCardPicture,
  '/components/color-picker': ColorPickerCardPicture,
  '/components/combobox': ComboboxCardPicture,
  '/components/command': CommandCardPicture,
  '/components/confetti': ConfettiCardPicture,
  '/components/confirm-slider': ConfirmSliderCardPicture,
  '/components/context-menu': ContextMenuCardPicture,
  '/components/copy-button': CopyButtonCardPicture,
  '/components/countdown': CountdownCardPicture,
  '/components/credit-card': CreditCardCardPicture,
  '/components/date-picker': DatePickerCardPicture,
  '/components/dialog': DialogCardPicture,
  '/components/direction': DirectionCardPicture,
  '/components/dot': DotCardPicture,
  '/components/dropdown-menu': DropdownMenuCardPicture,
  '/components/empty': EmptyCardPicture,
  '/components/entrance': EntranceCardPicture,
  '/components/feature-tour': FeatureTourCardPicture,
  '/components/featured-icon': FeaturedIconCardPicture,
  '/components/field': FieldCardPicture,
  '/components/file-icon': FileIconCardPicture,
  '/components/file-upload': FileUploadCardPicture,
  '/components/filter-bar': FilterBarCardPicture,
  '/components/flag': FlagCardPicture,
  '/components/flip-card': FlipCardCardPicture,
  '/components/markdown': MarkdownCardPicture,
  '/components/streaming-text': StreamingTextCardPicture,
  '/components/prompt-suggestions': PromptSuggestionsCardPicture,
  '/components/reply-actions': ReplyActionsCardPicture,
  '/components/typing-dots': TypingDotsCardPicture,
  '/components/reaction-picker': ReactionPickerCardPicture,
  '/components/swipe-reply': SwipeReplyCardPicture,
  '/components/mention-input': MentionInputCardPicture,
  '/components/dictation-button': DictationButtonCardPicture,
  '/components/link-preview': LinkPreviewCardPicture,
  '/components/mini-player': MiniPlayerCardPicture,
  '/components/audio-player': AudioPlayerCardPicture,
  '/components/lyrics': LyricsCardPicture,
  '/components/video-feed': VideoFeedCardPicture,
  '/components/flying-comments': FlyingCommentsCardPicture,
  '/components/double-tap-like': DoubleTapLikeCardPicture,
  '/components/photo-grid': PhotoGridCardPicture,
  '/components/code-scanner': CodeScannerCardPicture,
  '/components/camera-capture': CameraCaptureCardPicture,
  '/components/map-stops': MapStopsCardPicture,
  '/components/places-map': PlacesMapCardPicture,
  '/components/dot-globe': DotGlobeCardPicture,
  '/components/run-splits': RunSplitsCardPicture,
  '/components/poll': PollCardPicture,
  '/components/leaderboard': LeaderboardCardPicture,
  '/components/match-score': MatchScoreCardPicture,
  '/components/tournament-bracket': TournamentBracketCardPicture,
  '/components/kanban-board': KanbanBoardCardPicture,
  '/components/lesson-path': LessonPathCardPicture,
  '/components/price-range': PriceRangeCardPicture,
  '/components/trend-line': TrendLineCardPicture,
  '/components/funnel-chart': FunnelChartCardPicture,
  '/components/money-flow': MoneyFlowCardPicture,
  '/components/hundred-squares': HundredSquaresCardPicture,
  '/components/ranked-list': RankedListCardPicture,
  '/components/plan-comparison': PlanComparisonCardPicture,
  '/components/notification-stack': NotificationStackCardPicture,
  '/components/glass': GlassCardPicture,
  '/components/parallax-header': ParallaxHeaderCardPicture,
  '/components/moving-background': MovingBackgroundCardPicture,
  '/components/wave-progress': WaveProgressCardPicture,
  '/components/flying-progress': FlyingProgressCardPicture,
  '/components/shape-loader': ShapeLoaderCardPicture,
  '/components/split-button': SplitButtonCardPicture,
  '/components/keyboard-form': KeyboardFormCardPicture,
  '/components/number-field': NumberFieldCardPicture,
  '/components/money-field': MoneyFieldCardPicture,
  '/components/phone-field': PhoneFieldCardPicture,
  '/components/multi-select': MultiSelectCardPicture,
  '/components/time-picker': TimePickerCardPicture,
  '/components/editable-text': EditableTextCardPicture,
  '/components/highlight-text': HighlightTextCardPicture,
  '/components/loading-cover': LoadingCoverCardPicture,
  '/components/detail-list': DetailListCardPicture,
  '/components/compare-changes': CompareChangesCardPicture,
  '/components/event-calendar': EventCalendarCardPicture,
  '/components/project-timeline': ProjectTimelineCardPicture,
  '/components/address-search': AddressSearchCardPicture,
  '/components/coupon-field': CouponFieldCardPicture,
  '/components/saved-cards': SavedCardsCardPicture,
  '/components/buy-bar': BuyBarCardPicture,
  '/components/address-book': AddressBookCardPicture,
  '/components/coupon-wallet': CouponWalletCardPicture,
  '/components/return-items': ReturnItemsCardPicture,
  '/components/gift-card': GiftCardCardPicture,
  '/components/order-summary': OrderSummaryCardPicture,
  '/components/pay-in-parts': PayInPartsCardPicture,
  '/components/heat-map': HeatMapCardPicture,
  '/components/candlestick-chart': CandlestickChartCardPicture,
  '/components/grouped-bars': GroupedBarsCardPicture,
  '/components/file-browser': FileBrowserCardPicture,
  '/components/signed-in-devices': SignedInDevicesCardPicture,
  '/components/comment-thread': CommentThreadCardPicture,
  '/components/document-viewer': DocumentViewerCardPicture,
  '/components/chip-group': ChipGroupCardPicture,
  '/components/bubble-choice': BubbleChoiceCardPicture,
  '/components/stacked-meter': StackedMeterCardPicture,
  '/components/picture': PictureCardPicture,
  '/components/sortable-grid': SortableGridCardPicture,
  '/components/video-trimmer': VideoTrimmerCardPicture,
  '/components/time-slots': TimeSlotsCardPicture,
  '/components/weekly-hours': WeeklyHoursCardPicture,
  '/components/repeat-picker': RepeatPickerCardPicture,
  '/components/guest-picker': GuestPickerCardPicture,
  '/components/month-picker': MonthPickerCardPicture,
  '/components/language-picker': LanguagePickerCardPicture,
  '/components/floating-toolbar': FloatingToolbarCardPicture,
  '/components/morph-button': MorphButtonCardPicture,
  '/components/floating-bubble': FloatingBubbleCardPicture,
  '/components/add-to-calendar': AddToCalendarCardPicture,
  '/components/glow-border': GlowBorderCardPicture,
  '/components/tilt-card': TiltCardCardPicture,
  '/components/rotating-words': RotatingWordsCardPicture,
  '/components/scroll-fade': ScrollFadeCardPicture,
  '/components/scroll-progress': ScrollProgressCardPicture,
  '/components/split-view': SplitViewCardPicture,
  '/components/notifications-screen': NotificationsScreenCardPicture,
  '/components/privacy-choices-screen': PrivacyChoicesScreenCardPicture,
  '/components/two-factor-screen': TwoFactorScreenCardPicture,
  '/components/gauge': GaugeCardPicture,
  '/components/live-chart': LiveChartCardPicture,
  '/components/scatter-chart': ScatterChartCardPicture,
  '/components/bars-with-line': BarsWithLineCardPicture,
  '/components/waterfall-chart': WaterfallChartCardPicture,
  '/components/goal-bar': GoalBarCardPicture,
  '/components/treemap': TreemapCardPicture,
  '/components/product-options': ProductOptionsCardPicture,
  '/components/size-guide': SizeGuideCardPicture,
  '/components/review-summary': ReviewSummaryCardPicture,
  '/components/model-selector': ModelSelectorCardPicture,
  '/components/flashcards': FlashcardsCardPicture,
  '/components/interval-timer': IntervalTimerCardPicture,
  '/components/frozen-card': FrozenCardCardPicture,
  '/components/shredder': ShredderCardPicture,
  '/components/turning-medal': TurningMedalCardPicture,
  '/components/location-picker': LocationPickerCardPicture,
  '/components/section-list': SectionListCardPicture,
  '/components/pill-pack': PillPackCardPicture,
  '/components/body-map': BodyMapCardPicture,
  '/components/radio-tuner': RadioTunerCardPicture,
  '/components/floor-plan': FloorPlanCardPicture,
  '/components/breath-pacer': BreathPacerCardPicture,
  '/components/candle-timer': CandleTimerCardPicture,
  '/components/waiting-shutter': WaitingShutterCardPicture,
  '/components/developing-photo': DevelopingPhotoCardPicture,
  '/components/sticker-peel': StickerPeelCardPicture,
  '/components/choice-card': ChoiceCardCardPicture,
  '/components/password-field': PasswordFieldCardPicture,
  '/components/cascade-picker': CascadePickerCardPicture,
  '/components/category-tree': CategoryTreeCardPicture,
  '/components/emoji-picker': EmojiPickerCardPicture,
  '/components/week-strip': WeekStripCardPicture,
  '/components/image-cropper': ImageCropperCardPicture,
  '/components/story-viewer': StoryViewerCardPicture,
  '/components/masonry': MasonryCardPicture,
  '/components/expanding-card': ExpandingCardCardPicture,
  '/components/share-sheet': ShareSheetCardPicture,
  '/components/selection-bar': SelectionBarCardPicture,
  '/components/reorder-list': ReorderListCardPicture,
  '/components/drop-to-add': DropToAddCardPicture,
  '/components/streak-map': StreakMapCardPicture,
  '/components/day-agenda': DayAgendaCardPicture,
  '/components/task-to-hour': TaskToHourCardPicture,
  '/components/tape-measure': TapeMeasureCardPicture,
  '/components/day-ring': DayRingCardPicture,
  '/components/seat-map': SeatMapCardPicture,
  '/components/thumb-menu': ThumbMenuCardPicture,
  '/components/offline-outbox': OfflineOutboxCardPicture,
  '/components/download-list': DownloadListCardPicture,
  '/components/rate-app': RateAppCardPicture,
  '/components/permission-preview': PermissionPreviewCardPicture,
  '/components/sort-deck': SortDeckCardPicture,
  '/components/toss-bin': TossBinCardPicture,
  '/components/receipt-printer': ReceiptPrinterCardPicture,
  '/components/photo-pile': PhotoPileCardPicture,
  '/components/journey-line': JourneyLineCardPicture,
  '/components/voice-note': VoiceNoteCardPicture,
  '/components/memory-shelf': MemoryShelfCardPicture,
  '/components/dial': DialCardPicture,
  '/components/shutter-wheel': ShutterWheelCardPicture,
  '/components/mood-slider': MoodSliderCardPicture,
  '/components/bill-splitter': BillSplitterCardPicture,
  '/components/time-zone-ribbon': TimeZoneRibbonCardPicture,
  '/components/price-tug': PriceTugCardPicture,
  '/components/weighing-scale': WeighingScaleCardPicture,
  '/components/teleprompter': TeleprompterCardPicture,
  '/components/moon-dial': MoonDialCardPicture,
  '/components/undo-button': UndoButtonCardPicture,
  '/components/live-pill': LivePillCardPicture,
  '/components/card-wallet': CardWalletCardPicture,
  '/components/tear-ticket': TearTicketCardPicture,
  '/components/passport-stamps': PassportStampsCardPicture,
  '/components/scratch-card': ScratchCardCardPicture,
  '/components/envelope': EnvelopeCardPicture,
  '/components/habit-garden': HabitGardenCardPicture,
  '/components/peek': PeekCardPicture,
  '/components/savings-jar': SavingsJarCardPicture,
  '/components/sun-path': SunPathCardPicture,
  '/components/tide-chart': TideChartCardPicture,
  '/components/punch-card': PunchCardCardPicture,
  '/components/departure-board': DepartureBoardCardPicture,
  '/components/approval-card': ApprovalCardCardPicture,
  '/components/thinking-trail': ThinkingTrailCardPicture,
  '/components/voice-orb': VoiceOrbCardPicture,
  '/components/one-line': OneLineCardPicture,
  '/components/sand-plate': SandPlateCardPicture,
  '/components/compass-field': CompassFieldCardPicture,
  '/components/flock': FlockCardPicture,
  '/components/mercury': MercuryCardPicture,
  '/components/eclipse': EclipseCardPicture,
  '/components/folded-paper': FoldedPaperCardPicture,
  '/components/listener': ListenerCardPicture,
  '/components/source-peek': SourcePeekCardPicture,
  '/components/confidence-text': ConfidenceTextCardPicture,
  '/components/floating-button': FloatingButtonCardPicture,
  '/components/form': FormCardPicture,
  '/components/gradient-picker': GradientPickerCardPicture,
  '/components/header-navigation': HeaderNavigationCardPicture,
  '/components/hint': HintCardPicture,
  '/components/hover-card': HoverCardCardPicture,
  '/components/icon': IconCardPicture,
  '/components/illustrations': IllustrationCardPicture,
  '/components/image-comparison': ImageComparisonCardPicture,
  '/components/image-picker': ImagePickerCardPicture,
  '/components/image-viewer': ImageViewerCardPicture,
  '/components/index-bar': IndexBarCardPicture,
  '/components/inline-cta': InlineCtaCardPicture,
  '/components/input-group': InputGroupCardPicture,
  '/components/input-otp': InputOtpCardPicture,
  '/components/item': ItemCardPicture,
  '/components/kbd': KbdCardPicture,
  '/components/label': LabelCardPicture,
  '/components/list-footer': ListFooterCardPicture,
  '/components/marker': MarkerCardPicture,
  '/components/marquee': MarqueeCardPicture,
  '/components/masked-field': MaskedFieldCardPicture,
  '/components/menu-button': MenuButtonCardPicture,
  '/components/menubar': MenubarCardPicture,
  '/components/message': MessageCardPicture,
  '/components/message-scroller': MessageScrollerCardPicture,
  '/components/metric': MetricCardPicture,
  '/components/mobile-app-store-buttons': MobileAppStoreButtonCardPicture,
  '/components/native-select': NativeSelectCardPicture,
  '/components/nav-bar': NavBarCardPicture,
  '/components/navigation-menu': NavigationMenuCardPicture,
  '/components/notice-bar': NoticeBarCardPicture,
  '/components/number-keypad': NumberKeypadCardPicture,
  '/components/number-ticker': NumberTickerCardPicture,
  '/components/page-header': PageHeaderCardPicture,
  '/components/pagination': PaginationCardPicture,
  '/components/pie-chart': PieChartCardPicture,
  '/components/play-button': PlayButtonCardPicture,
  '/components/popover': PopoverCardPicture,
  '/components/progress': ProgressCardPicture,
  '/components/progress-steps': ProgressStepsCardPicture,
  '/components/pull-to-refresh': PullToRefreshCardPicture,
  '/components/qr-code': QrCodeCardPicture,
  '/components/ripple-code': RippleCodeSample,
  '/components/questionnaire': QuestionnaireCardPicture,
  '/components/radar-chart': RadarChartCardPicture,
  '/components/radio-group': RadioGroupCardPicture,
  '/components/rating': RatingCardPicture,
  '/components/resizable': ResizableCardPicture,
  '/components/scroll-area': ScrollAreaCardPicture,
  '/components/search-bar': SearchBarCardPicture,
  '/components/section-footer': SectionFooterCardPicture,
  '/components/section-header': SectionHeaderCardPicture,
  '/components/select': SelectCardPicture,
  '/components/separator': SeparatorCardPicture,
  '/components/sheet': SheetCardPicture,
  '/components/step-tray': StepTrayCardPicture,
  '/components/show-more': ShowMoreCardPicture,
  '/components/shimmer-text': ShimmerTextCardPicture,
  '/components/sidebar': SidebarCardPicture,
  '/components/account-switcher': AccountSwitcherCardPicture,
  '/components/sign-in-screen': SignInScreenCardPicture,
  '/components/sign-up-screen': SignUpScreenCardPicture,
  '/components/forgot-password-screen': ForgotPasswordScreenCardPicture,
  '/components/email-code-screen': EmailCodeScreenCardPicture,
  '/components/new-password-screen': NewPasswordScreenCardPicture,
  '/components/check-email-screen': CheckEmailScreenCardPicture,
  '/components/unlock-screen': UnlockScreenCardPicture,
  '/components/paywall-screen': PaywallScreenCardPicture,
  '/components/whats-new-screen': WhatsNewScreenCardPicture,
  '/components/article-screen': ArticleScreenCardPicture,
  '/components/help-screen': HelpScreenCardPicture,
  '/components/legal-screen': LegalScreenCardPicture,
  '/components/delete-account-screen': DeleteAccountScreenCardPicture,
  '/components/welcome-screen': WelcomeScreenCardPicture,
  '/components/questions-screen': QuestionsScreenCardPicture,
  '/components/ask-permission-screen': AskPermissionScreenCardPicture,
  '/components/settings-screen': SettingsScreenCardPicture,
  '/components/profile-screen': ProfileScreenCardPicture,
  '/components/edit-profile-screen': EditProfileScreenCardPicture,
  '/components/invite-screen': InviteScreenCardPicture,
  '/components/feedback-screen': FeedbackScreenCardPicture,
  '/components/identity-check-screen': IdentityCheckScreenCardPicture,
  '/components/dashboard-screen': DashboardScreenCardPicture,
  '/components/search-screen': SearchScreenCardPicture,
  '/components/inbox-screen': InboxScreenCardPicture,
  '/components/conversation-screen': ConversationScreenCardPicture,
  '/components/incoming-call-screen': IncomingCallScreenCardPicture,
  '/components/call-screen': CallScreenCardPicture,
  '/components/cart-screen': CartScreenCardPicture,
  '/components/checkout-screen': CheckoutScreenCardPicture,
  '/components/order-tracking-screen': OrderTrackingScreenCardPicture,
  '/components/success-screen': SuccessScreenCardPicture,
  '/components/problem-screen': ProblemScreenCardPicture,
  '/components/signature-pad': SignaturePadCardPicture,
  '/components/skeleton': SkeletonCardPicture,
  '/components/slider': SliderCardPicture,
  '/components/social-button': SocialButtonCardPicture,
  '/components/data-table': DataTableCardPicture,
  '/components/speed-dial': SpeedDialCardPicture,
  '/components/spinner': SpinnerCardPicture,
  '/components/stepper': StepperCardPicture,
  '/components/swipe-action': SwipeActionCardPicture,
  '/components/switch': SwitchCardPicture,
  '/components/tab-bar': TabBarCardPicture,
  '/components/table': TableCardPicture,
  '/components/tabs': TabsCardPicture,
  '/components/tag': TagCardPicture,
  '/components/tags-input': TagsInputCardPicture,
  '/components/text-editors': TextEditorsCardPicture,
  '/components/text-field': TextFieldCardPicture,
  '/components/textarea': TextareaCardPicture,
  '/components/theme-toggle': ThemeToggleCardPicture,
  '/components/timeline': TimelineCardPicture,
  '/components/toast': ToastCardPicture,
  '/components/toggle': ToggleCardPicture,
  '/components/toggle-group': ToggleGroupCardPicture,
  '/components/tooltip': TooltipCardPicture,
  '/components/trace': TraceCardPicture,
  '/components/tree-view': TreeViewCardPicture,
  '/components/typewriter': TypewriterCardPicture,
  '/components/utility-buttons': UtilityButtonsCardPicture,
  '/components/video-player': VideoPlayerCardPicture,
  '/components/wheel-picker': WheelPickerCardPicture,
}
