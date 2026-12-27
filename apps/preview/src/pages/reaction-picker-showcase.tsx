import { Bubble, BubbleContent } from 'base-native/bubble'
import { design } from 'base-native/design'
import { ReactionPicker } from 'base-native/reaction-picker'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/reaction-picker.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

type ChatLine = (typeof copy.showcaseLines)[number]

export function ReactionPickerShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.hint}>{copy.showcaseHint}</Text>
      </View>

      <View style={looks.lines}>
        {copy.showcaseLines.map(function showLine(line) {
          return <ChatBubble key={line.id} line={line} />
        })}
      </View>
    </ShowcaseSheet>
  )
}

interface ChatBubbleProps {
  line: ChatLine
}

function ChatBubble({ line }: ChatBubbleProps) {
  const label = `${line.name}: ${line.text}`

  if (line.name == copy.you) {
    return (
      <ReactionPicker align="end" defaultValue={line.counts} label={label}>
        <Bubble align="end" entrance="none">
          <BubbleContent>{line.text}</BubbleContent>
        </Bubble>
      </ReactionPicker>
    )
  }

  return (
    <View style={looks.theirs}>
      <Text style={looks.name}>{line.name}</Text>
      <ReactionPicker defaultValue={line.counts} label={label}>
        <Bubble entrance="none" variant="muted">
          <BubbleContent>{line.text}</BubbleContent>
        </Bubble>
      </ReactionPicker>
    </View>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  hint: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  lines: {
    gap: 14,
  },
  theirs: {
    gap: 4,
  },
  name: {
    paddingStart: 2,
    color: design.mutedForeground,
    fontSize: 12,
    fontWeight: '500',
  },
})
