import { StyleSheet } from 'react-native'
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

import copy from '@/copy/trace.json'

export function TraceCardPicture() {
  return (
    <Trace entrance="none" style={styles.trace}>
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

const styles = StyleSheet.create({
  trace: {
    alignSelf: 'stretch',
  },
})
