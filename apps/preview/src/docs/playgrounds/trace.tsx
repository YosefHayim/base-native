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

import copy from '@/copy/trace.json'

import { createPlayground } from '../playground-section/playground'

const stageWidth = { width: 280, maxWidth: '100%' } as const

export const tracePlayground = createPlayground({
  control: Trace,
  apiRows: copy.api,
  importsByPath: {
    'base-native/trace': {
      Trace,
      TraceCollapsible,
      TraceCollapsibleContent,
      TraceCollapsibleTrigger,
      TraceDescription,
      TraceIcon,
      TraceLine,
      TraceTitle,
    },
  },
  start: (
    <Trace style={stageWidth}>
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>{copy.showcaseDoneMark}</TraceIcon>
            <TraceTitle>{copy.foldedTitle}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <TraceDescription>{copy.foldedNote}</TraceDescription>
        </TraceCollapsibleContent>
      </TraceCollapsible>
      <TraceLine status="running">
        <TraceIcon>{copy.stepMark}</TraceIcon>
        <TraceTitle>{copy.runningTitle}</TraceTitle>
      </TraceLine>
    </Trace>
  ),
  alsoTries: [
    'TraceLine status',
    'TraceCollapsible defaultOpen',
    'TraceCollapsible disabled',
  ],
})
