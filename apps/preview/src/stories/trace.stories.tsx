import type { Meta, StoryObj } from '@storybook/react-native'
import { theme } from 'base-native/theme'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from 'base-native/trace'
import { StyleSheet } from 'react-native'

import copy from '@/copy/trace.json'

const TRACE_SAMPLES = [
  { id: 'running', status: 'running', title: copy.runningTitle },
  { id: 'error', status: 'error', title: copy.errorTitle },
  { id: 'pending', status: 'pending', title: copy.pendingTitle },
] as const

const looks = StyleSheet.create({
  trace: {
    alignSelf: 'stretch',
    maxWidth: theme.dialogMaxWidth,
  },
})

function showTraceSample(sample: (typeof TRACE_SAMPLES)[number]) {
  return (
    <TraceLine key={sample.id} status={sample.status}>
      <TraceIcon>{copy.stepMark}</TraceIcon>
      <TraceTitle>{sample.title}</TraceTitle>
    </TraceLine>
  )
}

function TraceStory() {
  return (
    <Trace style={looks.trace}>
      {TRACE_SAMPLES.map(showTraceSample)}

      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>{copy.stepMark}</TraceIcon>
            <TraceTitle>{copy.foldedTitle}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>

        <TraceCollapsibleContent>
          <TraceDescription>{copy.foldedNote}</TraceDescription>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}

const meta = {
  title: 'Trace',
  component: TraceStory,
} satisfies Meta<typeof TraceStory>

export default meta

type Story = StoryObj<typeof meta>

export const Steps: Story = {}
