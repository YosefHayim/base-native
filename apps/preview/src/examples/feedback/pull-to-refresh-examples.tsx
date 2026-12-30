import { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  type PullCues,
  type PullStatus,
  PullToRefresh,
} from 'touchmade/pull-to-refresh'
import copy from '@/copy/pull-to-refresh.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

installThemeColors()

interface PullExample {
  api: string
  name: string
  phase: PullStatus
}

const PULL_CUES: PullCues = {
  pullingCue: copy.pullingCue,
  readyCue: copy.readyCue,
  refreshingCue: copy.refreshingCue,
  doneCue: copy.doneCue,
}

const PULL_EXAMPLES: readonly PullExample[] = [
  { api: copy.idleApi, name: copy.idleName, phase: 'idle' },
  { api: copy.readyApi, name: copy.readyName, phase: 'ready' },
  {
    api: copy.refreshingApi,
    name: copy.refreshingName,
    phase: 'refreshing',
  },
]

const FEED_LINES: readonly string[] = [
  copy.firstLine,
  copy.secondLine,
  copy.thirdLine,
]

function showFeedLine(line: string) {
  return (
    <Text key={line} style={styles.line}>
      {line}
    </Text>
  )
}

function PullFeed() {
  return <View style={styles.feed}>{FEED_LINES.map(showFeedLine)}</View>
}

function showPullExample(example: PullExample) {
  return (
    <ExampleCase
      key={example.phase}
      api={example.api}
      name={example.name}
      span="third"
    >
      <PullToRefresh cues={PULL_CUES} entrance="none" status={example.phase}>
        <PullFeed />
      </PullToRefresh>
    </ExampleCase>
  )
}

export function PullToRefreshExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.phasesNote} title={copy.phasesTitle}>
        {PULL_EXAMPLES.map(showPullExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  feed: {
    paddingHorizontal: design.buttonPaddingHorizontal,
  },
  line: {
    color: design.foreground,
    fontSize: design.bodySize,
    paddingVertical: design.captionGap,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
})
