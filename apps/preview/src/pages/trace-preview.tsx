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
import { theme } from 'base-native/theme'
import { StyleSheet } from 'react-native'

import copy from '@/copy/trace.json'

const looks = StyleSheet.create({
  trace: {
    alignSelf: 'stretch',
    maxWidth: theme.dialogMaxWidth,
  },
})

export function TracePreview() {
  return (
    <Trace style={looks.trace}>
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
