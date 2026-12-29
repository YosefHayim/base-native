import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from 'touchmade/hover-card'

import copy from '@/copy/hover-card.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function HoverCardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.cardNote} title={copy.cardTitle}>
        <ExampleCase api={copy.defaultApi} name={copy.defaultName} span="half">
          <HoverCard entrance="none">
            <HoverCardTrigger>
              <Text style={looks.name}>{copy.name}</Text>
            </HoverCardTrigger>

            <HoverCardContent>
              <View style={looks.lines}>
                <Text style={looks.firstLine}>{copy.firstLine}</Text>
                <Text style={looks.secondLine}>{copy.secondLine}</Text>
              </View>
            </HoverCardContent>
          </HoverCard>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  name: {
    color: design.foreground,
    fontSize: design.bodySize,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  lines: {
    gap: design.captionGap,
  },
  firstLine: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '600',
  },
  secondLine: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
