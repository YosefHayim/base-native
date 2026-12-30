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
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

function showScrollerLine(line: string) {
  return (
    <MessageScrollerItem key={line}>
      <Text style={styles.line}>{line}</Text>
    </MessageScrollerItem>
  )
}

export function MessageScrollerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.columnNote} title={copy.columnTitle}>
        <ExampleCase api={copy.columnApi} name={copy.columnName} span="half">
          <MessageScrollerProvider>
            <MessageScroller entrance="none" style={styles.frame}>
              <MessageScrollerViewport>
                <MessageScrollerContent style={styles.lines}>
                  {copy.lines.map(showScrollerLine)}
                </MessageScrollerContent>
              </MessageScrollerViewport>

              <MessageScrollerButton />
            </MessageScroller>
          </MessageScrollerProvider>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.listNote} title={copy.listTitle}>
        <ExampleCase api={copy.listApi} name={copy.listName} span="half">
          <MessageScrollerProvider>
            <MessageScroller entrance="none" style={styles.frame}>
              <MessageScrollerList
                itemStyle={styles.message}
                messages={manyMessages}
                renderMessage={showMessage}
                style={styles.list}
              />

              <MessageScrollerButton />
            </MessageScroller>
          </MessageScrollerProvider>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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
  return <Text style={styles.line}>{text}</Text>
}

const previewHeight = 176
const previewWidth = 280
const frameBorderWidth = 1

const styles = StyleSheet.create({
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
