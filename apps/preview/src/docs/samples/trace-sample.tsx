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

export function TraceSample() {
  return (
    <Trace entrance="none" style={looks.trace}>
      <TraceLine status="running">
        <TraceIcon>{copy.stepMark}</TraceIcon>
        <TraceTitle>{copy.runningTitle}</TraceTitle>
      </TraceLine>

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

const looks = StyleSheet.create({
  trace: {
    alignSelf: 'stretch',
  },
})
