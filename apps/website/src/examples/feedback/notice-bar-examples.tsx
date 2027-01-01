import { useEffect } from 'react'
import { StyleSheet } from 'react-native'
import type { IconName } from 'touchmade/icon'
import { NoticeBar, type NoticeVariant } from 'touchmade/notice-bar'
import copy from '@/copy/notice-bar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

installThemeColors()

interface NoticeBoardWords {
  api: string
  message: string
  name: string
}

interface NoticeBoardCase {
  closeLabel: string | null
  icon: IconName
  id: string
  isScrollLane: boolean
  tone: NoticeVariant
  words: NoticeBoardWords
}

const NOTICE_EXAMPLES: readonly NoticeBoardCase[] = [
  {
    closeLabel: null,
    icon: 'info',
    id: 'neutral',
    isScrollLane: false,
    tone: 'default',
    words: {
      api: copy.neutralApi,
      message: copy.neutralMessage,
      name: copy.neutral,
    },
  },
  {
    closeLabel: null,
    icon: 'info',
    id: 'guide',
    isScrollLane: false,
    tone: 'info',
    words: {
      api: copy.guideApi,
      message: copy.guideMessage,
      name: copy.guide,
    },
  },
  {
    closeLabel: null,
    icon: 'check',
    id: 'success',
    isScrollLane: false,
    tone: 'success',
    words: {
      api: copy.successApi,
      message: copy.successMessage,
      name: copy.success,
    },
  },
  {
    closeLabel: copy.closeLabel,
    icon: 'warning',
    id: 'warning',
    isScrollLane: false,
    tone: 'warning',
    words: {
      api: copy.warningApi,
      message: copy.warningMessage,
      name: copy.warning,
    },
  },
  {
    closeLabel: null,
    icon: 'warning',
    id: 'danger',
    isScrollLane: false,
    tone: 'destructive',
    words: {
      api: copy.dangerApi,
      message: copy.dangerMessage,
      name: copy.danger,
    },
  },
  {
    closeLabel: null,
    icon: 'info',
    id: 'scrolling',
    isScrollLane: true,
    tone: 'info',
    words: {
      api: copy.scrollingApi,
      message: copy.scrollingMessage,
      name: copy.scrolling,
    },
  },
]

const SCROLL_WINDOW_WIDTH = 520

const styles = StyleSheet.create({
  fill: {
    alignSelf: 'stretch',
    width: '100%',
  },
  scrollWindow: {
    alignSelf: 'stretch',
    maxWidth: SCROLL_WINDOW_WIDTH,
    width: '100%',
  },
})

function pickNoticeSpan(isScrollLane: boolean): 'half' | 'full' {
  if (isScrollLane) {
    return 'full'
  }

  return 'half'
}

function pickNoticeStyle(isScrollLane: boolean) {
  if (isScrollLane) {
    return styles.scrollWindow
  }

  return styles.fill
}

function showNoticeExample(example: NoticeBoardCase) {
  const isScrollLane = example.isScrollLane
  const span = pickNoticeSpan(isScrollLane)
  const noticeStyle = pickNoticeStyle(isScrollLane)

  return (
    <ExampleCase
      key={example.id}
      api={example.words.api}
      name={example.words.name}
      span={span}
    >
      <NoticeBar
        closeLabel={example.closeLabel}
        entrance="none"
        icon={example.icon}
        message={example.words.message}
        style={noticeStyle}
        variant={example.tone}
      />
    </ExampleCase>
  )
}

export function NoticeBarExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.tonesNote} title={copy.tonesTitle}>
        {NOTICE_EXAMPLES.map(showNoticeExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}
