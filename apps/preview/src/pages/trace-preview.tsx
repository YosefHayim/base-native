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
import { StyleSheet } from 'react-native'
import copy from '@/copy/trace.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TracePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.stepsNote} title={copy.stepsTitle}>
        <SampleCase api={copy.stepsApi} name={copy.stepsName} span="half">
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
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  trace: {
    alignSelf: 'stretch',
    maxWidth: design.dialogMaxWidth,
    width: '100%',
  },
})
