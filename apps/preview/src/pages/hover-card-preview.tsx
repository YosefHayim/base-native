import { design } from 'base-native/design'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from 'base-native/hover-card'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/hover-card.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function HoverCardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.cardNote} title={copy.cardTitle}>
        <SampleCase api={copy.defaultApi} name={copy.defaultName} span="half">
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
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
