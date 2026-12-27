import { design } from 'base-native/design'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from 'base-native/message-scroller'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/message-scroller.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

function showScrollerLine(line: string) {
  return (
    <MessageScrollerItem key={line}>
      <Text style={looks.line}>{line}</Text>
    </MessageScrollerItem>
  )
}

export function MessageScrollerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.columnNote} title={copy.columnTitle}>
        <SampleCase api={copy.columnApi} name={copy.columnName} span="half">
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
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
