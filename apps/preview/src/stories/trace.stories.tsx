import type { Meta, StoryObj } from '@storybook/react-native'
import { design } from 'base-native/design'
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
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/trace.json'

const FRAME_HEIGHT = 400
const PLACED_MARGIN = 12
const PLACED_GAP = 40

const TRACE_SAMPLES = [
  { id: 'running', status: 'running', title: copy.runningTitle },
  { id: 'error', status: 'error', title: copy.errorTitle },
  { id: 'pending', status: 'pending', title: copy.pendingTitle },
] as const

const looks = StyleSheet.create({
  trace: {
    alignSelf: 'stretch',
    maxWidth: design.dialogMaxWidth,
  },
  frame: {
    height: FRAME_HEIGHT,
  },
  placed: {
    flex: 1,
    gap: PLACED_GAP,
    margin: PLACED_MARGIN,
    width: 'auto',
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

function PlacedTraceStory() {
  return (
    <View style={looks.frame} testID="trace-frame">
      <Trace style={looks.placed}>
        <TraceTitle>{copy.runningTitle}</TraceTitle>
        <TraceTitle>{copy.errorTitle}</TraceTitle>
      </Trace>
    </View>
  )
}

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function checkTracePlacement({ canvas }: PlayStep) {
  const frame = canvas.getByTestId('trace-frame')
  const trace = frame.firstElementChild
  const firstTitle = canvas.getByText(copy.runningTitle)
  const secondTitle = canvas.getByText(copy.errorTitle)

  if (trace == null) {
    throw new Error('trace missing')
  }

  await waitFor(function expectFilledFrameInsideOneMargin() {
    const frameBox = frame.getBoundingClientRect()
    const traceBox = trace.getBoundingClientRect()
    const firstBox = firstTitle.getBoundingClientRect()
    const secondBox = secondTitle.getBoundingClientRect()

    expect(traceBox.top - frameBox.top).toBe(PLACED_MARGIN)
    expect(traceBox.height).toBe(FRAME_HEIGHT - PLACED_MARGIN * 2)
    expect(firstBox.top).toBe(traceBox.top)
    expect(secondBox.top - firstBox.bottom).toBe(PLACED_GAP)
  })
}

export const KeepsItsPlace: Story = {
  render: PlacedTraceStory,
  play: checkTracePlacement,
}
