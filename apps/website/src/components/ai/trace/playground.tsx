import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from 'touchmade/trace'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

const stageWidth = { width: 280, maxWidth: '100%' } as const

export const tracePlayground = createPlayground({
  control: Trace,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/trace': {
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
