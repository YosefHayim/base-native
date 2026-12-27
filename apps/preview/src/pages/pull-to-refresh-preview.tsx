import { design } from 'base-native/design'
import {
  type PullCues,
  type PullStatus,
  PullToRefresh,
} from 'base-native/pull-to-refresh'
import { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/pull-to-refresh.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

interface PullSample {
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

const PULL_SAMPLES: readonly PullSample[] = [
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
    <Text key={line} style={looks.line}>
      {line}
    </Text>
  )
}

function PullFeed() {
  return <View style={looks.feed}>{FEED_LINES.map(showFeedLine)}</View>
}

function showPullSample(sample: PullSample) {
  return (
    <SampleCase
      key={sample.phase}
      api={sample.api}
      name={sample.name}
      span="third"
    >
      <PullToRefresh cues={PULL_CUES} entrance="none" status={sample.phase}>
        <PullFeed />
      </PullToRefresh>
    </SampleCase>
  )
}

export function PullToRefreshPreview() {
  useEffect(installThemeColors, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.phasesNote} title={copy.phasesTitle}>
        {PULL_SAMPLES.map(showPullSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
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
