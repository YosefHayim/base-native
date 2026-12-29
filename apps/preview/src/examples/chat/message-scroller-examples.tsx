import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from 'touchmade/message-scroller'

import copy from '@/copy/message-scroller.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

function showScrollerLine(line: string) {
  return (
    <MessageScrollerItem key={line}>
      <Text style={looks.line}>{line}</Text>
    </MessageScrollerItem>
  )
}

export function MessageScrollerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.columnNote} title={copy.columnTitle}>
        <ExampleCase api={copy.columnApi} name={copy.columnName} span="half">
          <MessageScrollerProvider>
            <MessageScroller entrance="none" style={looks.frame}>
              <MessageScrollerViewport>
                <MessageScrollerContent style={looks.lines}>
                  {copy.lines.map(showScrollerLine)}
                </MessageScrollerContent>
              </MessageScrollerViewport>

              <MessageScrollerButton />
            </MessageScroller>
          </MessageScrollerProvider>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const previewHeight = 176
const previewWidth = 280
const frameBorderWidth = 1

const looks = StyleSheet.create({
  frame: {
    height: previewHeight,
    width: previewWidth,
    borderWidth: frameBorderWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.background,
  },
  lines: {
    padding: design.dialogGap,
  },
  line: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
})
