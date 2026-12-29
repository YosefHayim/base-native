import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ScrollArea } from 'touchmade/scroll-area'
import copy from '@/copy/scroll-area.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const frameHeight = 176
const frameWidth = 240
const frameBorderWidth = 1

function showScrollLine(line: string) {
  return (
    <Text key={line} style={looks.line}>
      {line}
    </Text>
  )
}

export function ScrollAreaExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.frameNote} title={copy.frameTitle}>
        <ExampleCase api={copy.frameApi} name={copy.frameName} span="half">
          <ScrollArea entrance="none" style={looks.frame}>
            <View style={looks.lines}>{copy.lines.map(showScrollLine)}</View>
          </ScrollArea>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  frame: {
    height: frameHeight,
    width: frameWidth,
    overflow: 'hidden',
    borderWidth: frameBorderWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
  lines: {
    padding: design.dialogGap,
    gap: design.captionGap,
  },
  line: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
})
