import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from 'base-native/message-scroller'
import { theme } from 'base-native/theme'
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

const looks = StyleSheet.create({
  frame: {
    height: 176,
    width: 280,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  lines: {
    padding: theme.dialogGap,
  },
  line: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
})
