import { type ComponentType, lazy } from 'react'

import type { CatalogueHref } from '@/docs/catalogue'

export interface ReviewedControl {
  number: string
  href: CatalogueHref
  Showcase: ComponentType
}

export interface ReviewedGroup {
  id: string
  title: string
  controls: readonly ReviewedControl[]
}

const MarkdownShowcase = lazy(async function loadMarkdown() {
  const page = await import('@/pages/markdown-showcase')

  return { default: page.MarkdownShowcase }
})

const StreamingTextShowcase = lazy(async function loadStreamingText() {
  const page = await import('@/pages/streaming-text-showcase')

  return { default: page.StreamingTextShowcase }
})

const PromptSuggestionsShowcase = lazy(async function loadPromptSuggestions() {
  const page = await import('@/pages/prompt-suggestions-showcase')

  return { default: page.PromptSuggestionsShowcase }
})

const ReplyActionsShowcase = lazy(async function loadReplyActions() {
  const page = await import('@/pages/reply-actions-showcase')

  return { default: page.ReplyActionsShowcase }
})

const TypingDotsShowcase = lazy(async function loadTypingDots() {
  const page = await import('@/pages/typing-dots-showcase')

  return { default: page.TypingDotsShowcase }
})

const ReactionPickerShowcase = lazy(async function loadReactionPicker() {
  const page = await import('@/pages/reaction-picker-showcase')

  return { default: page.ReactionPickerShowcase }
})

const SwipeReplyShowcase = lazy(async function loadSwipeReply() {
  const page = await import('@/pages/swipe-reply-showcase')

  return { default: page.SwipeReplyShowcase }
})

const MentionInputShowcase = lazy(async function loadMentionInput() {
  const page = await import('@/pages/mention-input-showcase')

  return { default: page.MentionInputShowcase }
})

const DictationButtonShowcase = lazy(async function loadDictationButton() {
  const page = await import('@/pages/dictation-button-showcase')

  return { default: page.DictationButtonShowcase }
})

const LinkPreviewShowcase = lazy(async function loadLinkPreview() {
  const page = await import('@/pages/link-preview-showcase')

  return { default: page.LinkPreviewShowcase }
})

const MiniPlayerShowcase = lazy(async function loadMiniPlayer() {
  const page = await import('@/pages/mini-player-showcase')

  return { default: page.MiniPlayerShowcase }
})

const AudioPlayerShowcase = lazy(async function loadAudioPlayer() {
  const page = await import('@/pages/audio-player-showcase')

  return { default: page.AudioPlayerShowcase }
})

const LyricsShowcase = lazy(async function loadLyrics() {
  const page = await import('@/pages/lyrics-showcase')

  return { default: page.LyricsShowcase }
})

const VideoFeedShowcase = lazy(async function loadVideoFeed() {
  const page = await import('@/pages/video-feed-showcase')

  return { default: page.VideoFeedShowcase }
})

const DoubleTapLikeShowcase = lazy(async function loadDoubleTapLike() {
  const page = await import('@/pages/double-tap-like-showcase')

  return { default: page.DoubleTapLikeShowcase }
})

const PhotoGridShowcase = lazy(async function loadPhotoGrid() {
  const page = await import('@/pages/photo-grid-showcase')

  return { default: page.PhotoGridShowcase }
})

const CodeScannerShowcase = lazy(async function loadCodeScanner() {
  const page = await import('@/pages/code-scanner-showcase')

  return { default: page.CodeScannerShowcase }
})

const CameraCaptureShowcase = lazy(async function loadCameraCapture() {
  const page = await import('@/pages/camera-capture-showcase')

  return { default: page.CameraCaptureShowcase }
})

const MapStopsShowcase = lazy(async function loadMapStops() {
  const page = await import('@/pages/map-stops-showcase')

  return { default: page.MapStopsShowcase }
})

const RunSplitsShowcase = lazy(async function loadRunSplits() {
  const page = await import('@/pages/run-splits-showcase')

  return { default: page.RunSplitsShowcase }
})

const PollShowcase = lazy(async function loadPoll() {
  const page = await import('@/pages/poll-showcase')

  return { default: page.PollShowcase }
})

const LeaderboardShowcase = lazy(async function loadLeaderboard() {
  const page = await import('@/pages/leaderboard-showcase')

  return { default: page.LeaderboardShowcase }
})

const KanbanBoardShowcase = lazy(async function loadKanbanBoard() {
  const page = await import('@/pages/kanban-board-showcase')

  return { default: page.KanbanBoardShowcase }
})

const LessonPathShowcase = lazy(async function loadLessonPath() {
  const page = await import('@/pages/lesson-path-showcase')

  return { default: page.LessonPathShowcase }
})

const PriceRangeShowcase = lazy(async function loadPriceRange() {
  const page = await import('@/pages/price-range-showcase')

  return { default: page.PriceRangeShowcase }
})

const TrendLineShowcase = lazy(async function loadTrendLine() {
  const page = await import('@/pages/trend-line-showcase')

  return { default: page.TrendLineShowcase }
})

const FunnelChartShowcase = lazy(async function loadFunnelChart() {
  const page = await import('@/pages/funnel-chart-showcase')

  return { default: page.FunnelChartShowcase }
})

const PlanComparisonShowcase = lazy(async function loadPlanComparison() {
  const page = await import('@/pages/plan-comparison-showcase')

  return { default: page.PlanComparisonShowcase }
})

const NotificationStackShowcase = lazy(async function loadNotificationStack() {
  const page = await import('@/pages/notification-stack-showcase')

  return { default: page.NotificationStackShowcase }
})

const GlassShowcase = lazy(async function loadGlass() {
  const page = await import('@/pages/glass-showcase')

  return { default: page.GlassShowcase }
})

const ParallaxHeaderShowcase = lazy(async function loadParallaxHeader() {
  const page = await import('@/pages/parallax-header-showcase')

  return { default: page.ParallaxHeaderShowcase }
})

const MovingBackgroundShowcase = lazy(async function loadMovingBackground() {
  const page = await import('@/pages/moving-background-showcase')

  return { default: page.MovingBackgroundShowcase }
})

const WaveProgressShowcase = lazy(async function loadWaveProgress() {
  const page = await import('@/pages/wave-progress-showcase')

  return { default: page.WaveProgressShowcase }
})

const ShapeLoaderShowcase = lazy(async function loadShapeLoader() {
  const page = await import('@/pages/shape-loader-showcase')

  return { default: page.ShapeLoaderShowcase }
})

const SplitButtonShowcase = lazy(async function loadSplitButton() {
  const page = await import('@/pages/split-button-showcase')

  return { default: page.SplitButtonShowcase }
})

export const reviewedGroups: readonly ReviewedGroup[] = [
  {
    id: 'ai-answers',
    title: 'AI answers',
    controls: [
      {
        number: '21',
        href: '/components/markdown',
        Showcase: MarkdownShowcase,
      },
      {
        number: '22',
        href: '/components/streaming-text',
        Showcase: StreamingTextShowcase,
      },
      {
        number: '23',
        href: '/components/prompt-suggestions',
        Showcase: PromptSuggestionsShowcase,
      },
      {
        number: '24',
        href: '/components/reply-actions',
        Showcase: ReplyActionsShowcase,
      },
    ],
  },
  {
    id: 'chat',
    title: 'Chat',
    controls: [
      {
        number: '25',
        href: '/components/typing-dots',
        Showcase: TypingDotsShowcase,
      },
      {
        number: '26',
        href: '/components/reaction-picker',
        Showcase: ReactionPickerShowcase,
      },
      {
        number: '27',
        href: '/components/swipe-reply',
        Showcase: SwipeReplyShowcase,
      },
      {
        number: '28',
        href: '/components/mention-input',
        Showcase: MentionInputShowcase,
      },
      {
        number: '29',
        href: '/components/dictation-button',
        Showcase: DictationButtonShowcase,
      },
      {
        number: '30',
        href: '/components/link-preview',
        Showcase: LinkPreviewShowcase,
      },
    ],
  },
  {
    id: 'media',
    title: 'Media',
    controls: [
      {
        number: '31',
        href: '/components/mini-player',
        Showcase: MiniPlayerShowcase,
      },
      {
        number: '32',
        href: '/components/audio-player',
        Showcase: AudioPlayerShowcase,
      },
      { number: '33', href: '/components/lyrics', Showcase: LyricsShowcase },
      {
        number: '34',
        href: '/components/video-feed',
        Showcase: VideoFeedShowcase,
      },
      {
        number: '35',
        href: '/components/double-tap-like',
        Showcase: DoubleTapLikeShowcase,
      },
      {
        number: '36',
        href: '/components/code-scanner',
        Showcase: CodeScannerShowcase,
      },
      {
        number: '37',
        href: '/components/camera-capture',
        Showcase: CameraCaptureShowcase,
      },
      {
        number: '38, 39',
        href: '/components/photo-grid',
        Showcase: PhotoGridShowcase,
      },
    ],
  },
  {
    id: 'together',
    title: 'Together and play',
    controls: [
      { number: '40', href: '/components/poll', Showcase: PollShowcase },
      {
        number: '41',
        href: '/components/leaderboard',
        Showcase: LeaderboardShowcase,
      },
      {
        number: '42',
        href: '/components/kanban-board',
        Showcase: KanbanBoardShowcase,
      },
      {
        number: '43',
        href: '/components/lesson-path',
        Showcase: LessonPathShowcase,
      },
    ],
  },
  {
    id: 'data',
    title: 'Data',
    controls: [
      {
        number: '44',
        href: '/components/run-splits',
        Showcase: RunSplitsShowcase,
      },
      {
        number: '45',
        href: '/components/price-range',
        Showcase: PriceRangeShowcase,
      },
      {
        number: '46',
        href: '/components/map-stops',
        Showcase: MapStopsShowcase,
      },
      {
        number: '47',
        href: '/components/notification-stack',
        Showcase: NotificationStackShowcase,
      },
      {
        number: '48',
        href: '/components/trend-line',
        Showcase: TrendLineShowcase,
      },
      {
        number: '49',
        href: '/components/funnel-chart',
        Showcase: FunnelChartShowcase,
      },
      {
        number: '50',
        href: '/components/plan-comparison',
        Showcase: PlanComparisonShowcase,
      },
    ],
  },
  {
    id: 'look',
    title: 'Look',
    controls: [
      { number: '51', href: '/components/glass', Showcase: GlassShowcase },
      {
        number: '52',
        href: '/components/parallax-header',
        Showcase: ParallaxHeaderShowcase,
      },
      {
        number: '53',
        href: '/components/moving-background',
        Showcase: MovingBackgroundShowcase,
      },
      {
        number: '54',
        href: '/components/wave-progress',
        Showcase: WaveProgressShowcase,
      },
      {
        number: '54',
        href: '/components/shape-loader',
        Showcase: ShapeLoaderShowcase,
      },
      {
        number: '55',
        href: '/components/split-button',
        Showcase: SplitButtonShowcase,
      },
    ],
  },
]
