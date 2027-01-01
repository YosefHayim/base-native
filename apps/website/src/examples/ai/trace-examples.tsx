import { StyleSheet } from 'react-native'
import { design } from 'touchmade/design'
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
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function TraceExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.stepsNote} title={copy.stepsTitle}>
        <ExampleCase api={copy.stepsApi} name={copy.stepsName} span="half">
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
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  trace: {
    alignSelf: 'stretch',
    maxWidth: design.dialogMaxWidth,
    width: '100%',
  },
})
