import { StyleSheet, Text, View } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { design } from 'touchmade/design'
import { ReactionPicker } from 'touchmade/reaction-picker'

import copy from '@/copy/reaction-picker.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

type ChatLine = (typeof copy.showcaseLines)[number]

export function ReactionPickerShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.hint}>{copy.showcaseHint}</Text>
      </View>

      <View style={styles.lines}>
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
    <View style={styles.theirs}>
      <Text style={styles.name}>{line.name}</Text>
      <ReactionPicker defaultValue={line.counts} label={label}>
        <Bubble entrance="none" variant="muted">
          <BubbleContent>{line.text}</BubbleContent>
        </Bubble>
      </ReactionPicker>
    </View>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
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
