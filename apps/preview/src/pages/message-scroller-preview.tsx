import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerList,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from 'touchmade/message-scroller'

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

      <SampleGroup note={copy.listNote} title={copy.listTitle}>
        <SampleCase api={copy.listApi} name={copy.listName} span="half">
          <MessageScrollerProvider>
            <MessageScroller entrance="none" style={looks.frame}>
              <MessageScrollerList
                itemStyle={looks.message}
                messages={manyMessages}
                renderMessage={showMessage}
                style={looks.list}
              />

              <MessageScrollerButton />
            </MessageScroller>
          </MessageScrollerProvider>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

interface NumberedMessage {
  id: string
  text: string
}

const manyMessages = Array.from(
  { length: 5000 },
  function writeMessage(_empty, index): NumberedMessage {
    const number = index + 1

    return { id: `message-${number}`, text: `${copy.listLine} ${number}` }
  },
)

function showMessage({ text }: NumberedMessage) {
  return <Text style={looks.line}>{text}</Text>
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
  list: {
    paddingVertical: design.dialogGap,
  },
  message: {
    paddingHorizontal: design.dialogGap,
  },
  line: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
})
